"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const START_EVENT = "route-progress:start";

/**
 * Start the bar for navigations made in code (router.push / replace).
 * Link clicks are detected automatically.
 */
export const startRouteProgress = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(START_EVENT));
};

/**
 * Slim orange progress bar at the top of the page between route changes.
 * The App Router has no navigation events, so it starts on internal link
 * clicks (or startRouteProgress) and completes when the URL changes.
 */
const RouteProgress = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const loading = useRef(false);
  const trickle = useRef<ReturnType<typeof setInterval>>();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    clearInterval(trickle.current);
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const finish = useCallback(() => {
    if (!loading.current) return;
    loading.current = false;
    clearTimers();
    setProgress(100);
    timers.current.push(
      setTimeout(() => setVisible(false), 250),
      setTimeout(() => setProgress(0), 550),
    );
  }, []);

  const start = useCallback(() => {
    if (loading.current) return;
    loading.current = true;
    clearTimers();
    setProgress(8);
    setVisible(true);
    // Creep toward 90%, slowing down as it gets closer.
    trickle.current = setInterval(() => {
      setProgress((p) => (p >= 90 ? p : p + (90 - p) * 0.08));
    }, 200);
    // Safety net: never hang if the navigation was cancelled.
    timers.current.push(setTimeout(finish, 15000));
  }, [finish]);

  // Detect internal link clicks (capture phase, before Next handles them).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || !a.href) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (or only a #hash change): nothing to load.
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      )
        return;
      start();
    };
    const onStart = () => start();
    // Back/forward buttons.
    const onPop = () => start();

    document.addEventListener("click", onClick, true);
    window.addEventListener(START_EVENT, onStart);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(START_EVENT, onStart);
      window.removeEventListener("popstate", onPop);
      clearTimers();
    };
  }, [start]);

  // The URL changed: the new page has rendered.
  useEffect(() => {
    finish();
  }, [pathname, searchParams, finish]);

  return (
    <div
      aria-hidden={!visible}
      role="progressbar"
      aria-label="Page loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className={`pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="relative h-full bg-gradient-to-r from-orange-500 via-orange-400 to-amber-300 shadow-[0_0_12px_rgba(255,140,0,0.7)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      >
        {/* Glowing tip */}
        <span className="absolute right-0 top-1/2 h-[3px] w-24 -translate-y-1/2 rounded-full bg-amber-200/80 blur-[3px]" />
      </div>
    </div>
  );
};

export default RouteProgress;
