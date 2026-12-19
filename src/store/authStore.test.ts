import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthTokens } from "../types/api";
import { setRememberMe, useAuthStore } from "./authStore";

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, value),
  };
}

const tokens = { accessToken: "access", refreshToken: "refresh" } as AuthTokens;

describe("Remember me", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.stubGlobal("sessionStorage", memoryStorage());
  });

  it("keeps tokens in localStorage by default", () => {
    useAuthStore.getState().setAuth(tokens);

    expect(localStorage.getItem("shelter-auth")).toContain("refresh");
    expect(sessionStorage.getItem("shelter-auth")).toBeNull();
  });

  it("keeps tokens only for the browser session when it's off", () => {
    setRememberMe(false);
    useAuthStore.getState().setAuth(tokens);

    expect(sessionStorage.getItem("shelter-auth")).toContain("refresh");
    expect(localStorage.getItem("shelter-auth")).toBeNull();
  });

  it("moves tokens out of the other storage when the choice changes", () => {
    setRememberMe(false);
    useAuthStore.getState().setAuth(tokens);
    setRememberMe(true);
    useAuthStore.getState().setTokens({ accessToken: "a2", refreshToken: "r2" });

    expect(localStorage.getItem("shelter-auth")).toContain("r2");
    expect(sessionStorage.getItem("shelter-auth")).toBeNull();
  });
});
