/**
 * Sign in with Google (Google Identity Services, OAuth 2 token popup).
 *
 * The app draws its own buttons (in Rive), so it uses the GIS token client
 * rather than Google's rendered button: the click opens Google's account
 * popup, and the short-lived access token is used once to read the account's
 * id, name and email. The token itself is never stored.
 *
 * Needs VITE_GOOGLE_CLIENT_ID (a "Web application" OAuth client from Google
 * Cloud Console, with this site's origin under "Authorized JavaScript origins").
 * In local development without one, sign-in is simulated so the rest of the
 * flow can be tried.
 */
import type { GoogleAccount } from "./storage";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || "";
const GIS_SRC = "https://accounts.google.com/gsi/client";

/** True when sign-in is faked because no client id is set (dev builds only). */
export const GOOGLE_SIMULATED = !CLIENT_ID && import.meta.env.DEV;

export class GoogleSignInError extends Error {
  constructor(
    message: string,
    /** The person closed the popup or chose not to sign in. */
    readonly cancelled = false,
  ) {
    super(message);
  }
}

interface TokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}
interface TokenClient {
  requestAccessToken: (overrides?: { prompt?: string }) => void;
}
interface GoogleGlobal {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type: string }) => void;
      }) => TokenClient;
    };
  };
}
declare global {
  interface Window {
    google?: GoogleGlobal;
  }
}

let scriptPromise: Promise<void> | null = null;

/**
 * Loads Google's sign-in script. Call it when the sign-in page opens: the popup
 * has to open straight from the click, so the script must be ready by then.
 */
export function preloadGoogle(): Promise<void> {
  if (!CLIENT_ID) return Promise.resolve();
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = GIS_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      s.remove();
      reject(new GoogleSignInError("Couldn't reach Google. Check your internet connection and try again."));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Opens Google's account chooser. Call it directly from a click handler. */
export function signInWithGoogle(): Promise<GoogleAccount> {
  if (!CLIENT_ID) {
    if (GOOGLE_SIMULATED) {
      return new Promise((resolve) =>
        setTimeout(() => resolve({ sub: "dev-test-account", email: "test.agent@example.com", name: "Test Agent" }), 400),
      );
    }
    return Promise.reject(new GoogleSignInError("Google sign-in isn't set up for this build yet."));
  }
  const gis = window.google?.accounts?.oauth2;
  if (!gis) {
    // Script still loading (or failed): load it, then ask for another click so the popup isn't blocked.
    return preloadGoogle().then(() => {
      throw new GoogleSignInError("Google is still loading. Please tap the button again.");
    });
  }

  return new Promise((resolve, reject) => {
    const client = gis.initTokenClient({
      client_id: CLIENT_ID,
      scope: "openid email profile",
      callback: async (r) => {
        if (!r.access_token) {
          reject(new GoogleSignInError(r.error_description || "Google sign-in didn't finish.", r.error === "access_denied"));
          return;
        }
        try {
          const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${r.access_token}` },
          });
          if (!res.ok) throw new Error(String(res.status));
          const info = (await res.json()) as { sub: string; email?: string; name?: string; given_name?: string };
          resolve({ sub: info.sub, email: info.email ?? "", name: info.name || info.given_name || info.email || "Agent" });
        } catch {
          reject(new GoogleSignInError("Signed in, but couldn't read your Google account. Please try again."));
        }
      },
      error_callback: (e) =>
        reject(
          new GoogleSignInError(
            e.type === "popup_failed_to_open"
              ? "Your browser blocked the Google window. Allow pop-ups for this site and try again."
              : "Google sign-in was closed before it finished.",
            e.type === "popup_closed",
          ),
        ),
    });
    client.requestAccessToken({ prompt: "select_account" });
  });
}
