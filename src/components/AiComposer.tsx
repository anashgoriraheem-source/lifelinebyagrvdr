import { useId } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
export interface OutgoingImage {
  name: string;
  dataUrl: string;
}
interface Props {
  value: string;
  onValueChange: (v: string) => void;
  onSend: (v: string, image: OutgoingImage | null) => void;
  onEditLast: () => void;
  canEditLast: boolean;
  libraryOn: boolean;
  onToggleLibrary: () => void;
  busy: boolean;
  placeholder: string;
  className?: string;
  /** Starts or stops microphone capture. Absent when speech input is unavailable. */
  onVoice?: () => void;
  listening?: boolean;
  voiceHint?: string | null;
  interim?: string;
}
export function AiComposer(p: Props) {
  const { t } = useI18n();
  const id = useId();
  return (
    <form
      className={p.className}
      onSubmit={(e) => {
        e.preventDefault();
        if (p.value.trim() && !p.busy) p.onSend(p.value.trim(), null);
      }}
    >
      <label htmlFor={id} className="block text-sm">
        {t("chat.placeholder")}
      </label>
      <textarea
        id={id}
        value={p.value}
        onChange={(e) => p.onValueChange(e.target.value)}
        maxLength={2000}
        rows={3}
        placeholder={p.placeholder}
        className="mt-2 w-full rounded-lg border border-border p-3"
      />
      {p.interim && (
        <p aria-live="polite" className="mt-1 text-xs italic text-muted-foreground">
          {p.interim}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="submit" disabled={!p.value.trim() || p.busy}>
          {t("chat.send")}
        </Button>
        {p.onVoice && (
          <Button
            type="button"
            variant="outline"
            aria-pressed={Boolean(p.listening)}
            aria-label={p.listening ? t("chat.voiceStopListening") : t("chat.voiceInput")}
            onClick={p.onVoice}
            disabled={p.busy}
          >
            {p.listening ? (
              <MicOff className="me-2 size-4" aria-hidden="true" />
            ) : (
              <Mic className="me-2 size-4" aria-hidden="true" />
            )}
            {p.listening ? t("chat.voiceStopListening") : t("chat.voiceInput")}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={p.onEditLast}
          disabled={!p.canEditLast || p.busy}
        >
          {t("chat.edit")}
        </Button>
      </div>
      {p.voiceHint && (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          {p.voiceHint}
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">{t("chat.attachUnsupported")}</p>
    </form>
  );
}
