import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { LearnChrome } from "@/components/chrome/LearnChrome";
import { EmergencyChrome } from "@/components/chrome/EmergencyChrome";
import { modeForPath } from "@/lib/mode";
import { useI18n } from "@/i18n";

export function Nav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const mode = modeForPath(pathname);
  const { t } = useI18n();

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "learn") root.dataset.mode = "learn";
    else if (mode === "emergency") root.dataset.mode = "emergency";
    else delete root.dataset.mode;
    return () => {
      delete root.dataset.mode;
    };
  }, [mode]);

  if (mode === "choose") return null;

  // The assistant is a full-screen voice experience. It carries its own header
  // (logo, title, connection state) and its own exit control, so the site chrome
  // would only repeat it and take vertical space from the orb. The academy has
  // its own persistent shell (top bar, sidebar, mobile navigation) with a link
  // back to Lifeline, so the learning chrome would duplicate it. Emergency mode
  // is unaffected.
  if (pathname === "/assistant" || pathname.startsWith("/academy")) {
    return (
      <a href="#main-content" className="skip-link">
        {t("common.skip")}
      </a>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        {t("common.skip")}
      </a>
      {mode === "emergency" ? <EmergencyChrome /> : <LearnChrome />}
    </>
  );
}
