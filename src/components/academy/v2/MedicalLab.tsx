import { useMemo, useState, type ReactNode } from "react";
import { HeartPulse, Wind, Droplets, Candy, Zap, Dumbbell, Shield, CircleGauge } from "lucide-react";
import { b, type Bi } from "@/data/academy";
import { Chip, label, tx, type Lang } from "./ui";

/**
 * The body lab: interactive physiology models the learner drives.
 *
 * Every number here is an illustrative teaching value, labelled as such —
 * these are simplified models, not measurements and not medical devices.
 * Controls are native sliders and buttons; motion is CSS and disabled under
 * prefers-reduced-motion, leaving the sliders fully functional.
 */

type DemoId = "heart" | "breath" | "kidney" | "glucose" | "nerve" | "muscle" | "immune" | "plaque";

const DEMOS: Array<{ id: DemoId; title: Bi; icon: typeof HeartPulse }> = [
  { id: "heart", title: b("Heart pump", "हृदय पंप"), icon: HeartPulse },
  { id: "breath", title: b("Breathing", "साँस लेना"), icon: Wind },
  { id: "kidney", title: b("Kidney filter", "गुर्दा छानन"), icon: Droplets },
  { id: "glucose", title: b("Sugar control", "शर्करा नियंत्रण"), icon: Candy },
  { id: "nerve", title: b("Nerve signal", "तंत्रिका संकेत"), icon: Zap },
  { id: "muscle", title: b("Muscle pull", "मांसपेशी खिंचाव"), icon: Dumbbell },
  { id: "immune", title: b("Immune response", "प्रतिरक्षा प्रतिक्रिया"), icon: Shield },
  { id: "plaque", title: b("Narrowing artery", "सँकरती धमनी"), icon: CircleGauge },
];

interface Props {
  lang: Lang;
  onOpenLesson: (lessonId: string) => void;
}

export function MedicalLab({ lang, onOpenLesson }: Props) {
  const [active, setActive] = useState<DemoId>("heart");
  return (
    <div className="la3-lab">
      <header className="ac2-page-head">
        <h1>{label(lang, "medicalLab")}</h1>
        <p className="ac2-hint">{label(lang, "labIntro")}</p>
        <p className="ac2-hint">{label(lang, "labControlHint")}</p>
      </header>

      <div className="la3-lab-tabs" role="tablist" aria-label={label(lang, "medicalLab")}>
        {DEMOS.map((demo) => {
          const Icon = demo.icon;
          return (
            <button
              key={demo.id}
              type="button"
              role="tab"
              aria-selected={active === demo.id}
              data-active={active === demo.id || undefined}
              onClick={() => setActive(demo.id)}
            >
              <Icon aria-hidden="true" className="size-4" />
              <span>{tx(lang, demo.title)}</span>
            </button>
          );
        })}
      </div>

      {active === "heart" && <HeartDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "breath" && <BreathDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "kidney" && <KidneyDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "glucose" && <GlucoseDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "nerve" && <NerveDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "muscle" && <MuscleDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "immune" && <ImmuneDemo lang={lang} onOpenLesson={onOpenLesson} />}
      {active === "plaque" && <PlaqueDemo lang={lang} onOpenLesson={onOpenLesson} />}
    </div>
  );
}

function DemoShell({
  lang,
  title,
  intro,
  lessonId,
  onOpenLesson,
  children,
}: {
  lang: Lang;
  title: Bi;
  intro: Bi;
  lessonId: string;
  onOpenLesson: (lessonId: string) => void;
  children: ReactNode;
}) {
  return (
    <section className="la3-demo">
      <h2>{tx(lang, title)}</h2>
      <p>{tx(lang, intro)}</p>
      {children}
      <button type="button" className="ac2-btn" onClick={() => onOpenLesson(lessonId)}>
        {label(lang, "caseOpenLesson")}
      </button>
    </section>
  );
}

function Slider({
  lang,
  id,
  labelText,
  min,
  max,
  step = 1,
  value,
  onChange,
  unit,
}: {
  lang: Lang;
  id: string;
  labelText: Bi;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
}) {
  return (
    <div className="la3-control">
      <label htmlFor={id}>
        {tx(lang, labelText)}:{" "}
        <strong>
          {value}
          {unit ? ` ${unit}` : ""}
        </strong>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

function HeartDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [rate, setRate] = useState(70);
  const output = ((rate * 70) / 1000).toFixed(1);
  return (
    <DemoShell
      lang={lang}
      title={b("The heart as a pump", "पंप के रूप में हृदय")}
      intro={b(
        "Cardiac output is rate times stroke volume. This teaching model holds stroke volume at an illustrative 70 mL per beat — real stroke volume changes with fitness, filling and disease.",
        "हृदय निर्गम दर गुणा स्ट्रोक आयतन है। यह शैक्षिक मॉडल स्ट्रोक आयतन को चित्रात्मक 70 मि.ली. प्रति धड़कन स्थिर रखता है — असली स्ट्रोक आयतन तंदुरुस्ती, भरने और बीमारी के साथ बदलता है।",
      )}
      lessonId="heart-structure-and-ecg"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-heart-rate" labelText={b("Heart rate", "हृदय दर")} min={45} max={170} value={rate} onChange={setRate} unit={lang === "hi" ? "प्रति मिनट" : "per min"} />
      <div className="la3-visual" aria-hidden="true">
        <span
          className="la3-heart-pulse"
          style={{ animationDuration: `${60 / rate}s` }}
        >
          ♥
        </span>
      </div>
      <p className="la3-result" aria-live="polite">
        {lang === "hi"
          ? `${rate} प्रति मिनट × 70 मि.ली. ≈ ${output} लीटर प्रति मिनट (चित्रात्मक)। शरीर की माँग बढ़ने पर दर और स्ट्रोक आयतन दोनों बढ़ सकते हैं।`
          : `${rate}/min × 70 mL ≈ ${output} L/min (illustrative). As demand rises, both rate and stroke volume can increase.`}
      </p>
    </DemoShell>
  );
}

function BreathDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [rate, setRate] = useState(14);
  const [phase, setPhase] = useState<"in" | "out">("in");
  return (
    <DemoShell
      lang={lang}
      title={b("Breathing mechanics", "साँस यांत्रिकी")}
      intro={b(
        "The diaphragm flattens to draw air in and relaxes to let air out. Exercise raises carbon-dioxide production, so the brainstem raises rate — control working, not failure.",
        "डायाफ्राम हवा अंदर खींचने के लिए चपटा होता है और हवा बाहर जाने देने के लिए शिथिल होता है। व्यायाम कार्बन-डाइऑक्साइड उत्पादन बढ़ाता है, इसलिए मस्तिष्क-स्तंभ दर बढ़ाता है — नियंत्रण का काम, विफलता नहीं।",
      )}
      lessonId="how-breathing-works"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-breath-rate" labelText={b("Breathing rate", "साँस दर")} min={8} max={32} value={rate} onChange={setRate} unit={lang === "hi" ? "प्रति मिनट" : "per min"} />
      <div className="la3-visual" aria-hidden="true">
        <svg viewBox="0 0 200 110" className="la3-diaphragm-svg">
          <ellipse cx="100" cy="38" rx="46" ry={phase === "in" ? 20 : 30} className="la3-lung" />
          <path d={phase === "in" ? "M40 78 Q100 96 160 78" : "M40 70 Q100 44 160 70"} className="la3-diaphragm-line" />
          <text x="100" y="104" textAnchor="middle" className="la3-svg-text">
            {phase === "in" ? (lang === "hi" ? "डायाफ्राम चपटा — हवा अंदर" : "Diaphragm flat — air in") : lang === "hi" ? "डायाफ्राम गुंबद — हवा बाहर" : "Diaphragm domed — air out"}
          </text>
        </svg>
      </div>
      <div className="la3-button-row">
        <button type="button" className={phase === "in" ? "ac2-btn ac2-btn-primary" : "ac2-btn"} aria-pressed={phase === "in"} onClick={() => setPhase("in")}>
          {lang === "hi" ? "श्वसन (अंदर)" : "Breathe in"}
        </button>
        <button type="button" className={phase === "out" ? "ac2-btn ac2-btn-primary" : "ac2-btn"} aria-pressed={phase === "out"} onClick={() => setPhase("out")}>
          {lang === "hi" ? "प्रश्वसन (बाहर)" : "Breathe out"}
        </button>
      </div>
      <p className="la3-result" aria-live="polite">
        {rate >= 20
          ? lang === "hi"
            ? "ऊँची दर आमतौर पर बढ़ी माँग या संकट दर्शाती है। वाक्य टूटना और कंधे उठाना गंभीरता के संकेत हैं।"
            : "A high rate usually signals raised demand or distress. Broken sentences and shoulder-lifting are severity signs."
          : lang === "hi"
            ? "विश्राम दर सामान्यतः मध्य-10 में होती है। गति व्यायाम और भावना के साथ बदलती है।"
            : "Resting rate usually sits in the mid-teens. It shifts with exercise and emotion."}
      </p>
    </DemoShell>
  );
}

function KidneyDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [flow, setFlow] = useState(100);
  const filtered = Math.round((180 * flow) / 100);
  const reclaimed = Math.round(filtered * 0.99);
  const urine = Math.max(1, filtered - reclaimed);
  return (
    <DemoShell
      lang={lang}
      title={b("Filtration and reclaim", "छनन और पुनःप्राप्ति")}
      intro={b(
        "Teaching scale: about 180 litres filtered daily in adults, almost all reclaimed. This model scales those ideas with blood flow — simplified, not a kidney test.",
        "शैक्षिक पैमाना: वयस्कों में रोज़ लगभग 180 लीटर छनता है, लगभग सारा पुनःप्राप्त। यह मॉडल रक्त प्रवाह के साथ उन विचारों को मापता है — सरलीकृत, गुर्दा परीक्षण नहीं।",
      )}
      lessonId="kidney-filtration"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-kidney-flow" labelText={b("Blood flow to kidneys", "गुर्दों तक रक्त प्रवाह")} min={10} max={110} step={5} value={flow} onChange={setFlow} unit="%" />
      <div className="la3-bars" aria-hidden="true">
        <div><span style={{ width: `${Math.min(100, filtered / 2)}%` }} />{lang === "hi" ? "छना" : "Filtered"} ≈{filtered} L</div>
        <div><span style={{ width: `${Math.min(100, reclaimed / 2)}%` }} />{lang === "hi" ? "पुनःप्राप्त" : "Reclaimed"} ≈{reclaimed} L</div>
        <div><span style={{ width: `${Math.min(100, urine * 8)}%` }} />{lang === "hi" ? "मूत्र (चित्रात्मक)" : "Urine (illustrative)"} ≈{urine} L</div>
      </div>
      <p className="la3-result" aria-live="polite">
        {flow < 50
          ? lang === "hi"
            ? "कम प्रवाह का अर्थ कम छनन है — शरीर से अपशिष्ट धीरे हटता है। इसलिए रक्तचाप और मधुमेह नियंत्रण वर्षों में गुर्दों की रक्षा करते हैं।"
            : "Low flow means low filtration — wastes clear slowly. That is why pressure and diabetes control protect kidneys over years."
          : lang === "hi"
            ? "सामान्य प्रवाह पर छानन और पुनःप्राप्ति संतुलित रहते हैं; मूत्र अंतिम छोटा अंश है।"
            : "At normal flow, filtration and reclaim stay balanced; urine is the small final share."}
      </p>
    </DemoShell>
  );
}

function GlucoseDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [meal, setMeal] = useState(40);
  const points = useMemo(() => {
    const peak = 90 + meal * 1.1;
    return [90, 90 + meal * 0.5, peak, peak - meal * 0.45, 92 + meal * 0.12]
      .map((value, index) => `${20 + index * 55},${120 - (value - 80)}`)
      .join(" ");
  }, [meal]);
  return (
    <DemoShell
      lang={lang}
      title={b("Sugar rises, insulin answers", "शर्करा बढ़ती है, इंसुलिन जवाब देता है")}
      intro={b(
        "A loop in one picture: meal carbohydrate raises blood sugar, insulin rises in response, cells take sugar in, level settles. The curve is conceptual — real responses vary with fibre, activity, illness and medicines.",
        "एक तस्वीर में लूप: भोजन कार्बोहाइड्रेट रक्त शर्करा बढ़ाता है, जवाब में इंसुलिन बढ़ता है, कोशिकाएँ शर्करा लेती हैं, स्तर स्थिर होता है। वक्र अवधारणात्मक है — असली प्रतिक्रियाएँ रेशे, गतिविधि, बीमारी और दवाओं के साथ बदलती हैं।",
      )}
      lessonId="homeostasis-and-feedback"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-glucose-meal" labelText={b("Meal carbohydrate (illustrative)", "भोजन कार्बोहाइड्रेट (चित्रात्मक)")} min={0} max={120} step={5} value={meal} onChange={setMeal} unit={lang === "hi" ? "ग्राम" : "g"} />
      <svg viewBox="0 0 280 150" className="la3-chart" role="img" aria-label={lang === "hi" ? "शर्करा वक्र चित्रण" : "Illustrative sugar curve"}>
        <polyline points={points} className="la3-chart-line" fill="none" />
        <line x1="20" y1="60" x2="260" y2="60" className="la3-chart-target" />
        <text x="262" y="56" className="la3-svg-text">target</text>
      </svg>
      <p className="la3-result" aria-live="polite">
        {meal === 0
          ? lang === "hi"
            ? "कोई कार्बोहाइड्रेट नहीं — शर्करा स्थिर रहती है, इंसुलिन प्रतिक्रिया न्यून।"
            : "No carbohydrate — sugar stays level, insulin response minimal."
          : meal > 80
            ? lang === "hi"
              ? "बड़ा तेज़ कार्ब भार बड़ी शिखर और मज़बूत इंसुलिन प्रतिक्रिया लाता है; रेशा और गतिविधि वक्र नरम करते हैं।"
              : "A large fast carbohydrate load brings a higher peak and stronger insulin response; fibre and activity soften the curve."
            : lang === "hi"
              ? "मध्यम भार मध्यम शिखर लाता है, फिर लूप स्तर वापिस लाता है।"
              : "A moderate load brings a moderate peak, then the loop settles the level."}
      </p>
    </DemoShell>
  );
}

function NerveDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [step, setStep] = useState(0);
  const [myelin, setMyelin] = useState(true);
  const stages = [
    b("Resting: ready, charged.", "विश्राम: तैयार, आवेशित।"),
    b("Signal fires and travels down the axon.", "संकेत चलता है और अक्षतंतु से यात्रा करता है।"),
    b("Chemical messengers cross the junction.", "रासायनिक संदेशवाहक जंक्शन पार करते हैं।"),
    b("Next cell responds; the line recovers.", "अगली कोशिका जवाब देती है; लाइन पुनःप्राप्त होती है।"),
  ];
  return (
    <DemoShell
      lang={lang}
      title={b("A nerve signal, step by step", "तंत्रिका संकेत, चरण-दर-चरण")}
      intro={b(
        "Press through the steps. Myelin insulation lets signals jump node to node — the teaching toggle shows why insulated fibres are fast fibres.",
        "चरणों से गुज़रें। माइलिन इन्सुलेशन संकेतों को नोड-दर-नोड कूदने देता है — शिक्षण टॉगल दिखाता है इन्सुलेटेड तंतु तेज़ तंतु क्यों हैं।",
      )}
      lessonId="nervous-system-map"
      onOpenLesson={onOpenLesson}
    >
      <div className="la3-visual">
        <svg viewBox="0 0 300 80" role="img" aria-label={lang === "hi" ? "तंत्रिका तंतु चित्रण" : "Nerve fibre illustration"}>
          <line x1="20" y1="40" x2="280" y2="40" className="la3-axon" strokeWidth={myelin ? 10 : 4} />
          {myelin && [60, 120, 180, 240].map((x) => (
            <rect key={x} x={x} y="30" width="34" height="20" rx="8" className="la3-myelin" />
          ))}
          <circle cx={30 + step * 80} cy="40" r="10" className="la3-signal-dot" />
        </svg>
      </div>
      <p className="la3-result" aria-live="polite">{tx(lang, stages[step])}</p>
      <div className="la3-button-row">
        <button type="button" className="ac2-btn" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
          {lang === "hi" ? "पीछे" : "Back"}
        </button>
        <button type="button" className="ac2-btn ac2-btn-primary" onClick={() => setStep((value) => Math.min(3, value + 1))} disabled={step === 3}>
          {lang === "hi" ? "संकेत भेजें" : "Send signal"}
        </button>
        <button type="button" className="ac2-btn" aria-pressed={myelin} onClick={() => setMyelin((value) => !value)}>
          {myelin ? (lang === "hi" ? "माइलिन: चालू" : "Myelin: on") : lang === "hi" ? "माइलिन: बंद" : "Myelin: off"}
        </button>
      </div>
      <p className="ac2-hint">
        {myelin
          ? lang === "hi"
            ? "माइलिन के साथ संकेत नोडों के बीच कूदता है — तेज़ और कुशल।"
            : "With myelin, the signal jumps between nodes — fast and efficient."
          : lang === "hi"
            ? "माइलिन बिना संकेत धीरे रेंगता है; क्षति इसी रेंगने को और बदतर करती है।"
            : "Without myelin the signal crawls; damage makes that crawl worse."}
      </p>
    </DemoShell>
  );
}

function MuscleDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [effort, setEffort] = useState(30);
  return (
    <DemoShell
      lang={lang}
      title={b("Muscles pull, pairs balance", "मांसपेशियाँ खींचती हैं, जोड़े संतुलित करते हैं")}
      intro={b(
        "Muscles only pull. Effort recruits more fibres — force rises with effort until fatigue sets in. Antagonist pairs straighten what agonists bend.",
        "मांसपेशियाँ केवल खींचती हैं। प्रयास अधिक तंतु भर्ती करता है — बल प्रयास के साथ बढ़ता है जब तक थकान न आए। प्रतिपक्षी जोड़े वही सीधा करते हैं जो अग्रदूत मोड़ते हैं।",
      )}
      lessonId="bones-joints-and-muscles"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-muscle-effort" labelText={b("Effort (illustrative)", "प्रयास (चित्रात्मक)")} min={0} max={100} value={effort} onChange={setEffort} unit="%" />
      <div className="la3-bars" aria-hidden="true">
        <div><span style={{ width: `${effort}%` }} />{lang === "hi" ? "बल" : "Force"} {effort}%</div>
      </div>
      <p className="la3-result" aria-live="polite">
        {effort < 25
          ? lang === "hi"
            ? "कम प्रयास कुछ तंतु भर्ती करता है — हल्की मुद्रा पर्याप्त।"
            : "Low effort recruits few fibres — light posture suffices."
          : effort > 75
            ? lang === "hi"
              ? "उच्च प्रयास शीघ्र थकान लाता है; गर्म-अप और क्रमिक बढ़ोतरी चोट जोखिम घटाती है।"
              : "High effort fatigues quickly; warming up and progressing gradually lowers injury risk."
            : lang === "hi"
              ? "मध्यम प्रयास रोज़ के काम की रेंज है — जोड़ों पर संतुलित भार।"
              : "Moderate effort is the everyday-work range — balanced joint load."}
      </p>
    </DemoShell>
  );
}

function ImmuneDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [day, setDay] = useState(3);
  const antibody = day < 4 ? day * 4 : day < 9 ? 16 + (day - 4) * 14 : Math.max(30, 86 - (day - 9) * 7);
  const points = Array.from({ length: 15 }, (_, index) => {
    const value = index < 4 ? index * 4 : index < 9 ? 16 + (index - 4) * 14 : Math.max(30, 86 - (index - 9) * 7);
    return `${20 + index * 18},${125 - value}`;
  }).join(" ");
  return (
    <DemoShell
      lang={lang}
      title={b("Learning to defend: the first response", "रक्षा सीखना: पहली प्रतिक्रिया")}
      intro={b(
        "First encounter takes days — germs multiply while targeted weapons are built. Vaccines move this learning to before the encounter; memory makes the second response hours-fast. Conceptual curve, illustrative days.",
        "पहली मुलाक़ात में दिन लगते हैं — लक्षित हथियार बनते समय जीवाणु गुणते हैं। टीके इस सीख को मुलाक़ात से पहले ले जाते हैं; स्मृति दूसरी प्रतिक्रिया घंटों-तेज़ बनाती है। अवधारणात्मक वक्र, चित्रात्मक दिन।",
      )}
      lessonId="vaccines-how-they-protect"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-immune-day" labelText={b("Days since first encounter (illustrative)", "पहली मुलाक़ात से दिन (चित्रात्मक)")} min={0} max={14} value={day} onChange={setDay} unit={lang === "hi" ? "दिन" : "days"} />
      <svg viewBox="0 0 290 150" className="la3-chart" role="img" aria-label={lang === "hi" ? "एंटीबॉडी वक्र चित्रण" : "Illustrative antibody curve"}>
        <polyline points={points} className="la3-chart-line" fill="none" />
        <circle cx={20 + day * 18} cy={125 - antibody} r="5" className="la3-signal-dot" />
      </svg>
      <p className="la3-result" aria-live="polite">
        {day < 4
          ? lang === "hi"
            ? "प्रारंभिक चरण: सीख जारी, रक्षा अभी बन रही है — यही कारण है कि कुछ संक्रमण लक्षणों से पहले बढ़ते हैं।"
            : "Early days: learning under way, defence still building — why some infections grow before symptoms."
          : day < 9
            ? lang === "hi"
              ? "एंटीबॉडी बढ़ रही हैं, रक्षा आकार ले रही है।"
              : "Antibodies climbing, defence taking shape."
            : lang === "hi"
              ? "प्रतिक्रिया चरम के बाद घटती है, पर स्मृति कोशिकाएँ बनी रहती हैं — अगली मुलाक़ात तेज़ होगी।"
              : "After the peak, response falls but memory cells remain — the next encounter will be fast."}
      </p>
    </DemoShell>
  );
}

function PlaqueDemo({ lang, onOpenLesson }: { lang: Lang; onOpenLesson: (id: string) => void }) {
  const [narrow, setNarrow] = useState(30);
  const lumen = Math.max(8, 60 * (1 - narrow / 100));
  return (
    <DemoShell
      lang={lang}
      title={b("When an artery narrows", "जब धमनी सँकरती है")}
      intro={b(
        "Plaque builds inside artery walls over years. Flow falls as the opening shrinks — sharply once narrowing is severe. This circle is a teaching picture, never a scan of you.",
        "प्लाक वर्षों में धमनी दीवारों के भीतर बनता है। छिद्र सिकुड़ने पर प्रवाह घटता है — सँकराव गंभीर होने पर तेज़ी से। यह वृत्त शिक्षण तस्वीर है, कभी आपका स्कैन नहीं।",
      )}
      lessonId="heart-circulation"
      onOpenLesson={onOpenLesson}
    >
      <Slider lang={lang} id="la3-plaque" labelText={b("Narrowing (illustrative)", "सँकराव (चित्रात्मक)")} min={0} max={90} step={5} value={narrow} onChange={setNarrow} unit="%" />
      <div className="la3-visual" aria-hidden="true">
        <svg viewBox="0 0 180 140" className="la3-artery-svg">
          <circle cx="90" cy="70" r="62" className="la3-plaque-wall" />
          <circle cx="90" cy="70" r={lumen} className="la3-lumen" />
          <text x="90" y="74" textAnchor="middle" className="la3-svg-text">
            {lang === "hi" ? "खुला मार्ग" : "Open channel"}
          </text>
        </svg>
      </div>
      <p className="la3-result" aria-live="polite">
        {narrow < 30
          ? lang === "hi"
            ? "हल्का सँकराव अक्सर लक्षणरहित रहता है — इसलिए दबाव, शर्करा और कोलेस्ट्रॉल की रोकथाम मायने रखती है।"
            : "Mild narrowing often stays symptom-free — why pressure, sugar and cholesterol prevention matter."
          : narrow < 65
            ? lang === "hi"
              ? "मध्यम सँकराव मेहनत पर लक्षण दे सकता है जब माँग बढ़ती है।"
              : "Moderate narrowing can produce symptoms on exertion when demand rises."
            : lang === "hi"
              ? "गंभीर सँकराव थक्के का जोखिम उठाता है — छाती दर्द के साथ पसीना आपातकालीन कॉल है।"
              : "Severe narrowing raises clot risk — chest pain with sweating is an emergency call."}
      </p>
      <Chip tone={narrow >= 65 ? "red" : narrow >= 30 ? "amber" : "green"}>
        {lang === "hi" ? "शैक्षिक चित्रण" : "Educational illustration"}
      </Chip>
    </DemoShell>
  );
}
