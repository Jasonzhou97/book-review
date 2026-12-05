import "server-only";

/**
 * Single source of truth for every environment variable the app reads.
 *
 * Values come from `.env.local` (or the real process environment). Next.js
 * loads `.env*` files automatically, so no `dotenv` call is needed. See
 * `.env.local.example` for the full list.
 *
 * The `server-only` import above makes the build fail if this module is ever
 * pulled into a client component, so secrets can't leak into the browser
 * bundle. Never prefix a secret with `NEXT_PUBLIC_`.
 *
 * Values are read lazily (getters), so they always reflect the current
 * environment rather than whatever was set when the module was first imported.
 */

function read(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export const env = {
  // --- Claude AI assist ---------------------------------------------------
  /** Secret. Optional: without it the SDK uses an `ant auth login` sign-in. */
  get anthropicApiKey() {
    return read("ANTHROPIC_API_KEY");
  },
  get anthropicModel() {
    return read("ANTHROPIC_MODEL") ?? "claude-opus-4-8";
  },

  // --- Google Drive sync --------------------------------------------------
  get googleClientId() {
    return read("GOOGLE_CLIENT_ID");
  },
  /** Secret. */
  get googleClientSecret() {
    return read("GOOGLE_CLIENT_SECRET");
  },
  get googleRedirectUri() {
    return (
      read("GOOGLE_REDIRECT_URI") ?? "http://localhost:3000/api/google/callback"
    );
  },
  get googleDriveFolder() {
    return read("GOOGLE_DRIVE_FOLDER") ?? "Second Shelf Book Reviews";
  },
};
