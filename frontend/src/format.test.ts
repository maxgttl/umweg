import { describe, expect, test } from "vitest";
import { countdown, otherDay } from "./format";

describe("Tage in Zeitangaben", () => {
  const now = new Date(2030, 2, 9, 17, 30); // Sa 9.3.2030, 17:30

  test("heute ohne Tag, sonst morgen oder Wochentag mit Datum", () => {
    expect(otherDay(new Date(2030, 2, 9, 20, 0).toISOString(), now)).toBeNull();
    expect(otherDay(new Date(2030, 2, 10, 6, 0).toISOString(), now)).toBe("morgen");
    expect(otherDay(new Date(2030, 2, 11, 5, 33).toISOString(), now)).toBe("Mo 11.3.");
  });

  test("Countdown: bald in Minuten, auch über Mitternacht; weit weg der Tag", () => {
    expect(countdown(new Date(2030, 2, 9, 17, 38).toISOString(), now)).toBe("in 8 Min");
    const late = new Date(2030, 2, 9, 23, 50);
    expect(countdown(new Date(2030, 2, 10, 0, 10).toISOString(), late)).toBe("in 20 Min");
    expect(countdown(new Date(2030, 2, 11, 5, 33).toISOString(), now)).toBe("Mo 11.3.");
  });
});
