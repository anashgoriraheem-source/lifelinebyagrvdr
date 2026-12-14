import { ArrowLeft, Download, Printer } from "lucide-react";
import type { Academy2Profile } from "@/lib/academy2";
import { Chip, Section, label, type Lang } from "./ui";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  learnerName: string;
  onBack: () => void;
}

/**
 * The certificate is a record of educational effort. It is never a medical
 * qualification, licence or first-aid certification, and it says so inside the
 * document itself, not only in the surrounding interface.
 */
export function CertificateView({ lang, profile, learnerName, onBack }: Props) {
  const exam = profile.finalExam;

  if (!exam) {
    return (
      <div className="ac2-certificate-page">
        <header className="ac2-page-head">
          <h1>{label(lang, "certificate")}</h1>
        </header>
        <Section title={label(lang, "examLocked")}>
          <p>{label(lang, "examIntro")}</p>
          <button type="button" className="ac2-btn" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToDashboard")}
          </button>
        </Section>
      </div>
    );
  }

  const issued = new Date(exam.passedAt).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const download = () => {
    const lines = [
      "LIFELINE ACADEMY — CERTIFICATE OF CIVILIAN MEDICAL LITERACY",
      "",
      `Learner: ${learnerName || "Learner"}`,
      `Date: ${issued}`,
      `Final examination: ${exam.percent}% (${exam.score}/${exam.total})`,
      "",
      "This certifies that the learner completed the Lifeline Academy curriculum and passed the final examination.",
      "It is a record of educational effort, not a medical qualification, licence or first-aid certification.",
      "Lifeline Academy is not an accredited medical or first-aid training provider.",
      "",
      `Content version: ${profile.contentVersionSeen ?? "2026.12.2"}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "lifeline-academy-certificate.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ac2-certificate-page">
      <header className="ac2-page-head ac2-no-print">
        <h1>{label(lang, "certificate")}</h1>
        <div className="ac2-lesson-foot">
          <button type="button" className="ac2-btn" onClick={onBack}>
            <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "backToExam")}
          </button>
          <button type="button" className="ac2-btn" onClick={download}>
            <Download aria-hidden="true" className="size-4" /> {label(lang, "downloadCertificate")}
          </button>
          <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => window.print()}>
            <Printer aria-hidden="true" className="size-4" /> {label(lang, "printCertificate")}
          </button>
        </div>
      </header>

      <article className="ac2-certificate" aria-labelledby="ac2-cert-title">
        <p className="ac2-cert-mark">LIFELINE ACADEMY</p>
        <h2 id="ac2-cert-title">{label(lang, "certificateTitle")}</h2>
        <p className="ac2-cert-lead">{lang === "hi" ? "यह प्रमाणित करता है कि" : "This certifies that"}</p>
        <p className="ac2-cert-name">{learnerName || label(lang, "certificateName")}</p>
        <p className="ac2-cert-body">{label(lang, "certificateBody")}</p>
        <dl className="ac2-cert-meta">
          <div>
            <dt>{label(lang, "certificateDate")}</dt>
            <dd>{issued}</dd>
          </div>
          <div>
            <dt>{label(lang, "finalExam")}</dt>
            <dd>
              {exam.percent}% ({exam.score}/{exam.total})
            </dd>
          </div>
        </dl>
        <div className="ac2-cert-foot">
          <Chip tone="amber">{label(lang, "educationalOnly")}</Chip>
          <p>{label(lang, "certificateOnly")}</p>
        </div>
      </article>
    </div>
  );
}
