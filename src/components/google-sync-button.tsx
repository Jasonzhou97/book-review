"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Cloud,
  CloudUpload,
  ExternalLink,
  Loader2,
  Plug,
  Unplug,
} from "lucide-react";
import { DriveStatus, SyncResult } from "@/lib/google-drive";
import {
  driveStatusAction,
  syncBookToDriveAction,
  disconnectDriveAction,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

export function GoogleSyncButton({ slug }: { slug: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = React.useState<DriveStatus | null>(null);
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<SyncResult | null>(null);
  const [setupOpen, setSetupOpen] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);

  const refreshStatus = React.useCallback(async () => {
    setStatus(await driveStatusAction());
  }, []);

  React.useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  // Handle the OAuth redirect landing back here (?drive=connected|error|...).
  React.useEffect(() => {
    const drive = searchParams.get("drive");
    if (!drive) return;
    if (drive === "connected") {
      setNotice("Connected to Google Drive.");
      setOpen(true);
      refreshStatus();
    } else if (drive === "unconfigured") {
      setSetupOpen(true);
    } else if (drive === "error") {
      setNotice(
        `Couldn't connect: ${searchParams.get("msg") || "unknown error"}`,
      );
      setOpen(true);
    }
    // Strip the query so it doesn't re-fire on refresh.
    router.replace(pathname, { scroll: false });
  }, [searchParams, pathname, router, refreshStatus]);

  // Close the popover on outside click.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const connect = () => {
    window.location.href = `/api/google/auth?returnTo=${encodeURIComponent(
      pathname,
    )}`;
  };

  const sync = async () => {
    setPending(true);
    setResult(null);
    setNotice(null);
    const res = await syncBookToDriveAction(slug);
    setPending(false);
    if (res.error === "not_connected") {
      await refreshStatus();
      setNotice("You're not connected to Google Drive yet.");
      return;
    }
    setResult(res);
    if (res.ok) await refreshStatus();
  };

  const disconnect = async () => {
    await disconnectDriveAction();
    setResult(null);
    setNotice("Disconnected from Google Drive.");
    await refreshStatus();
  };

  const connected = status?.connected ?? false;

  return (
    <div className="relative" ref={ref}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          if (!status?.configured) {
            setSetupOpen(true);
            return;
          }
          setOpen((o) => !o);
        }}
      >
        <Cloud className="h-4 w-4" />
        {connected ? (
          <span>
            <span className="hidden sm:inline">Sync to </span>Drive
          </span>
        ) : (
          "Drive"
        )}
        {connected && (
          <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 z-30 mt-1 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-card p-3 shadow-lift"
          >
            {!connected ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CloudUpload className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">Sync to Google Drive</p>
                    <p className="text-xs text-muted-foreground">
                      Save this book&apos;s review to your Drive as a formatted
                      Google Doc. Re-syncing overwrites the same doc.
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={connect}
                >
                  <Plug className="h-4 w-4" />
                  Connect Google Drive
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {status?.email || "Connected"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      Folder: {status?.folderName}
                    </p>
                  </div>
                  <span className="flex h-6 items-center gap-1 rounded-full bg-emerald-500/12 px-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3 w-3" /> Linked
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={sync}
                  disabled={pending}
                >
                  {pending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
                    </>
                  ) : (
                    <>
                      <CloudUpload className="h-4 w-4" /> Sync this book now
                    </>
                  )}
                </Button>

                {result?.ok && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-2.5 text-xs">
                    <p className="font-medium text-emerald-700 dark:text-emerald-400">
                      {result.created ? "Uploaded to Drive." : "Updated in Drive."}
                    </p>
                    {result.webViewLink && (
                      <a
                        href={result.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                      >
                        Open in Google Drive
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {result && !result.ok && result.error !== "not_connected" && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/5 p-2.5 text-xs text-red-600 dark:text-red-400">
                    {result.error}
                  </p>
                )}

                <button
                  onClick={disconnect}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Unplug className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              </div>
            )}

            {notice && (
              <p className="mt-2 border-t border-border pt-2 text-xs text-muted-foreground">
                {notice}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <SetupModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        redirectUri={status?.redirectUri}
      />
    </div>
  );
}

const DEFAULT_REDIRECT_URI = "http://localhost:3000/api/google/callback";

function SetupModal({
  open,
  onClose,
  redirectUri,
}: {
  open: boolean;
  onClose: () => void;
  /** From the server's GOOGLE_REDIRECT_URI; falls back to the local default. */
  redirectUri?: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connect Google Drive"
      description="A one-time setup so the app can upload to your own Drive."
    >
      <ol className="space-y-3 text-sm">
        <Step n={1}>
          In the{" "}
          <a
            className="text-primary underline"
            href="https://console.cloud.google.com/apis/library/drive.googleapis.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Cloud Console
          </a>
          , create a project and enable the <strong>Google Drive API</strong>.
        </Step>
        <Step n={2}>
          Under <strong>Credentials → Create credentials → OAuth client ID</strong>,
          choose <strong>Web application</strong> and add this redirect URI:
          <code className="mt-1 block rounded-md bg-muted px-2 py-1 text-xs">
            {redirectUri || DEFAULT_REDIRECT_URI}
          </code>
        </Step>
        <Step n={3}>
          Copy the client ID and secret into a{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">.env.local</code>{" "}
          file in the project root:
          <code className="mt-1 block whitespace-pre rounded-md bg-muted px-2 py-1 text-xs">
            {`GOOGLE_CLIENT_ID=…\nGOOGLE_CLIENT_SECRET=…`}
          </code>
        </Step>
        <Step n={4}>
          Restart the app (<code className="rounded bg-muted px-1 py-0.5 text-xs">npm run dev</code>),
          then click <strong>Drive → Connect</strong>.
        </Step>
      </ol>
      <div className="mt-5 flex justify-end">
        <Button variant="primary" onClick={onClose}>
          Got it
        </Button>
      </div>
    </Modal>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary",
        )}
      >
        {n}
      </span>
      <span className="text-muted-foreground [&_strong]:text-foreground">
        {children}
      </span>
    </li>
  );
}
