import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { AuthTokens } from "../types/api";

export type AuthStatus =
  | "initializing"
  | "authenticated"
  | "unauthenticated"
  | "forbidden"
  | "error";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  authStatus: AuthStatus;
  setAuth: (auth: AuthTokens) => void;
  setTokens: (tokens: Pick<AuthTokens, "accessToken" | "refreshToken">) => void;
  logout: () => void;
  hasHydrated: boolean;
  setHasHydrated: (hasHydrated: boolean) => void;
  setAuthStatus: (authStatus: AuthStatus) => void;
}

const REMEMBER_KEY = "shelter-remember-me";

function remembersDevice(): boolean {
  try {
    return localStorage.getItem(REMEMBER_KEY) !== "false";
  } catch {
    return true;
  }
}

/**
 * "Remember me" on the login form. When it's off, tokens live in
 * sessionStorage and are gone once the browser closes.
 */
export function setRememberMe(remember: boolean): void {
  try {
    localStorage.setItem(REMEMBER_KEY, String(remember));
  } catch {
    // Storage blocked: tokens stay wherever the browser lets them.
  }
}

/**
 * Reads from either storage and writes only to the one "Remember me" picked.
 * Does nothing where storage isn't available (tests, locked-down browsers).
 */
const authStorage: StateStorage = {
  getItem: (name) => {
    try {
      return sessionStorage.getItem(name) ?? localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      const [keep, drop] = remembersDevice()
        ? [localStorage, sessionStorage]
        : [sessionStorage, localStorage];
      keep.setItem(name, value);
      drop.removeItem(name);
    } catch {
      // Not persisted: the session lasts until the page closes.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
      sessionStorage.removeItem(name);
    } catch {
      // Nothing was stored.
    }
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      authStatus: "initializing",
      hasHydrated: false,

      setAuth: ({ accessToken, refreshToken }) =>
        set({ accessToken, refreshToken, authStatus: "initializing" }),
      setTokens: ({ accessToken, refreshToken }) =>
        set({ accessToken, refreshToken }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          authStatus: "unauthenticated",
        }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setAuthStatus: (authStatus) => set({ authStatus }),
    }),
    {
      name: "shelter-auth",
      storage: createJSONStorage(() => authStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export async function hydrateAuthStore(): Promise<void> {
  try {
    await useAuthStore.persist.rehydrate();
  } finally {
    useAuthStore.getState().setHasHydrated(true);
  }
}
