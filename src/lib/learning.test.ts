import { describe, expect, it } from "vitest";
import { checkAnswers, isValidGrade, parsePrompt, validateAvatar } from "./learning";

describe("learning rules", () => {
  it("only grades 3-6 are valid", () => {
    expect([2, 3, 6, 7].map(isValidGrade)).toEqual([false, true, true, false]);
  });
  it("rejects avatars over 2MB or non-image", () => {
    expect(validateAvatar({ type: "image/png", size: 3 * 1024 * 1024 })).not.toBeNull();
    expect(validateAvatar({ type: "application/pdf", size: 10 })).not.toBeNull();
    expect(validateAvatar({ type: "image/webp", size: 1000 })).toBeNull();
  });
  it("numbers blanks from prompt", () => {
    const s = parsePrompt("3+{{1}}=5，{{2}}");
    expect(s.filter((x) => x.kind === "blank").map((x) => (x as { n: number }).n)).toEqual([1, 2]);
  });
  it("checks answers per blank, trimming and ignoring case", () => {
    expect(checkAnswers({ "1": "2", "2": ["Apple", "apples"] }, { 1: " 2 ", 2: "x" })).toEqual({ 1: true, 2: false });
  });
});
