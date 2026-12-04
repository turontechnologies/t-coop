/** Ready-made colours, all dark enough for white writing. The first is the T-Coop green. */
export const BRAND_COLORS = [
  { name: "T-Coop green", value: "#00543d" },
  { name: "Blue", value: "#1d4ed8" },
  { name: "Navy", value: "#1e3a5f" },
  { name: "Purple", value: "#6d28d9" },
  { name: "Wine", value: "#881337" },
  { name: "Red", value: "#b91c1c" },
  { name: "Brown", value: "#7c2d12" },
  { name: "Charcoal", value: "#334155" },
];

/** The same rules the backend checks, so the problem shows while typing. */
export function shortCodeProblem(code: string): string | null {
  if (!code) return null;
  return /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){2,29}$/.test(code)
    ? null
    : "Use 3 to 30 letters, numbers or single dashes, starting and ending with a letter or number";
}

/** The co-op's login link: by short code when it has one, or else by its ID. */
export function coopLoginLink(coop: { id: string; shortCode?: string | null }) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/c/${coop.shortCode || coop.id}`;
}

/** The start of every login link, e.g. "https://site.com/c/". */
export function coopLinkStart() {
  return `${typeof window === "undefined" ? "" : window.location.origin}/c/`;
}

export function brandColorProblem(color: string): string | null {
  if (!/^#[0-9a-f]{6}$/.test(color)) return "Type a colour like #1d4ed8";
  const channel = (at: number) => {
    const value = parseInt(color.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return 1.05 / (luminance + 0.05) < 4.5
    ? "That colour is too light for white writing to show on it. Choose a darker one."
    : null;
}
