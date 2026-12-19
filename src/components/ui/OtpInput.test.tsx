import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OtpInput } from "./OtpInput";

describe("OtpInput", () => {
  it("renders one labelled box per digit, filled from the value", () => {
    const html = renderToStaticMarkup(<OtpInput value="12" onChange={() => {}} />);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Verification code"');
    expect((html.match(/aria-label="Digit \d of 6"/g) ?? []).length).toBe(6);
    expect(html).toContain('value="1"');
    expect(html).toContain('value="2"');
  });

  it("uses the one-time-code autofill hint on the first box only", () => {
    const html = renderToStaticMarkup(<OtpInput value="" onChange={() => {}} />);
    expect((html.match(/autoComplete="one-time-code"/g) ?? []).length).toBe(1);
  });

  it("marks the group invalid-styled boxes and respects a custom length", () => {
    const html = renderToStaticMarkup(<OtpInput value="" length={4} onChange={() => {}} invalid />);
    expect((html.match(/aria-label="Digit \d of 4"/g) ?? []).length).toBe(4);
    expect(html).toContain('aria-invalid="true"');
  });
});
