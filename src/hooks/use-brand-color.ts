import { useEffect } from "react";

const STYLE_ID = "coop-brand-color";
const ATTRIBUTE = "data-coop-color";

/**
 * The whole colour set made from one co-op colour, for light and dark mode: buttons, links, focus
 * rings, soft tinted backgrounds, the side menu and the login page's coloured panel. Success
 * colours (Paid, Approved...) stay green. The backend only accepts colours that white writing is
 * readable on, so white stays the writing colour on buttons.
 */
function themeFor(color: string) {
  const mix = (amount: number, other: string) =>
    `color-mix(in oklch, ${color} ${amount}%, ${other})`;
  return `
html[${ATTRIBUTE}] {
  --primary: ${color};
  --primary-foreground: #ffffff;
  --primary-soft: ${mix(45, "white")};
  --brand: ${color};
  --brand-foreground: #ffffff;
  --ring: ${color};
  --accent: ${mix(9, "white")};
  --accent-foreground: ${color};
  --sidebar: ${color};
  --sidebar-primary-foreground: ${color};
  --sidebar-ring: ${mix(55, "white")};
  --coop-brand: linear-gradient(160deg, ${mix(85, "white")} 0%, ${color} 45%, ${mix(55, "black")} 100%);
}
html.dark[${ATTRIBUTE}] {
  --brand: ${mix(55, "white")};
  --brand-foreground: ${mix(40, "black")};
  --ring: ${mix(55, "white")};
  --accent: ${mix(22, "#0b1210")};
  --accent-foreground: ${mix(40, "white")};
  --sidebar: ${mix(55, "black")};
  --sidebar-primary: ${mix(50, "white")};
  --sidebar-primary-foreground: ${mix(40, "black")};
}`;
}

/**
 * Paints the page in a co-op's own colour while the caller is on screen. It's set on <html> so
 * dialogs and menus get it too.
 */
export function useBrandColor(color: string | null | undefined) {
  useEffect(() => {
    if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return;
    const root = document.documentElement;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = themeFor(color.toLowerCase());
    document.getElementById(STYLE_ID)?.remove();
    document.head.appendChild(style);
    root.setAttribute(ATTRIBUTE, "");
    return () => {
      style.remove();
      root.removeAttribute(ATTRIBUTE);
    };
  }, [color]);
}
