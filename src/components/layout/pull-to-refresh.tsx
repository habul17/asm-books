"use client";

import { RefreshCwIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "cn";

/** How far (px) the finger must pull down from the top before letting go reloads. */
const TRIGGER = 80;

/**
 * Pull down from the top of the page to reload, like in a browser. An app saved to the
 * home screen has no reload button or pull-to-refresh of its own, so this stands in for
 * it there; in a normal browser tab the browser's own pull-down is left to do the job.
 * Anything typed but not saved is lost, as with any reload.
 */
export function PullToRefresh() {
  const [pull, setPull] = useState(0);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!installed) return;

    let startY: number | null = null;
    let distance = 0;
    const scrolledInside = (el: EventTarget | null) => {
      for (let n = el instanceof Element ? el : null; n && n !== document.body; n = n.parentElement) {
        if (n.scrollTop > 0) return true;
      }
      return false;
    };
    const onStart = (e: TouchEvent) => {
      const target = e.target as Element | null;
      // Pop-ups and lists that are scrolled down keep their own swipes.
      if (window.scrollY > 0 || e.touches.length !== 1 || target?.closest("[role=dialog]") || scrolledInside(target)) {
        startY = null;
        return;
      }
      startY = e.touches[0].clientY;
      distance = 0;
    };
    const onMove = (e: TouchEvent) => {
      if (startY == null) return;
      distance = Math.max(0, (e.touches[0].clientY - startY) * 0.5);
      setPull(Math.min(distance, TRIGGER * 1.4));
    };
    const onEnd = () => {
      if (startY == null) return;
      startY = null;
      if (distance >= TRIGGER) {
        setReloading(true);
        setPull(TRIGGER);
        // If the reload is called off (an unsaved note asks first), put the spinner away.
        setTimeout(() => {
          setReloading(false);
          setPull(0);
        }, 4000);
        window.location.reload();
      } else {
        setPull(0);
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  if (pull === 0 && !reloading) return null;
  return (
    <div
      role="status"
      aria-label={reloading ? "Refreshing" : "Pull to refresh"}
      className="glass pointer-events-none fixed top-0 left-1/2 z-50 flex size-10 items-center justify-center rounded-full print:hidden"
      style={{
        transform: `translate(-50%, calc(env(safe-area-inset-top) + ${pull - 20}px))`,
        opacity: Math.min(1, pull / TRIGGER),
      }}
    >
      <RefreshCwIcon
        className={cn("size-5", reloading && "animate-spin")}
        style={reloading ? undefined : { transform: `rotate(${(pull / TRIGGER) * 270}deg)` }}
      />
    </div>
  );
}
