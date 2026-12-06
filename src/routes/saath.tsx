import { useI18n } from "@/i18n";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Phone,
  HeartPulse,
  ShieldAlert,
  Flame,
  ShieldCheck,
  Zap,
  Banknote,
  Globe,
  Star,
  BadgeCheck,
  Clock,
  MapPin,
  ExternalLink,
  AlertTriangle,
  Info,
} from "lucide-react";
import { AssistantChat } from "@/components/AssistantChat";
import {
  DIRECTORY_CATEGORIES,
  DIRECTORY_LAST_REVIEWED,
  DIRECTORY_VERSION,
  EMERGENCY_DIRECTORY,
  LOCAL_RESOURCE_GAPS,
  type DirectoryCategoryId,
  type DirectoryEntry,
} from "@/data/emergencyDirectory";
import { LEGACY_HELPLINES } from "@/data/saathLegacyRegistry";
import {
  MAX_FAVOURITES,
  MAX_RECENTS,
  SAATH_FAVOURITES_KEY,
  SAATH_RECENTS_KEY,
  addRecentId,
  dialHref,
  parseStoredIds,
  rankDirectory,
  toggleId,
} from "@/lib/emergencyDirectory";

export const Route = createFileRoute("/saath")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Saath emergency directory · Lifeline" },
      {
        name: "description",
        content:
          "Verified Indian emergency numbers with their official source, last check date and one-tap calling.",
      },
      { property: "og:title", content: "Saath emergency directory · Lifeline" },
      {
        property: "og:description",
        content:
          "A source-backed Indian emergency directory. 112 first for immediate danger; nobody is contacted automatically.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Saath,
});

type Region = "all" | "haryana";

const VERIFIED_IDS = new Set(EMERGENCY_DIRECTORY.map((entry) => entry.id));

function when(value: string | null, hi: boolean) {
  if (!value) return hi ? "सत्यापन बाकी" : "Not independently verified";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(hi ? "hi-IN" : "en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function CategoryIcon({ category }: { category: DirectoryCategoryId }) {
  const props = { className: "size-5", "aria-hidden": true } as const;
  switch (category) {
    case "medical":
      return <HeartPulse {...props} />;
    case "accident":
      return <ShieldAlert {...props} />;
    case "rescue":
      return <Flame {...props} />;
    case "women-child":
      return <ShieldCheck {...props} />;
    case "mental-health":
      return <HeartPulse {...props} />;
    case "disaster":
      return <AlertTriangle {...props} />;
    case "utility":
      return <Zap {...props} />;
    case "cyber":
      return <Banknote {...props} />;
    default:
      return <Globe {...props} />;
  }
}

function isVerified(entry: DirectoryEntry) {
  return entry.verification === "official" && entry.lastVerified !== null;
}

function Saath() {
  const { locale } = useI18n();
  const hi = locale === "hi";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DirectoryCategoryId | "all">("all");
  const [region, setRegion] = useState<Region>("all");
  const [favourites, setFavourites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [dialed, setDialed] = useState<DirectoryEntry | null>(null);

  useEffect(() => {
    try {
      setFavourites(
        parseStoredIds(
          window.localStorage.getItem(SAATH_FAVOURITES_KEY),
          VERIFIED_IDS,
          MAX_FAVOURITES,
        ),
      );
      setRecents(
        parseStoredIds(window.localStorage.getItem(SAATH_RECENTS_KEY), VERIFIED_IDS, MAX_RECENTS),
      );
    } catch {
      // Storage can be blocked (private mode, embedded webview); the directory
      // still works without favourites and recents.
    }
  }, []);

  const persist = (key: string, ids: string[]) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      // Ignore a blocked store; the in-memory list still updates.
    }
  };

  const regionVisible = useMemo(
    () =>
      EMERGENCY_DIRECTORY.filter((entry) =>
        region === "haryana"
          ? !entry.states || entry.states.includes("Haryana")
          : !entry.states || entry.states.length === 0,
      ),
    [region],
  );

  const ranked = useMemo(
    () =>
      rankDirectory(EMERGENCY_DIRECTORY, {
        query,
        category,
        state: region === "haryana" ? "Haryana" : null,
      }),
    [query, category, region],
  );

  const byId = useMemo(() => new Map(EMERGENCY_DIRECTORY.map((entry) => [entry.id, entry])), []);
  const favouriteEntries = favourites
    .map((id) => byId.get(id))
    .filter((entry): entry is DirectoryEntry => Boolean(entry));
  const recentEntries = recents
    .map((id) => byId.get(id))
    .filter((entry): entry is DirectoryEntry => Boolean(entry));

  const favourite = (id: string) => {
    const next = toggleId(favourites, id);
    setFavourites(next);
    persist(SAATH_FAVOURITES_KEY, next);
  };

  const call = (entry: DirectoryEntry) => {
    const next = addRecentId(recents, entry.id);
    setRecents(next);
    persist(SAATH_RECENTS_KEY, next);
    setDialed(entry);
  };

  const empty = query.trim().length > 0 && ranked.length === 0;

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 pb-28 pt-7">
      <p role="note" className="mb-5 rounded-lg border border-border bg-muted p-4 text-sm">
        {hi
          ? `प्रत्येक प्रविष्टि आधिकारिक सरकारी स्रोत से जाँची गई है (अंतिम समीक्षा ${when(DIRECTORY_LAST_REVIEWED, true)}, संस्करण ${DIRECTORY_VERSION}). जिन्हें स्वतंत्र रूप से सत्यापित नहीं किया जा सका, वे स्पष्ट रूप से चिह्नित हैं। सुझाया गया मिलान चिकित्सा निर्णय नहीं है। तुरंत खतरे में 112 पर कॉल करें।`
          : `Every entry below was checked against the official page linked in it (directory reviewed ${when(DIRECTORY_LAST_REVIEWED, false)}, version ${DIRECTORY_VERSION}). Entries that could not be independently verified are marked. A suggested match is not medical triage. For immediate danger in India, call 112.`}
      </p>

      <div className="border-b border-border pb-6 text-foreground sm:pb-8">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-lg bg-card/10">
            <HeartPulse className="size-6" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-normal text-primary">
              Lifeline · Help directory
            </p>
            <h1 className="font-display text-4xl font-extrabold">Saath</h1>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {hi
            ? "भारत के आपातकालीन और सहायता नंबर, स्रोत और अंतिम सत्यापन तिथि के साथ। 112 भारत का एकीकृत आपातकालीन नंबर है।"
            : "Indian emergency and support numbers, each with its official source and last check date. 112 is India's unified emergency number."}
        </p>
        <label htmlFor="saath-search" className="sr-only">
          {hi ? "स्थिति या सेवा खोजें" : "Search by situation or service"}
        </label>
        <div className="mt-5 flex items-center gap-3 rounded-lg bg-card p-2 text-foreground shadow-sm">
          <Search className="ml-2 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="saath-search"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              hi
                ? "जैसे: सांस नहीं आ रही, एम्बुलेंस, गैस रिसाव…"
                : "e.g. not breathing, ambulance, gas leak…"
            }
            className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm outline-none"
          />
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted"
          >
            {hi ? "साफ़ करें" : "Clear"}
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {hi
            ? "कोई भी स्वचालित रूप से संपर्क नहीं किया जाता। कॉल बटन केवल आपके फ़ोन का डायलर खोलता है; लाइफलाइन यह नहीं बता सकता कि कॉल जुड़ी या नहीं।"
            : "Nobody is contacted automatically. A call button opens your phone's dialler; Lifeline cannot confirm that the call connected."}
        </p>
      </div>

      <div className="mt-5 rounded-lg border border-destructive bg-critical-soft p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-critical" aria-hidden="true" />
          <div>
            <p className="font-bold text-critical">
              {hi ? "तुरंत खतरा?" : "Immediate danger?"}
            </p>
            <p className="mt-1 text-sm text-critical">
              {hi
                ? "भारत में पुलिस, दमकल या चिकित्सा सहायता के लिए 112 पर कॉल करें। खोज परिणाम या इस सूची का इंतज़ार न करें।"
                : "Call 112 for urgent police, fire or medical help in India. Do not wait for search results or rely on this directory if someone is in immediate danger."}
            </p>
            <a
              href="tel:112"
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2.5 text-sm font-bold text-foreground"
            >
              <Phone className="size-4" aria-hidden="true" /> {hi ? "112 पर कॉल करें" : "Call 112"}
            </a>
          </div>
        </div>
      </div>

      <section className="mt-6" aria-label={hi ? "लाइफलाइन सहायक" : "Lifeline assistant"}>
        <AssistantChat className="min-h-[28rem]" />
      </section>

      <section className="mt-7" aria-label={hi ? "श्रेणी और क्षेत्र" : "Filters"}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
              category === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground"
            }`}
          >
            {hi ? "सभी" : "All"} · {regionVisible.length}
          </button>
          {DIRECTORY_CATEGORIES.map((item) => {
            const count = regionVisible.filter((entry) => entry.category === item.id).length;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${
                  category === item.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                }`}
              >
                {item.label[hi ? "hi" : "en"]} · {count}
              </button>
            );
          })}
        </div>
        <div className="mt-3 inline-flex rounded-lg border border-border bg-card p-1 text-sm">
          {(["all", "haryana"] as Region[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={region === value}
              onClick={() => setRegion(value)}
              className={`min-h-9 rounded-md px-3 font-semibold ${
                region === value ? "bg-secondary text-foreground" : "text-muted-foreground"
              }`}
            >
              {value === "all" ? (hi ? "पूरा भारत" : "All India") : "Haryana"}
            </button>
          ))}
        </div>
        {region === "haryana" && (
          <p className="mt-2 text-xs text-muted-foreground">
            {hi
              ? "हरियाणा दृश्य में राष्ट्रीय सेवाएँ और हरियाणा सरकार द्वारा सूचीबद्ध सेवाएँ दिखती हैं। ज़िला-स्तरीय नंबर तभी जोड़े जाएँगे जब आधिकारिक पुष्टि होगी।"
              : "The Haryana view shows national services plus services listed by the Government of Haryana. District-level numbers are added only when an official page confirms them."}
          </p>
        )}
      </section>

      {dialed && (
        <p role="status" className="mt-4 rounded-lg border border-border bg-secondary p-3 text-sm">
          {hi
            ? `डायलर खोला जा रहा है: ${dialed.number} (${dialed.name.hi}). लाइफलाइन कॉल के जुड़ने की पुष्टि नहीं कर सकता।`
            : `Opening your dialler for ${dialed.number} (${dialed.name.en}). Lifeline cannot confirm that the call connected.`}
        </p>
      )}

      {favouriteEntries.length > 0 && (
        <section className="mt-7">
          <h2 className="font-display text-2xl font-bold">
            {hi ? "पसंदीदा" : "Favourites"}{" "}
            <span className="text-base font-normal text-muted-foreground">
              {favouriteEntries.length}
            </span>
          </h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {favouriteEntries.map((entry) => (
              <HelplineCard
                key={`fav-${entry.id}`}
                entry={entry}
                hi={hi}
                favourite
                onFavourite={() => favourite(entry.id)}
                onCall={() => call(entry)}
              />
            ))}
          </div>
        </section>
      )}

      {recentEntries.length > 0 && (
        <section className="mt-7">
          <h2 className="font-display text-2xl font-bold">
            {hi ? "हाल में खोले गए" : "Recently opened"}{" "}
            <span className="text-base font-normal text-muted-foreground">
              {recentEntries.length}
            </span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentEntries.map((entry) => (
              <a
                key={`recent-${entry.id}`}
                href={dialHref(entry)}
                onClick={() => call(entry)}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground"
              >
                <Phone className="size-4" aria-hidden="true" /> {entry.name[hi ? "hi" : "en"]} ·{" "}
                {entry.number}
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="mt-7">
        <div className="flex flex-wrap items-end gap-2">
          <h2 className="mr-auto font-display text-2xl font-bold">
            {query.trim() || category !== "all"
              ? hi
                ? "मिलते हुए नंबर"
                : "Matching numbers"
              : hi
                ? "सत्यापित निर्देशिका"
                : "Verified directory"}
          </h2>
          <span className="text-sm text-muted-foreground">
            {ranked.length} {hi ? "सूचीबद्ध" : "listed"}
          </span>
        </div>
        {empty ? (
          <div className="mt-3 rounded-lg border border-border bg-warning-soft p-4 text-sm text-warning">
            {hi
              ? "इस निर्देशिका में कोई मेल नहीं मिला। आसान शब्द आज़माएँ। तुरंत खतरे में 112 पर कॉल करें; राष्ट्रीय राजमार्ग पर गाड़ी खराब होने पर 1033 आज़माएँ।"
              : "No verified entry matches that. Try simpler words. For immediate danger call 112; for a breakdown on a national highway try 1033."}
          </div>
        ) : (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {ranked.map((entry) => (
              <HelplineCard
                key={entry.id}
                entry={entry}
                hi={hi}
                favourite={favourites.includes(entry.id)}
                onFavourite={() => favourite(entry.id)}
                onCall={() => call(entry)}
              />
            ))}
          </div>
        )}
      </section>

      <details className="mt-7 rounded-lg border border-border bg-card p-4">
        <summary className="min-h-11 cursor-pointer font-bold text-foreground">
          {hi
            ? "स्थानीय अस्पताल, ब्लड बैंक और निजी एम्बुलेंस"
            : "Local hospitals, blood banks and private ambulances"}
        </summary>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {LOCAL_RESOURCE_GAPS.map((gap) => (
            <li key={gap.en} className="leading-6">
              {gap[hi ? "hi" : "en"]}
            </li>
          ))}
        </ul>
      </details>

      <details className="mt-4 rounded-lg border border-border bg-muted p-4">
        <summary className="min-h-11 cursor-pointer text-sm font-bold text-foreground">
          {hi
            ? `पुरानी असत्यापित सूची (${LEGACY_HELPLINES.length})`
            : `Earlier unverified registry (${LEGACY_HELPLINES.length})`}
        </summary>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {hi
            ? "ये प्रविष्टियाँ पुरानी अपलोड की गई सूची से हैं और आधिकारिक पृष्ठ से जाँची नहीं गई हैं। इनमें गलत विवरण और नंबर हो सकते हैं। इन्हें आपात स्थिति के लिए न उपयोग करें; ऊपर की सत्यापित प्रविष्टियाँ देखें।"
            : "These came from the earlier uploaded registry and were not checked against an official page. Descriptions or numbers may be wrong. Do not use them for an emergency; use the verified entries above."}
        </p>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {LEGACY_HELPLINES.map((item) => (
            <li key={`${item.number}-${item.name}`} className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase text-muted-foreground">
                {hi ? "असत्यापित" : "Unverified"}
              </span>
              <span className="min-w-0">
                <span className="font-semibold text-foreground">{item.name}</span>{" "}
                <a
                  href={`tel:${item.number.split("/")[0].replace(/[^+\d]/g, "")}`}
                  className="whitespace-nowrap font-mono text-foreground underline underline-offset-2"
                >
                  {item.number}
                </a>
              </span>
            </li>
          ))}
        </ul>
      </details>

      <p className="mt-6 rounded-lg bg-muted p-4 text-xs leading-5 text-muted-foreground">
        {hi
          ? `स्रोत: प्रत्येक प्रविष्टि में दिया आधिकारिक पृष्ठ। संस्करण ${DIRECTORY_VERSION}, अंतिम समीक्षा ${when(DIRECTORY_LAST_REVIEWED, true)}। टोल-फ्री उपलब्धता, भाषा और समय राज्य के अनुसार बदल सकते हैं। लाइफलाइन कोई कॉल नहीं करता और कोई संदेश नहीं भेजता।`
          : `Source: the official page linked in each entry. Directory version ${DIRECTORY_VERSION}, last reviewed ${when(DIRECTORY_LAST_REVIEWED, false)}. Toll-free availability, languages and hours can vary by state. Lifeline does not place calls or send messages.`}
      </p>

      <p className="mt-4 text-sm">
        <Link to="/monitor" className="text-primary underline underline-offset-2">
          {hi ? "मॉनिटर और SOS खोलें" : "Open Monitor and SOS"}
        </Link>
      </p>
    </main>
  );
}

function HelplineCard({
  entry,
  hi,
  favourite,
  onFavourite,
  onCall,
}: {
  entry: DirectoryEntry;
  hi: boolean;
  favourite: boolean;
  onFavourite: () => void;
  onCall: () => void;
}) {
  const verified = isVerified(entry);
  return (
    <article className="rounded-lg bg-card p-4 shadow-sm ring-1 ring-border">
      <div className="flex items-start gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-lg ${
            entry.emergency ? "bg-critical-soft text-critical" : "bg-muted text-muted-foreground"
          }`}
        >
          <CategoryIcon category={entry.category} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {entry.emergency && (
              <span className="rounded-full bg-critical-soft px-2 py-1 text-[10px] font-bold uppercase text-critical">
                {hi ? "आपातकाल" : "Emergency"}
              </span>
            )}
            {verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[10px] font-bold uppercase text-primary">
                <BadgeCheck className="size-3" aria-hidden="true" />
                {hi ? "सत्यापित" : "Verified"}
              </span>
            ) : (
              <span className="rounded-full border border-warning px-2 py-1 text-[10px] font-bold uppercase text-warning">
                {hi ? "असत्यापित" : "Unverified"}
              </span>
            )}
            {entry.states?.includes("Haryana") && (
              <span className="rounded-full border border-border px-2 py-1 text-[10px] font-bold uppercase text-muted-foreground">
                Haryana
              </span>
            )}
          </div>
          <h3 className="mt-1 font-bold leading-snug text-foreground">
            {entry.name[hi ? "hi" : "en"]}
          </h3>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {entry.description[hi ? "hi" : "en"]}
          </p>
          <p
            dir="ltr"
            className="mt-3 break-words font-mono text-lg font-extrabold text-foreground"
          >
            {entry.number}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden="true" /> {entry.hours[hi ? "hi" : "en"]}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3" aria-hidden="true" /> {entry.coverage[hi ? "hi" : "en"]}
            </span>
          </div>
        </div>
      </div>

      {entry.note && (
        <p className="mt-3 rounded-lg bg-secondary/60 p-2 text-[11px] leading-relaxed text-muted-foreground">
          <Info className="mr-1 inline size-3" aria-hidden="true" />
          {entry.note[hi ? "hi" : "en"]}
        </p>
      )}

      <details className="mt-2 text-[11px] text-muted-foreground">
        <summary className="min-h-9 cursor-pointer py-1">
          {hi ? "स्रोत और सत्यापन" : "Source and verification"}
        </summary>
        <p className="pt-1">
          <a
            href={entry.source.url}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 text-primary underline underline-offset-2"
          >
            {entry.source.name} <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </p>
        <p className="mt-1">
          {hi ? "अंतिम जाँच" : "Last checked"}: {when(entry.lastVerified, hi)}
        </p>
      </details>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          aria-pressed={favourite}
          onClick={onFavourite}
          aria-label={
            favourite ? (hi ? "पसंदीदा से हटाएँ" : "Remove from favourites") : hi ? "पसंदीदा बनाएँ" : "Add to favourites"
          }
          className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border ${
            favourite
              ? "border-primary bg-accent text-primary"
              : "border-border bg-card text-muted-foreground"
          }`}
        >
          <Star className={`size-4 ${favourite ? "fill-current" : ""}`} aria-hidden="true" />
        </button>
        <a
          href={dialHref(entry)}
          onClick={onCall}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-secondary px-3 text-sm font-bold text-foreground"
        >
          <Phone className="size-4" aria-hidden="true" /> {hi ? "कॉल करें" : "Call"}
        </a>
      </div>
    </article>
  );
}
