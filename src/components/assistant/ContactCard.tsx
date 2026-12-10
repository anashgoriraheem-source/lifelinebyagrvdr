import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, Copy, ExternalLink, PhoneCall, ShieldQuestion } from "lucide-react";
import type { SaathContact } from "@/lib/saathContacts";
import { formatVerifiedDate } from "@/lib/saathContacts";

/**
 * One verified Saath record inside the assistant conversation.
 *
 * Every value here is a field of a record read from `src/data/emergencyDirectory.ts`:
 * the service name, the number as published, the coverage, the hours, the source
 * page and the check date. The card never composes a number and never promises
 * that a call connected — a browser can only hand the digits to the phone app.
 *
 * Copy is English + Hindi inline (like `LocationCard`), so adding this card does
 * not change the i18n catalogue denominator.
 */
type Lang = "en" | "hi";

const COPY = {
  call: { en: "Call now", hi: "अभी कॉल करें" },
  copy: { en: "Copy number", hi: "नंबर कॉपी करें" },
  copied: { en: "Number copied", hi: "नंबर कॉपी हो गया" },
  copyFailed: { en: "Could not copy — read the number above", hi: "कॉपी नहीं हुआ — ऊपर नंबर पढ़ें" },
  openSaath: { en: "Open Saath", hi: "साथ खोलें" },
  verified: { en: "Verified", hi: "सत्यापित" },
  unverified: { en: "Not independently verified", hi: "स्वतंत्र रूप से सत्यापित नहीं" },
  checked: { en: "Last checked", hi: "अंतिम जाँच" },
  coverage: { en: "Coverage", hi: "कवरेज" },
  hours: { en: "Available", hi: "उपलब्ध" },
  source: { en: "Source", hi: "स्रोत" },
  national: { en: "All India", hi: "पूरे भारत" },
  state: { en: "State only", hi: "केवल राज्य" },
  callNote: {
    en: "Call now opens your phone app with this number. Lifeline cannot confirm that a call connected.",
    hi: "कॉल करें आपके फ़ोन ऐप में यह नंबर खोलता है। लाइफ़लाइन यह पुष्टि नहीं कर सकती कि कॉल जुड़ी।",
  },
  unverifiedNote: {
    en: "This row came from the owner's registry, not an official page, so treat the number with care and confirm it before relying on it.",
    hi: "यह प्रविष्टि मालिक की सूची से आई है, किसी सरकारी पृष्ठ से नहीं, इसलिए नंबर सावधानी से लें और उपयोग से पहले पुष्टि करें।",
  },
} as const;

function pick(lang: Lang, value: { en: string; hi: string }) {
  return lang === "hi" ? value.hi : value.en;
}

/** Digits only, so a copied number pastes into a dialler cleanly. */
export function copyableNumber(contact: SaathContact) {
  return contact.dial.replace(/[^\d+]/g, "");
}

export function ContactCard({
  contact,
  lang,
  onDial,
}: {
  contact: SaathContact;
  lang: Lang;
  /** Called when the person taps Call now, so the app can record the intent. */
  onDial?: () => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const name = pick(lang, contact.name);
  const checked = formatVerifiedDate(contact.lastVerified);

  const copy = async () => {
    const value = copyableNumber(contact);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        setCopyState("copied");
        return;
      }
      throw new Error("clipboard-unavailable");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <article className="av-contact" data-verified={contact.verified ? "true" : "false"}>
      <header className="av-contact-head">
        <h3 className="av-contact-name">{name}</h3>
        <p className="av-contact-number" aria-label={pick(lang, { en: `Number ${contact.number}`, hi: `नंबर ${contact.number}` })}>
          {contact.number}
        </p>
      </header>

      <p className="av-contact-desc">{pick(lang, contact.description)}</p>

      <dl className="av-contact-meta">
        <div>
          <dt>{pick(lang, COPY.coverage)}</dt>
          <dd>
            {pick(lang, contact.coverage)}{" "}
            {/* A national record is already described by its coverage text; the
                chip is only useful when it narrows the record to one state. */}
            {contact.scope === "state" && (
              <span className="av-contact-scope">
                {pick(lang, COPY.state)}: {contact.states.join(", ")}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>{pick(lang, COPY.hours)}</dt>
          <dd>{pick(lang, contact.hours)}</dd>
        </div>
        <div>
          <dt>{pick(lang, COPY.checked)}</dt>
          <dd>{checked ?? pick(lang, COPY.unverified)}</dd>
        </div>
        <div>
          <dt>{pick(lang, COPY.source)}</dt>
          <dd>
            <a
              className="av-contact-source"
              href={contact.source.url}
              target="_blank"
              rel="noreferrer noopener"
            >
              {contact.source.name}
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </dd>
        </div>
      </dl>

      <p className="av-contact-verified" data-verified={contact.verified ? "true" : "false"}>
        {contact.verified ? (
          <BadgeCheck className="size-4" aria-hidden="true" />
        ) : (
          <ShieldQuestion className="size-4" aria-hidden="true" />
        )}
        <span>
          {contact.verified
            ? `${contact.categoryLabel[lang]} — ${pick(lang, COPY.verified)}${
                checked ? ` ${checked}` : ""
              }`
            : `${contact.categoryLabel[lang]} — ${pick(lang, COPY.unverified)}`}
        </span>
      </p>

      <div className="av-contact-actions">
        <a
          className="av-contact-call"
          href={contact.telHref}
          onClick={() => onDial?.()}
          aria-label={`${pick(lang, COPY.call)}: ${name}, ${contact.number}`}
        >
          <PhoneCall className="size-4" aria-hidden="true" />
          {pick(lang, COPY.call)}
        </a>
        <button type="button" className="av-contact-copy" onClick={() => void copy()}>
          <Copy className="size-4" aria-hidden="true" />
          {pick(lang, COPY.copy)}
        </button>
        <Link className="av-contact-saath" to="/saath">
          {pick(lang, COPY.openSaath)}
        </Link>
      </div>

      <p className="av-contact-note" role="status">
        {copyState === "copied"
          ? pick(lang, COPY.copied)
          : copyState === "failed"
            ? pick(lang, COPY.copyFailed)
            : contact.verified
              ? pick(lang, COPY.callNote)
              : pick(lang, COPY.unverifiedNote)}
      </p>
    </article>
  );
}

export function ContactList({
  contacts,
  lang,
  onDial,
}: {
  contacts: SaathContact[];
  lang: Lang;
  onDial?: () => void;
}) {
  if (contacts.length === 0) return null;
  return (
    <div
      className="av-contacts"
      role="group"
      aria-label={pick(lang, { en: "Verified Saath contacts", hi: "सत्यापित साथ संपर्क" })}
    >
      {contacts.map((contact) => (
        <ContactCard key={contact.id} contact={contact} lang={lang} onDial={onDial} />
      ))}
    </div>
  );
}
