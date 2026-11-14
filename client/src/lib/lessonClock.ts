// Remembers when a lesson was opened so the quiz can log total learning time
// (shown to parents as minutes per day). Capped so an idle tab doesn't inflate it.
const started = new Map<string, number>();
const MAX_SECONDS = 30 * 60;

export function startLessonClock(lessonId: string) {
  started.set(lessonId, Date.now());
}

export function lessonSeconds(lessonId: string, fallbackStart: number) {
  const start = started.get(lessonId) ?? fallbackStart;
  started.delete(lessonId);
  return Math.min(MAX_SECONDS, Math.round((Date.now() - start) / 1000));
}
