import { auth } from "./firebase";

function isOwnApi(input: RequestInfo | URL): boolean {
  const raw = input instanceof Request ? input.url : String(input);
  const url = new URL(raw, window.location.href);
  return (
    url.origin === window.location.origin && url.pathname.startsWith("/api/")
  );
}

/**
 * Attaches the signed-in user's Firebase ID token to this app's own API calls.
 * Tokens are never sent to another origin.
 */
export function installAuthFetch() {
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    if (!isOwnApi(input)) return originalFetch(input, init);

    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    if (!headers.has("Authorization")) {
      try {
        await auth.authStateReady();
        const token = await auth.currentUser?.getIdToken();
        if (token) headers.set("Authorization", `Bearer ${token}`);
      } catch (err) {
        console.warn("[AUTH] Could not get a sign-in token:", err);
      }
    }
    return originalFetch(input, { ...init, headers });
  };
}
