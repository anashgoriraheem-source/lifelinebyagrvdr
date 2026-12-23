/**
 * The cues the Academy route itself raises: entering and leaving a chapter,
 * unlocking a level and keeping a streak. Small screens raise their own
 * (quiz answers, chapter results) with `useLifeyCue()`.
 */
import { useEffect, useRef } from "react";
import { useLifeyCue } from "./LifeyStage";

export function AcademyLifeyCues({
  lessonId,
  hardTopic = false,
  level,
  streak,
}: {
  lessonId?: string;
  hardTopic?: boolean;
  level: number;
  streak: number;
}) {
  const emit = useLifeyCue();
  const previousLesson = useRef<string | undefined>(lessonId);
  const previousLevel = useRef(level);
  const previousStreak = useRef(streak);

  useEffect(() => {
    if (lessonId && previousLesson.current !== lessonId) {
      emit(hardTopic ? "hard-topic" : "lesson-start");
    } else if (!lessonId && previousLesson.current) {
      emit("leave");
    }
    previousLesson.current = lessonId;
  }, [lessonId, hardTopic, emit]);

  useEffect(() => {
    if (level > previousLevel.current) emit("level-unlock");
    previousLevel.current = level;
  }, [level, emit]);

  useEffect(() => {
    if (streak > previousStreak.current && previousStreak.current > 0) emit("streak");
    previousStreak.current = streak;
  }, [streak, emit]);

  return null;
}
