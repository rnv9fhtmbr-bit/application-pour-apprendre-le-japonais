import type { Kana } from "../types";
import hira from "./content/hiragana.json";
import kata from "./content/katakana.json";
export const hiragana = hira as Kana[];
export const katakana = kata as Kana[];
export const allKana = [...hiragana, ...katakana];
