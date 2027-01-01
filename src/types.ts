export type Kana = {
  kana: string; romaji: string; row: string; type: "hiragana" | "katakana";
  strokes: number; hint: string; example: string;
};
export type Progress = { kana: string; correct: number; attempts: number; mastered: boolean; updatedAt: number };
export type LessonState = { id: string; completed: boolean; updatedAt: number };