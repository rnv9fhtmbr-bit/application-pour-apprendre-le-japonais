import Dexie, { type Table } from "dexie";
import type { Progress, LessonState } from "../types";
class JourneyDB extends Dexie {
  progress!: Table<Progress, string>;
  lessons!: Table<LessonState, string>;
  constructor() {
    super("nihongo-journey");
    this.version(1).stores({ progress: "kana, mastered, updatedAt", lessons: "id, completed, updatedAt" });
  }
}
export const db = new JourneyDB();
export async function saveAnswer(kana: string, correct: boolean) {
  const old = await db.progress.get(kana);
  const attempts = (old?.attempts ?? 0) + 1;
  const count = (old?.correct ?? 0) + (correct ? 1 : 0);
  await db.progress.put({ kana, attempts, correct: count, mastered: attempts >= 3 && count / attempts >= 0.8, updatedAt: Date.now() });
}
export async function exportProgress() {
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), progress: await db.progress.toArray(), lessons: await db.lessons.toArray() }, null, 2);
}
export async function importProgress(raw: string) {
  const data = JSON.parse(raw);
  if (data.version !== 1 || !Array.isArray(data.progress) || !Array.isArray(data.lessons)) throw new Error("Fichier de progression non reconnu.");
  await db.transaction("rw", db.progress, db.lessons, async () => {
    await db.progress.bulkPut(data.progress);
    await db.lessons.bulkPut(data.lessons);
  });
}