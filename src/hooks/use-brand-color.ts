import { useEffect } from "react";

const NAMES = ["--primary", "--sidebar", "--coop-brand"];

/**
 * Paints the page in a co-op's own colour while the caller is on screen. It's set on <html> so
 * dialogs and menus get it too. The backend only accepts colours white writing is readable on.
 */
export function useBrandColor(color: string | null | undefined) {
  useEffect(() => {
    if (!color) return;
    const { style } = document.documentElement;
    NAMES.forEach((name) => style.setProperty(name, color));
    return () => NAMES.forEach((name) => style.removeProperty(name));
  }, [color]);
}
