"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export function StudioTracker() {
  const path = usePathname();
  useEffect(() => {
    if (
      navigator.doNotTrack === "1" ||
      /^\/(login|register|account)(\/|$)/.test(path)
    )
      return;
    const id = crypto.randomUUID();
    let active = 0,
      last = performance.now(),
      shown = !document.hidden && document.hasFocus();
    const send = (seconds: number) => {
      void fetch("/api/studio/visit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, path, seconds }),
        keepalive: true,
      }).catch(() => {});
    };
    send(0);
    function sample() {
      const now = performance.now();
      if (shown) active += now - last;
      last = now;
      shown = !document.hidden && document.hasFocus();
      const seconds = Math.min(14400, Math.floor(active / 1000));
      if (seconds) send(seconds);
    }
    const timer = setInterval(sample, 20000);
    window.addEventListener("focus", sample);
    window.addEventListener("blur", sample);
    document.addEventListener("visibilitychange", sample);
    window.addEventListener("pagehide", sample);
    return () => {
      clearInterval(timer);
      sample();
      window.removeEventListener("focus", sample);
      window.removeEventListener("blur", sample);
      document.removeEventListener("visibilitychange", sample);
      window.removeEventListener("pagehide", sample);
    };
  }, [path]);
  return null;
}
