import { describe, expect, it } from "vitest";
import type { JourneyPlace } from "./api";
import { betterPosition, followHere, herePlace, meters, movedFar, originFor } from "./start";

const place = (id: string): JourneyPlace => ({ id, name: id, kind: "stop", area: "", latitude: 50, longitude: 10 });

describe("Startseite", () => {
  it("rundet den Standort", () => {
    expect(herePlace({ latitude: 50.123456, longitude: 10.987654 }).id).toBe("here:50.1235,10.9877");
  });

  it("nimmt Von, dann den Standort, dann Zuhause", () => {
    const [target, from, here, home] = ["t", "f", "s", "h"].map(place);
    expect(originFor(target, from, here, home)).toBe(from);
    expect(originFor(target, null, here, home)).toBe(here);
    expect(originFor(target, null, null, home)).toBe(home);
    expect(originFor(home, null, null, home)).toBeNull();
    expect(originFor(from, from, here, home)).toBe(here);
  });

  it("misst kurze Strecken in Metern", () => {
    // 0,001 Grad Breite sind gut 111 m
    expect(Math.round(meters({ latitude: 50, longitude: 10 }, { latitude: 50.001, longitude: 10 }))).toBe(111);
  });

  it("nimmt einen neuen Standort erst ab 30 m", () => {
    const start = { latitude: 50, longitude: 10 };
    expect(movedFar(null, start)).toBe(true);
    expect(movedFar(start, { latitude: 50.0002, longitude: 10 })).toBe(false); // gut 20 m
    expect(movedFar(start, { latitude: 50.0005, longitude: 10 })).toBe(true); // gut 55 m
  });

  it("eine genaue Ortung ersetzt eine grobe sofort, eine grobe nie eine genaue", () => {
    const rough = { latitude: 50, longitude: 10, accuracy: 300 };
    const exact = { latitude: 50.0001, longitude: 10, accuracy: 10 }; // gut 10 m daneben, aber genau
    expect(betterPosition(rough, exact)).toBe(true);
    expect(betterPosition(exact, { latitude: 50.003, longitude: 10, accuracy: 300 })).toBe(false);
    expect(betterPosition(exact, { latitude: 50.0005, longitude: 10, accuracy: 8 })).toBe(true);
    expect(betterPosition(null, rough)).toBe(true); // besser grob als gar nicht
  });

  it("zieht den Standort in der Strecke nach, andere Orte bleiben", () => {
    const old = herePlace({ latitude: 50, longitude: 10 });
    const now = herePlace({ latitude: 50.001, longitude: 10 }); // gut 110 m weiter
    const stop = place("stop");
    expect(followHere({ from: old, to: stop }, now)).toEqual({ from: now, to: stop });
    expect(followHere({ from: stop, to: old }, now)).toEqual({ from: stop, to: now });
    expect(followHere({ from: now, to: stop }, now)).toBeNull();
    const near = herePlace({ latitude: 50.0005, longitude: 10 }); // gut 55 m: noch nicht neu suchen
    expect(followHere({ from: old, to: stop }, near)).toBeNull();
    expect(followHere({ from: place("a"), to: stop }, now)).toBeNull();
  });
});
