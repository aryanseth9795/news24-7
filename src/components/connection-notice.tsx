"use client";

import { useEffect, useState } from "react";

const BACK_ONLINE_MS = 4000;

/** Says when the connection drops, and briefly when it returns. */
export function ConnectionNotice() {
  const [status, setStatus] = useState<"fine" | "offline" | "back">("fine");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const goOffline = () => {
      clearTimeout(timer);
      setStatus("offline");
    };
    const goOnline = () => {
      clearTimeout(timer);
      setStatus("back");
      timer = setTimeout(() => setStatus("fine"), BACK_ONLINE_MS);
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    // The page may have opened from cache with no connection at all.
    const firstCheck = setTimeout(() => {
      if (!navigator.onLine) goOffline();
    });
    return () => {
      clearTimeout(timer);
      clearTimeout(firstCheck);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  return (
    <div role="status" className="sticky top-0 z-20">
      {status !== "fine" && (
        <p className="bg-ink px-5 py-2 text-center text-panel">
          {status === "offline"
            ? "You’re offline. Stories already on the page still work, but new ones won’t load."
            : "You’re back online."}
        </p>
      )}
    </div>
  );
}
