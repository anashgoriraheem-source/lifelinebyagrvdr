import { useI18n } from "@/i18n";

/**
 * The original Lifeline open-book + graduation-cap mark.
 *
 * The repository shipped no vector version of this logo; the asset here was
 * extracted from the supplied design reference (`draft UI lifeline.pdf`) and is
 * used unchanged. Do not redraw, recolour or replace it.
 */
export function BrandMark({ size = 46 }: { size?: number }) {
  const { locale } = useI18n();
  return (
    <img
      src="/brand/lifeline-mark.png"
      alt={locale === "hi" ? "लाइफलाइन" : "Lifeline"}
      width={size}
      height={size}
      className="ll-brand-mark"
      style={{ width: size, height: size }}
      decoding="async"
    />
  );
}
