import { describe, expect, it } from "vitest";
import { hiragana, katakana, allKana } from "../src/data/kana";
describe("inventaire des kana fondamentaux", () => {
  it("contient 46 hiragana et 46 katakana", () => {
    expect(hiragana).toHaveLength(46);
    expect(katakana).toHaveLength(46);
  });
  it("ne contient pas de doublons dans chaque syllabaire", () => {
    expect(new Set(hiragana.map(k => k.kana)).size).toBe(46);
    expect(new Set(katakana.map(k => k.kana)).size).toBe(46);
  });
  it("associe à chaque caractère une lecture et un nombre de traits positif", () => {
    for (const kana of allKana) {
      expect(kana.romaji.length).toBeGreaterThan(0);
      expect(kana.strokes).toBeGreaterThan(0);
      expect(kana.hint.length).toBeGreaterThan(0);
    }
  });
});