import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";
import { INSTALLED_VERSION, checkForUpdate, type UpdateStatus } from "../lib/updates";

const DISMISSED_KEY = "kadamone-update-dismissed";

/**
 * Checks for a newer published version once per launch and offers the download.
 *
 * Deliberately quiet: it never blocks the workspace, never installs anything by
 * itself, and a failed check leaves no trace in the interface. A dismissed version
 * stays dismissed until a newer one is published.
 */
export function UpdateNotice() {
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void checkForUpdate(INSTALLED_VERSION).then((result) => {
      if (cancelled || result.state !== "available") return;
      // Respect a previous "not now" for this same version.
      if (localStorage.getItem(DISMISSED_KEY) === result.latest && !result.mandatory) return;
      setStatus(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!status || status.state !== "available" || dismissed) return null;

  const close = () => {
    if (status.latest) localStorage.setItem(DISMISSED_KEY, status.latest);
    setDismissed(true);
  };

  return (
    <div className="update-notice" role="status">
      <div className="update-copy">
        <strong>
          KadamOne {status.latest} is available
          {status.mandatory ? " (important update)" : ""}
        </strong>
        <p>
          {status.notes ?? "A newer version has been published."} You are on {status.installed}.
          Your data stays where it is.
        </p>
      </div>
      <div className="update-actions">
        <a
          className="button primary small"
          href={status.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Download size={15} /> Get it
        </a>
        {!status.mandatory && (
          <button className="icon-button" onClick={close} aria-label="Dismiss update notice">
            <X size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
