/** The keys that let this computer skip the login code for 30 days, one per account. */
const KEY = "t-coop-remembered";

function read(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** People log in with different IDs for one account, so it's kept under what they typed. */
const nameOf = (typedId: string) => typedId.trim().toLowerCase();

export function rememberedKey(typedId: string): string | undefined {
  return read()[nameOf(typedId)];
}

export function rememberComputer(typedId: string, deviceToken: string) {
  try {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ ...read(), [nameOf(typedId)]: deviceToken }),
    );
  } catch {
    // Storage is blocked: they'll simply be asked for a code next time.
  }
}
