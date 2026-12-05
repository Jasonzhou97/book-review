import "server-only";
import fs from "fs/promises";
import path from "path";
import { google } from "googleapis";
import { env } from "@/lib/env";

// Derive the client type from the google namespace itself. Importing OAuthClient
// directly from "google-auth-library" resolves to a different nominal copy than
// the one googleapis returns, which TypeScript rejects.
type OAuthClient = InstanceType<typeof google.auth.OAuth2>;

/**
 * Local-first Google Drive sync.
 *
 * The app talks to *your* Google account via OAuth. It requests only the
 * `drive.file` scope — it can see and manage nothing except the files it
 * creates itself, so the rest of your Drive is untouchable. The long-lived
 * refresh token is stored in a gitignored file at the project root; delete that
 * file (or hit "Disconnect") to revoke.
 *
 * Setup (one time): create an OAuth client in Google Cloud Console, enable the
 * Drive API, and put the credentials in `.env.local`:
 *   GOOGLE_CLIENT_ID=...
 *   GOOGLE_CLIENT_SECRET=...
 * Register the redirect URI http://localhost:3000/api/google/callback (or
 * whatever GOOGLE_REDIRECT_URI is set to). All config is read via `@/lib/env`.
 */

const SCOPE = "https://www.googleapis.com/auth/drive.file";
// Local, gitignored store for the OAuth refresh token. Never commit it.
const TOKEN_PATH = path.join(process.cwd(), ".google-drive.json");
const FOLDER_NAME = env.googleDriveFolder;

interface TokenStore {
  refreshToken: string;
  folderId?: string;
  folderName?: string;
  connectedEmail?: string;
}

export function isConfigured(): boolean {
  return Boolean(env.googleClientId && env.googleClientSecret);
}

function baseClient(): OAuthClient {
  return new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleRedirectUri,
  );
}

async function readStore(): Promise<TokenStore | null> {
  try {
    const raw = await fs.readFile(TOKEN_PATH, "utf8");
    const parsed = JSON.parse(raw) as TokenStore;
    return parsed.refreshToken ? parsed : null;
  } catch {
    return null;
  }
}

async function writeStore(store: TokenStore): Promise<void> {
  await fs.writeFile(TOKEN_PATH, JSON.stringify(store, null, 2), "utf8");
}

export async function isConnected(): Promise<boolean> {
  return (await readStore()) !== null;
}

export interface DriveStatus {
  configured: boolean;
  connected: boolean;
  email?: string;
  folderName: string;
  /** Not secret: shown in the setup instructions so they match the config. */
  redirectUri: string;
}

export async function getStatus(): Promise<DriveStatus> {
  const store = await readStore();
  return {
    configured: isConfigured(),
    connected: store !== null,
    email: store?.connectedEmail,
    folderName: store?.folderName || FOLDER_NAME,
    redirectUri: env.googleRedirectUri,
  };
}

/** The Google consent URL. `state` is echoed back to the callback. */
export function getAuthUrl(state: string): string {
  return baseClient().generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // force a refresh_token every time
    scope: [SCOPE],
    state,
  });
}

/** Exchange the OAuth code for tokens and persist the refresh token. */
export async function handleCallback(code: string): Promise<void> {
  const client = baseClient();
  const { tokens } = await client.getToken(code);
  if (!tokens.refresh_token) {
    throw new Error(
      "Google did not return a refresh token. Remove the app's access at https://myaccount.google.com/permissions and connect again.",
    );
  }
  client.setCredentials(tokens);

  // Best-effort: capture which account connected, for display only.
  let email: string | undefined;
  try {
    const info = await google.oauth2({ version: "v2", auth: client }).userinfo.get();
    email = info.data.email ?? undefined;
  } catch {
    // userinfo scope not granted; ignore.
  }

  const existing = await readStore();
  await writeStore({
    refreshToken: tokens.refresh_token,
    folderId: existing?.folderId,
    folderName: existing?.folderName || FOLDER_NAME,
    connectedEmail: email,
  });
}

export async function disconnect(): Promise<void> {
  await fs.rm(TOKEN_PATH, { force: true });
}

async function authedClient(store: TokenStore): Promise<OAuthClient> {
  const client = baseClient();
  client.setCredentials({ refresh_token: store.refreshToken });
  return client;
}

async function ensureFolder(
  drive: ReturnType<typeof google.drive>,
  store: TokenStore,
): Promise<string> {
  // Reuse a remembered folder if it still exists.
  if (store.folderId) {
    try {
      const check = await drive.files.get({
        fileId: store.folderId,
        fields: "id, trashed",
      });
      if (check.data.id && !check.data.trashed) return store.folderId;
    } catch {
      // fall through and recreate
    }
  }

  // Look for an app-created folder by name (drive.file only sees our files).
  const found = await drive.files.list({
    q: `mimeType='application/vnd.google-apps.folder' and name='${FOLDER_NAME.replace(
      /'/g,
      "\\'",
    )}' and trashed=false`,
    fields: "files(id)",
    spaces: "drive",
    pageSize: 1,
  });
  let folderId = found.data.files?.[0]?.id ?? undefined;

  if (!folderId) {
    const created = await drive.files.create({
      requestBody: {
        name: FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder",
      },
      fields: "id",
    });
    folderId = created.data.id ?? undefined;
  }
  if (!folderId) throw new Error("Could not create the Drive folder.");

  await writeStore({ ...store, folderId, folderName: FOLDER_NAME });
  return folderId;
}

export interface SyncResult {
  ok: boolean;
  webViewLink?: string;
  created?: boolean;
  error?: string;
}

const GOOGLE_DOC = "application/vnd.google-apps.document";

/**
 * Upload a book to Drive as a formatted **Google Doc**. The HTML is imported
 * and converted by Drive into a native Doc (headings, bold, lists, etc.).
 * Files are tagged with the book's slug via appProperties, so re-syncing the
 * same book overwrites its Doc in place rather than creating duplicates.
 */
export async function syncBook(
  slug: string,
  title: string,
  html: string,
): Promise<SyncResult> {
  if (!isConfigured()) {
    return {
      ok: false,
      error:
        "Google Drive isn't configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local (see README).",
    };
  }
  const store = await readStore();
  if (!store) {
    return { ok: false, error: "not_connected" };
  }

  try {
    const auth = await authedClient(store);
    const drive = google.drive({ version: "v3", auth });
    const folderId = await ensureFolder(drive, store);

    // Google Docs have no file extension.
    const fileName = title || slug;
    const media = { mimeType: "text/html", body: html };

    const existing = await drive.files.list({
      q: `appProperties has { key='shelfSlug' and value='${slug}' } and trashed=false`,
      fields: "files(id, mimeType, webViewLink)",
      spaces: "drive",
      pageSize: 1,
    });
    const prior = existing.data.files?.[0];

    // Update in place only if the prior file is already a Google Doc. If it's a
    // legacy Markdown/text file from an earlier version, replace it with a Doc.
    if (prior?.id && prior.mimeType === GOOGLE_DOC) {
      const updated = await drive.files.update({
        fileId: prior.id,
        requestBody: { name: fileName },
        media,
        fields: "id, webViewLink",
      });
      return {
        ok: true,
        created: false,
        webViewLink: updated.data.webViewLink ?? undefined,
      };
    }

    if (prior?.id) {
      await drive.files.delete({ fileId: prior.id }).catch(() => {});
    }

    const created = await drive.files.create({
      requestBody: {
        name: fileName,
        parents: [folderId],
        mimeType: GOOGLE_DOC, // convert the imported HTML into a native Doc
        appProperties: { shelfSlug: slug },
      },
      media,
      fields: "id, webViewLink",
    });
    return {
      ok: true,
      created: true,
      webViewLink: created.data.webViewLink ?? undefined,
    };
  } catch (err) {
    return { ok: false, error: describeError(err) };
  }
}

function describeError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/invalid_grant/i.test(msg)) {
    return "Your Google authorization expired or was revoked. Reconnect to Drive.";
  }
  if (/insufficient|forbidden|permission/i.test(msg)) {
    return "Google denied the request. Make sure the Drive API is enabled for your OAuth client.";
  }
  return `Google Drive error: ${msg}`;
}
