import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Lesson, QuizAnswer } from "@/data/academy";
import {
  type Academy2Profile,
  type AssessmentOutcome,
  type FinalExamRecord,
  type NotificationPreferences,
  type ReviewOutcome,
  applyAssessment,
  buildDashboard,
  claimDailyMission,
  claimWeeklyChallenge,
  currentTimeZone,
  dueRevisionItems,
  emptyProfile,
  recordFinalExam,
  reconcileCompletion,
  reviewQuestion,
  setDailyGoal,
  toggleBookmark,
  useStreakFreeze,
} from "@/lib/academy2";
import { chooseProfile, readLocalProfile, seedFromLegacy, writeLocalProfile } from "@/lib/academy2Storage";
import { loadAcademy2, resetAcademy2, saveAcademy2, gradeAcademy2Assessment } from "@/lib/academy2.functions";
import { markNotificationSent, type AcademyNotification } from "@/lib/academyNotifications";

/**
 * Binds the pure academy engine to this browser and, when signed in, to the
 * learner's own rows. The engine stays the only place that grades or awards;
 * this hook only persists what it returns.
 */

export type Academy2Status = "loading" | "ready" | "error";

export interface Academy2Api {
  profile: Academy2Profile;
  status: Academy2Status;
  notice: string;
  clearNotice: () => void;
  dashboard: ReturnType<typeof buildDashboard>;
  revision: ReturnType<typeof dueRevisionItems>;
  now: Date;
  complete: (lesson: Lesson, answers: Record<string, QuizAnswer | undefined>) => AssessmentOutcome;
  review: (lesson: Lesson, questionId: string, answer: QuizAnswer | undefined) => ReviewOutcome;
  claimMission: (missionId: string) => number;
  claimWeekly: () => number;
  freeze: () => void;
  bookmark: (lessonId: string, bookmarked: boolean) => void;
  goal: (value: number) => void;
  notifications: (prefs: NotificationPreferences) => void;
  markSent: (notification: AcademyNotification) => void;
  finishExam: (score: number, total: number) => { passed: boolean; percent: number };
  reset: () => Promise<boolean>;
  examRecord: FinalExamRecord | null;
}

export function useAcademy2(userId: string | null | undefined, saveFailedText: string): Academy2Api {
  const [profile, setProfile] = useState<Academy2Profile>(() => {
    const local = readLocalProfile();
    return seedFromLegacy(local);
  });
  const [status, setStatus] = useState<Academy2Status>("loading");
  const [notice, setNotice] = useState("");
  const [now] = useState(() => new Date());

  const load = useServerFn(loadAcademy2);
  const save = useServerFn(saveAcademy2);
  const resetRemote = useServerFn(resetAcademy2);
  const gradeRemote = useServerFn(gradeAcademy2Assessment);

  const savedRef = useRef<string>("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const flush = useCallback(
    (value: Academy2Profile) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (!userId) return;
        const serialised = JSON.stringify(value);
        if (serialised === savedRef.current) return;
        save({ data: { profile: value } })
          .then(() => {
            savedRef.current = serialised;
          })
          .catch(() => setNotice(saveFailedText));
      }, 700);
    },
    [userId, save, saveFailedText],
  );

  const commit = useCallback(
    (next: Academy2Profile) => {
      profileRef.current = next;
      writeLocalProfile(next);
      setProfile(next);
      flush(next);
      return next;
    },
    [flush],
  );

  useEffect(() => {
    let active = true;
    const local = seedFromLegacy(readLocalProfile());
    writeLocalProfile(local);
    if (!userId) {
      setProfile(local);
      setStatus("ready");
      return () => {
        active = false;
      };
    }
    setStatus("loading");
    load()
      .then((remote) => {
        if (!active) return;
        const merged = chooseProfile(local, remote);
        writeLocalProfile(merged);
        setProfile(merged);
        setStatus("ready");
        savedRef.current = JSON.stringify(remote);
        if (JSON.stringify(merged) !== JSON.stringify(remote)) flush(merged);
      })
      .catch(() => {
        if (!active) return;
        setProfile(local);
        setStatus("error");
      });
    return () => {
      active = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // `load` and `flush` are stable server functions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const dashboard = useMemo(
    () => buildDashboard(profile, now, profile.notifications.timezone || currentTimeZone()),
    [profile, now],
  );
  const revision = useMemo(() => dueRevisionItems(profile, now), [profile, now]);

  const complete = useCallback(
    (lesson: Lesson, answers: Record<string, QuizAnswer | undefined>) => {
      const outcome = applyAssessment(profile, lesson, answers, new Date());
      commit(outcome.profile);

      // Signed in, the same answers are graded again on the server and the
      // stored completion is reconciled with that result. Usually identical.
      if (userId) {
        const wire: Record<string, QuizAnswer> = {};
        for (const [questionId, answer] of Object.entries(answers)) {
          wire[questionId] = answer === undefined ? null : answer;
        }
        void gradeRemote({ data: { lessonId: lesson.id, answers: wire } })
          .then((server) => {
            const next = reconcileCompletion(profileRef.current, lesson.id, server, new Date());
            if (next !== profileRef.current) commit(next);
          })
          .catch(() => {
            // The local result stands; the next save retries persistence.
          });
      }
      return outcome;
    },
    [profile, commit, userId, gradeRemote],
  );

  const review = useCallback(
    (lesson: Lesson, questionId: string, answer: QuizAnswer | undefined) => {
      const outcome = reviewQuestion(profile, lesson, questionId, answer, new Date());
      commit(outcome.profile);
      return outcome;
    },
    [profile, commit],
  );

  const claimMission = useCallback(
    (missionId: string) => {
      const outcome = claimDailyMission(profile, missionId, new Date());
      if (outcome.awarded > 0) commit(outcome.profile);
      return outcome.awarded;
    },
    [profile, commit],
  );

  const claimWeekly = useCallback(() => {
    const outcome = claimWeeklyChallenge(profile, new Date());
    if (outcome.awarded > 0) commit(outcome.profile);
    return outcome.awarded;
  }, [profile, commit]);

  const freeze = useCallback(() => {
    const next = useStreakFreeze(profile, new Date());
    if (next !== profile) commit(next);
  }, [profile, commit]);

  const bookmark = useCallback(
    (lessonId: string, bookmarked: boolean) => commit(toggleBookmark(profile, lessonId, bookmarked)),
    [profile, commit],
  );

  const goal = useCallback(
    (value: number) => commit(setDailyGoal(profile, value, new Date())),
    [profile, commit],
  );

  const notifications = useCallback(
    (prefs: NotificationPreferences) => {
      commit({ ...profile, notifications: prefs, updatedAt: new Date().toISOString() });
    },
    [profile, commit],
  );

  const markSent = useCallback(
    (notification: AcademyNotification) => {
      commit(markNotificationSent(profile, notification));
    },
    [profile, commit],
  );

  const finishExam = useCallback(
    (score: number, total: number) => {
      const outcome = recordFinalExam(profile, score, total, new Date());
      commit(outcome.profile);
      return { passed: outcome.passed, percent: outcome.percent };
    },
    [profile, commit],
  );

  const reset = useCallback(async () => {
    if (userId) {
      try {
        await resetRemote();
      } catch {
        setNotice(saveFailedText);
        return false;
      }
    }
    const cleared = emptyProfile(new Date(), currentTimeZone());
    writeLocalProfile(cleared);
    setProfile(cleared);
    savedRef.current = "";
    return true;
  }, [userId, resetRemote, saveFailedText]);

  // A milestone day also keeps the cross-tab ledger consistent.
  return {
    profile,
    status,
    notice,
    clearNotice: () => setNotice(""),
    dashboard,
    revision,
    now,
    complete,
    review,
    claimMission,
    claimWeekly,
    freeze,
    bookmark,
    goal,
    notifications,
    markSent,
    finishExam,
    reset,
    examRecord: profile.finalExam,
  };
}
