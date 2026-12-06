import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AssistantVoiceScreen } from "@/components/assistant/AssistantVoiceScreen";
import { guideById } from "@/lib/firstAid";

export const Route = createFileRoute("/assistant")({
  ssr: false,
  // The guide shelf links straight to one topic (`/assistant?guide=cpr`); any
  // other value is dropped, so a hand-edited URL cannot select an unknown guide.
  validateSearch: (search: Record<string, unknown>): { guide?: string } => ({
    guide: typeof search.guide === "string" && guideById(search.guide) ? search.guide : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Emergency Assistant · Lifeline" },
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
  const { guide } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <AssistantVoiceScreen
      guideId={guide}
      onCloseGuide={() => {
        void navigate({ to: "/assistant", search: {} });
      }}
    />
  );
}
