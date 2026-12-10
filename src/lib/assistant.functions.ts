import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  answerFromLibrary,
  buildModelContext,
  detectEmergency,
  retrieveKnowledge,
  unacceptableModelAnswer,
  type AssistantAnswer,
  type PersonalContext,
} from "./knowledge";
import { buildConsultation } from "./consultation";
import { resolveSaathContacts } from "./saathContacts";
import { replyLanguageFor } from "./understanding";
import { combineTriage, splitModelTriage } from "./triage";
import { localeByCode, isLocaleCode } from "@/i18n/locales";

const deviceSnapshot = z.object({
  name: z.string().max(120).optional(),
  age: z.number().int().min(0).max(130).nullable().optional(),
  bloodType: z.string().max(8).optional(),
  conditions: z.array(z.string().max(120)).max(30).optional(),
  allergies: z.array(z.string().max(120)).max(30).optional(),
  medications: z.array(z.string().max(120)).max(30).optional(),
  contacts: z
    .array(
      z.object({
        name: z.string().max(120),
        relationship: z.string().max(80),
        sms: z.boolean(),
        call: z.boolean(),
        email: z.boolean(),
        confirmed: z.boolean(),
      }),
    )
    .max(50)
    .optional(),
  incidents: z
    .array(
      z.object({
        reason: z.string().max(200),
        status: z.string().max(40),
        startedAt: z.string().max(40),
      }),
    )
    .max(10)
    .optional(),
});

const askInput = z.object({
  question: z.string().trim().min(1).max(2000),
  locale: z.string().refine(isLocaleCode, "Unsupported locale"),
  /** Per-chat language override; must be a shipped locale. */
  answerLocale: z.string().refine(isLocaleCode, "Unsupported locale").optional(),
  /** Follow the person's own language (Hindi/Hinglish) instead of a fixed choice. */
  autoLanguage: z.boolean().default(false),
  useLibrary: z.boolean().default(true),
  imageName: z.string().max(200).optional(),
  /** Inline data URL, capped at ~2.5 MB. Sent only to the configured model. */
  imageDataUrl: z.string().startsWith("data:image/").max(3_000_000).optional(),
  /** The visible conversation, including the assistant's own answers. */
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(4000) }))
    .max(12)
    .default([]),
  /** Follow-up question ids already asked, so none is repeated. */
  asked: z.array(z.string().max(40)).max(20).default([]),
  device: deviceSnapshot.optional(),
});

export interface AssistantReply {
  answer: AssistantAnswer;
  /** Whether a model provider is configured. Never inferred from the answer text. */
  modelConfigured: boolean;
  providerName: string | null;
}

const timeFormatters = new Map<string, Intl.DateTimeFormat>();
function formatter(tag: string) {
  let f = timeFormatters.get(tag);
  if (!f) {
    f = new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short" });
    timeFormatters.set(tag, f);
  }
  return f;
}

async function loadContext(
  userId: string | null,
  snapshot: z.infer<typeof deviceSnapshot> | undefined,
  tag: string,
): Promise<PersonalContext> {
  const formatTime = (t: number) => formatter(tag).format(new Date(t));
  const base: PersonalContext = {
    signedIn: Boolean(userId),
    name: snapshot?.name,
    age: snapshot?.age ?? null,
    bloodType: snapshot?.bloodType,
    conditions: snapshot?.conditions,
    allergies: snapshot?.allergies,
    medications: snapshot?.medications,
    contacts: snapshot?.contacts ?? [],
    incidents: (snapshot?.incidents ?? []).map((i) => ({ ...i, startedAt: i.startedAt })),
  };
  if (!userId) return base;
  try {
    const { optionalSupabaseUser } = await import("./serverAuth.server");
    const session = await optionalSupabaseUser();
    if (!session) return base;
    const [profile, contacts, incidents] = await Promise.all([
      session.supabase
        .from("profiles")
        .select("full_name, age, blood_type, conditions, allergies, medications")
        .eq("id", session.userId)
        .maybeSingle(),
      session.supabase
        .from("contacts")
        .select("name, relationship, sms, call, phone, email, email_alerts, confirmed_at")
        .eq("user_id", session.userId)
        .order("position"),
      session.supabase
        .from("alert_events")
        // Alert events are the app's own record of alarms; `mode` is always
        // 'test' in this build, so nothing is described as delivered.
        .select("reason_label, is_demo, mode, started_at")
        .eq("user_id", session.userId)
        .order("started_at", { ascending: false })
        .limit(5),
    ]);
    if (profile.data) {
      base.name = profile.data.full_name || base.name;
      base.age = profile.data.age ?? base.age;
      base.bloodType = profile.data.blood_type || base.bloodType;
      base.conditions = profile.data.conditions;
      base.allergies = profile.data.allergies;
      base.medications = profile.data.medications;
    }
    if (contacts.data?.length) {
      base.contacts = contacts.data.map((c) => ({
        name: c.name,
        relationship: c.relationship,
        sms: c.sms,
        call: c.call,
        email: Boolean(c.email && c.email_alerts),
        confirmed: Boolean(c.confirmed_at),
      }));
    }
    if (incidents.data?.length) {
      base.incidents = incidents.data.map((i) => ({
        reason: i.reason_label,
        status: i.is_demo ? "demo (nothing sent)" : "recorded (test mode, nothing sent)",
        startedAt: formatter(tag).format(new Date(i.started_at)),
      }));
    }
    return base;
  } catch {
    return base;
  }
}

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => askInput.parse(data))
  .handler(async ({ data }): Promise<AssistantReply> => {
    const { checkRateLimit, rateKey } = await import("./rateLimit.server");
    const request = getRequest();
    const ip = request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const { optionalSupabaseUser } = await import("./serverAuth.server");
    const session = await optionalSupabaseUser();

    const locale = localeByCode(data.answerLocale ?? data.locale);
    const tag = locale.tag;
    const replyLanguage = replyLanguageFor({
      text: data.question,
      auto: data.autoLanguage,
      fallback: locale.code === "hi" ? "hi" : "en",
    });

    // Understand the whole conversation before any network work, so an
    // emergency is never hidden by a rate limit, a provider failure or a
    // missing configuration. This also means "he is also sweating" keeps the
    // chest pressure reported two turns earlier.
    const consultation = buildConsultation(data.history, data.question, {
      asked: data.asked,
      replyLanguage,
    });
    const triage = consultation.triage;

    if (!checkRateLimit(rateKey("assistant", session?.userId ?? null, ip), 20, 60_000)) {
      // Even rate-limited, the real numbers stay available: they are read from
      // Saath locally and never depend on the model.
      const saath = resolveSaathContacts({
        text: consultation.searchText,
        triageLevel: triage.level,
      });
      return {
        modelConfigured: false,
        providerName: null,
        answer: {
          status: "unavailable",
          provider: "library",
          escalate: triage.level >= 2,
          text:
            (triage.level >= 3
              ? "Call your local emergency number now. Do not wait for this assistant.\n\n"
              : "") +
            "Too many questions in a short time. Wait a minute and try again. If this is an emergency, call your local emergency number now.",
          sources: [],
          groundedIn: [],
          languageFallback: false,
          textLanguage: "en",
          followUp: null,
          contacts: saath.contacts,
          contactIntent: saath.intent.id,
          contactQuestion: saath.clarification,
          limitation:
            triage.level >= 2
              ? "The urgency level came from Lifeline's rule-based safety check, not a diagnosis."
              : undefined,
          triage,
        },
      };
    }

    const context = await loadContext(session?.userId ?? null, data.device, tag);
    const formatTime = (t: number) => formatter(tag).format(new Date(t));
    const emergency = detectEmergency(consultation.searchText);
    const retrieved = retrieveKnowledge(consultation.searchText, triage);

    const { aiProviderConfig, callChatModel } = await import("./aiProvider.server");
    const config = aiProviderConfig();
    const library = answerFromLibrary(data.question, context, {
      formatTime,
      // The stored library text is English. Passing the language actually
      // requested keeps `languageFallback` honest when the person wrote Hindi.
      language: replyLanguage,
      languageName: replyLanguage === "hi" ? "Hindi" : locale.englishName,
      triage,
      consultation,
    });

    if (!config) {
      return {
        answer: {
          ...library,
          limitation: [
            library.limitation,
            "No language model is configured on this deployment. This answer comes from Lifeline’s curated first-aid library and your own records, not from generative AI.",
          ]
            .filter(Boolean)
            .join(" "),
        },
        modelConfigured: false,
        providerName: null,
      };
    }

    // The visible conversation, including what the assistant already said, so
    // "he" and "it" resolve and a question is never asked twice.
    const conversation = data.history
      .map((entry) => `${entry.role === "user" ? "Person" : "Lifeline"}: ${entry.text}`)
      .join("\n");
    const modelContext = buildModelContext(
      conversation,
      // Personal records are included only when the owner explicitly enabled
      // that transmission; otherwise the model sees no health data at all.
      config.allowPersonalContext
        ? context
        : { signedIn: false, age: null, contacts: [], incidents: [] },
      retrieved,
      {
        today: formatter("en-CA").format(new Date()),
        languageName: replyLanguage === "hi" ? "Hindi" : locale.englishName,
        triage,
        consultation,
        detectedLanguage: consultation.language,
        contacts: library.contacts,
      },
    );
    if (data.imageDataUrl && !config.allowImages) {
      return {
        answer: {
          ...library,
          limitation: [
            library.limitation,
            "The attached image was not sent to the language model because image transmission is disabled on this deployment.",
          ]
            .filter(Boolean)
            .join(" "),
        },
        modelConfigured: true,
        providerName: config.name,
      };
    }
    const result = await callChatModel(
      [
        { role: "system", content: modelContext },
        {
          role: "user",
          content:
            data.imageDataUrl && config.allowImages
              ? [
                  { type: "text" as const, text: data.question },
                  { type: "image_url" as const, image_url: { url: data.imageDataUrl } },
                ]
              : data.question,
        },
      ],
      config,
    );

    const parsed =
      result.ok && result.text ? splitModelTriage(result.text) : { level: null, text: "" };
    const finalTriage = combineTriage(triage, parsed.level);
    const modelText = parsed.text.trim();

    if (!result.ok || !modelText || unacceptableModelAnswer(modelText, finalTriage)) {
      return {
        answer: {
          ...library,
          // Keep a model-raised level even when its wording is rejected.
          escalate: finalTriage.level >= 2,
          triage: finalTriage,
          limitation: [
            library.limitation,
            result.error ??
              "The model answer was rejected by Lifeline's safety filter (diagnosis, dosing, reassurance in a possible emergency, or a claim that a call or message was sent).",
            "Showing Lifeline’s curated library answer instead.",
          ]
            .filter(Boolean)
            .join(" "),
        },
        modelConfigured: true,
        providerName: config.name,
      };
    }

    const escalationLine =
      finalTriage.level >= 3
        ? `CALL YOUR LOCAL EMERGENCY NUMBER NOW. This description contains warning signs that can be life-threatening. Do not wait for this assistant.\n\n`
        : finalTriage.level === 2
          ? `This may need urgent medical attention. Contact emergency services or a clinician now rather than waiting.\n\n`
          : emergency.emergent
            ? `CALL YOUR LOCAL EMERGENCY NUMBER NOW. This sounds like ${emergency.label ?? "a time-critical emergency"}. Do not wait for this assistant.\n\n`
            : "";
    const groundedIn = new Set<AssistantAnswer["groundedIn"][number]>();
    if (config.allowPersonalContext && context.signedIn) {
      if (context.name) groundedIn.add("profile");
      if (context.contacts.length) groundedIn.add("contacts");
      if (context.incidents.length) groundedIn.add("incidents");
    }
    // The model may answer in the wrong script. Report the language the text is
    // actually in, so speech synthesis never picks a voice that cannot read it.
    const textLanguage: "en" | "hi" = /[\u0900-\u097F]/.test(modelText) ? "hi" : "en";
    const askedBack = /\?/.test(modelText);
    return {
      answer: {
        status: "answered",
        provider: "model",
        escalate: finalTriage.level >= 2,
        text: escalationLine + modelText,
        sources: retrieved.sources.length ? retrieved.sources : library.sources,
        groundedIn: [...groundedIn],
        languageFallback: replyLanguage !== "en" && textLanguage === "en",
        textLanguage,
        understanding: {
          summary: consultation.summary,
          confidence: consultation.confidence,
          missing: consultation.missing,
          corrections: consultation.corrections,
        },
        // Only record a follow-up id when the model actually asked a question,
        // so a statement is not treated as an answered question next turn.
        followUp: askedBack ? consultation.followUp : null,
        // The model explains; the records still come from Saath, so the call
        // and copy controls never depend on model text.
        contacts: library.contacts,
        contactIntent: library.contactIntent,
        contactQuestion: library.contactQuestion,
        academyLessons: library.academyLessons,
        triage: finalTriage,
        limitation:
          locale.code !== "en"
            ? "Machine-generated text in the selected language. Not reviewed by a clinician or a human translator. Urgency comes from a rule-based check, not a diagnosis."
            : "Machine-generated text. Not reviewed by a clinician. Urgency comes from a rule-based check, not a diagnosis.",
        guideId: library.guideId,
      },
      modelConfigured: true,
      providerName: config.name,
    };
  });

export const medicalSources = createServerFn({ method: "GET" }).handler(async () => {
  const { knowledgeBaseSummary } = await import("@/data/health-sources");
  return knowledgeBaseSummary();
});

export const assistantStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { aiProviderConfig } = await import("./aiProvider.server");
  const config = aiProviderConfig();
  return { modelConfigured: Boolean(config), providerName: config?.name ?? null };
});
