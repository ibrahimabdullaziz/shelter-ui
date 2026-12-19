import { describe, expect, it } from "vitest";
import { formatCountdown, formatPrice, pluralize } from "./format";
import { initialsOf } from "./names";
import { pageWindow } from "./pageWindow";
import { passwordScore } from "./passwordScore";
import { canActAsGuest } from "./roles";

describe("pageWindow", () => {
  it("lists every page when there are seven or fewer", () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps the ends and the pages around the current one, with gaps", () => {
    expect(pageWindow(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
  });

  it("doesn't add a gap next to the first or last page", () => {
    expect(pageWindow(2, 12)).toEqual([1, 2, 3, "gap", 12]);
    expect(pageWindow(12, 12)).toEqual([1, "gap", 11, 12]);
  });
});

describe("passwordScore", () => {
  it("is 0 for an empty password and at least 1 otherwise", () => {
    expect(passwordScore("")).toBe(0);
    expect(passwordScore("abc")).toBe(1);
  });

  it("rewards length, mixed case, digits and symbols", () => {
    expect(passwordScore("abcdefgh")).toBe(1);
    expect(passwordScore("Abcdefgh")).toBe(2);
    expect(passwordScore("Abcdefgh1!")).toBe(3);
    expect(passwordScore("Abcdefgh1!xyz")).toBe(4);
  });
});

describe("formatPrice", () => {
  it("formats known currencies without needless cents", () => {
    expect(formatPrice(120, "USD")).toBe("$120");
    expect(formatPrice("1360.5", "USD")).toBe("$1,360.50");
  });

  it("falls back to the code for unknown currencies", () => {
    expect(formatPrice(80, "XX")).toBe("80 XX");
    expect(formatPrice(80)).toBe("80");
  });
});

describe("small helpers", () => {
  it("pluralizes", () => {
    expect(pluralize(1, "guest")).toBe("1 guest");
    expect(pluralize(4, "guest")).toBe("4 guests");
  });

  it("builds initials", () => {
    expect(initialsOf("sara", "Mansour")).toBe("SM");
    expect(initialsOf(undefined, null)).toBe("?");
  });

  it("lets hosts act as guests but not admins", () => {
    expect(canActAsGuest("GUEST")).toBe(true);
    expect(canActAsGuest("HOST")).toBe(true);
    expect(canActAsGuest("ADMIN")).toBe(false);
    expect(canActAsGuest(undefined)).toBe(false);
  });
});

describe("formatCountdown", () => {
  it("shows minutes and zero-padded seconds", () => {
    expect(formatCountdown(42)).toBe("0:42");
    expect(formatCountdown(60)).toBe("1:00");
    expect(formatCountdown(75)).toBe("1:15");
  });

  it("rounds partial seconds up and never goes below zero", () => {
    expect(formatCountdown(4.2)).toBe("0:05");
    expect(formatCountdown(-3)).toBe("0:00");
  });
});
