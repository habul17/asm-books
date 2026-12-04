import { describe, expect, it } from "vitest";
import { calmCase } from "./calm-case";

describe("calmCase", () => {
  it("turns an all-caps name into normal case", () => expect(calmCase("WIRING HARNESS")).toBe("Wiring harness"));
  it("keeps short forms and words with digits", () => expect(calmCase("LED BULBS 12V")).toBe("LED bulbs 12V"));
  it("keeps the dashes between words", () =>
    expect(calmCase("HARNESS-HOLDERS-FUSE BOX")).toBe("Harness-holders-fuse box"));
  it("leaves mixed-case names alone", () => expect(calmCase("Horn Relays")).toBe("Horn Relays"));
});
