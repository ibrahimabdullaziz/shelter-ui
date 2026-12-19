import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StrengthMeter } from "./PasswordInput";

describe("StrengthMeter", () => {
  it("renders nothing but the empty track when there is no password", () => {
    const html = renderToStaticMarkup(<StrengthMeter password="" />);
    expect(html).not.toContain("Weak");
    expect(html).not.toContain("Strong");
  });

  it("warns when the password is shorter than 8 characters", () => {
    const html = renderToStaticMarkup(<StrengthMeter password="abc" />);
    expect(html).toContain("Weak");
    expect(html).toContain("use at least 8 characters");
  });

  it("labels a long mixed password as strong", () => {
    const html = renderToStaticMarkup(<StrengthMeter password="Correct-Horse-42" />);
    expect(html).toContain("Strong");
    expect(html).toContain("at least 8 characters");
  });
});
