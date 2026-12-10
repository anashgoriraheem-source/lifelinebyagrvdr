import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AssistantVoiceScreen } from "@/components/assistant/AssistantVoiceScreen";
import { guideById } from "@/lib/firstAid";

/** Longest question the Academy may carry into the composer. */
const MAX_QUESTION = 200;

export const Route = createFileRoute("/assistant")({
  ssr: false,
  // The guide shelf links straight to one topic (`/assistant?guide=cpr`); any
  // other value is dropped, so a hand-edited URL cannot select an unknown guide.
  // `?q=` is the Academy's "ask about this topic" link: it only seeds the
  // composer, so a crafted URL cannot send anything on the person's behalf.
  validateSearch: (
    search: Record<string, unknown>,
  ): { guide?: string; q?: string } => ({
    guide: typeof search.guide === "string" && guideById(search.guide) ? search.guide : undefined,
    q:
      typeof search.q === "string"
        ? search.q.replace(/\s+/g, " ").trim().slice(0, MAX_QUESTION) || undefined
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Emergency Assistant — Lifeline" },
      {
        name: "description",
        content:
          "Speak to Lifeline's emergency assistant in English, Hindi or Hinglish, with offline first-aid guidance and 112 one tap away.",
      },
    ],
  }),
  component: AssistantPage,
});

/**
 * The voice screen is the assistant.
 *
 * `?guide=` still opens a specific first-aid guide, so every link from the guide
 * shelf keeps working; closing the guide clears the parameter and returns to the
 * orb without a page reload.
 */
function AssistantPage() {
  const { guide, q } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <AssistantVoiceScreen
      guideId={guide}
      initialQuestion={q}
      onCloseGuide={() => {
        void navigate({ to: "/assistant", search: {} });
      }}
    />
  );
}
