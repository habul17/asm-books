import { describe, expect, it } from "vitest";

import { dayHeading } from "./day-heading";

describe("dayHeading", () => {
  it("names today and yesterday", () => {
    expect(dayHeading("2026-11-29", "2026-11-29")).toBe("Today");
    expect(dayHeading("2026-11-28", "2026-11-29")).toBe("Yesterday");
    expect(dayHeading("2026-11-30", "2026-12-01")).toBe("Yesterday");
  });

  it("shows weekday and date within the year, and the year otherwise", () => {
    expect(dayHeading("2026-11-15", "2026-11-29")).toBe("Sun, 15 Nov");
    expect(dayHeading("2025-12-31", "2026-01-02")).toBe("31 Dec 2025");
  });

  it("ignores a time part", () => {
    expect(dayHeading("2026-11-29T18:30:00.000Z", "2026-11-29")).toBe("Today");
  });
});
