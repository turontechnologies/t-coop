/**
 * Which login page to send someone back to. People from a co-op go back to their co-op's own page
 * (/c/<code>), not the main one. Kept in this browser only; without it, the main login page.
 */
const KEY = "t-coop:login-page";

export function rememberCoopLoginPage(code: string) {
  try {
    localStorage.setItem(KEY, `/c/${encodeURIComponent(code)}`);
  } catch {
    // Private windows can block storage; the main login page still works.
  }
}

export function forgetCoopLoginPage() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to forget.
  }
}

export function loginPage(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && /^\/c\/[^/]+$/.test(saved)) return saved;
  } catch {
    // Fall through to the main page.
  }
  return "/login";
}
