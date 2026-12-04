import { describe, expect, it } from "vitest";

import { shortName } from "./short-name";

describe("shortName", () => {
  it("drops the category from the front of the name", () => {
    expect(shortName("Buzzer - AC / DC - Continuous - 12V", "BUZZER")).toBe("AC / DC - Continuous - 12V");
    expect(shortName("Buzzer-DC-Continuous-24V", "Buzzer")).toBe("DC-Continuous-24V");
    expect(shortName("Relay: 5 pin 24V", "relay")).toBe("5 pin 24V");
  });
  it("keeps names where the category is not a separate first word", () => {
    expect(shortName("Buzzers kit", "Buzzer")).toBe("Buzzers kit");
    expect(shortName("Horn relay", "Relay")).toBe("Horn relay");
    expect(shortName("Buzzer", "Buzzer")).toBe("Buzzer");
    expect(shortName("Buzzer - ", "Buzzer")).toBe("Buzzer");
  });
  it("trims a stray separator left at the end", () => {
    expect(shortName("Buzzer - AC / DC - Continuous - 3wire -", "BUZZER")).toBe("AC / DC - Continuous - 3wire");
    expect(shortName("Lamp 12V,", null)).toBe("Lamp 12V");
    expect(shortName("-", null)).toBe("-");
  });
  it("keeps the name when there is no category", () => {
    expect(shortName("Lamp 12V", null)).toBe("Lamp 12V");
    expect(shortName("Lamp 12V", "  ")).toBe("Lamp 12V");
  });
  it("treats special characters in the category literally", () => {
    expect(shortName("A/C (Fan) - Blower", "A/C (Fan)")).toBe("Blower");
  });
});
