"use client";

import { useEffect } from "react";

/**
 * Publishes the sticky site header's live height as the CSS variable
 * --site-header-h, so sticky page elements (like the product filters) can
 * sit right below it instead of sliding underneath.
 */
const HeaderHeight = ({ targetId }: { targetId: string }) => {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const set = () =>
      document.documentElement.style.setProperty(
        "--site-header-h",
        `${Math.round(el.getBoundingClientRect().height)}px`,
      );
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [targetId]);
  return null;
};

export default HeaderHeight;
