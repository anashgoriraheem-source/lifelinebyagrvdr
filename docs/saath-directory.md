# Saath — the verified emergency directory

Saath is Lifeline's help directory. It is **not** an automatic dialler: every
call button is a `tel:` link that opens the phone's own dialler, and the page
says that Lifeline cannot confirm whether the call connected.

## Where the data comes from

`src/data/emergencyDirectory.ts` is the single source. Each entry has:

| field | meaning |
| --- | --- |
| `number` / `dial` | the number as published, and the digits used in `tel:` |
| `name`, `description` | English and Hindi (`LocalisedText`) |
| `category` | medical, accident, rescue, women-child, mental-health, disaster, utility, cyber |
| `coverage`, `hours` | where and when it works, as published |
| `source` | the official page the number was read on, with URL |
| `lastVerified` | ISO date that page was checked, or `null` |
| `verification` | `official` (read on the linked page) or `owner-supplied` |
| `emergency` | whether it is an emergency line |
| `states` | present when the entry is state-scoped (e.g. Haryana) |
| `searchTerms` | English, Hindi and Hinglish words a person might use |
| `note` | caveats shown under the entry |

`DIRECTORY_VERSION` and `DIRECTORY_LAST_REVIEWED` are bumped whenever an entry
is added, removed or re-checked. The page shows both.

### State scope

National entries have no `states` and appear in every view. Entries such as
`1091` (Haryana women's line), `1073` (Haryana road-accident line) and `1077`
(district disaster control room) carry `states: ["Haryana"]` or a "state
dependent" note. The **Haryana** filter on the page shows national entries plus
the Haryana-scoped ones; the **All India** view hides state-scoped entries.

1091 is a clear example of why scope is stored: `india.gov.in` lists it as an
anti-obscene-calls cell, while Haryana district pages list it as a women's
helpline. The entry says this instead of pretending one meaning is national.

### What is deliberately absent

No hospital, blood bank, private ambulance operator or district number is
published unless an official page confirms it. `LOCAL_RESOURCE_GAPS` explains
each omission on the page. An unverified emergency number is worse than no
number, because it may be dialled when seconds matter.

## Search and ranking

`src/lib/emergencyDirectory.ts`:

- `rankDirectory(entries, { query, category, state })` — pure filter + ranking.
  Without a query: emergency entries first, then `112`, then alphabetical.
  With a query: curated `searchTerms` count most, whole-token name and text
  matches next, and an emergency word (`not breathing`, `खतरा`, `सांस`, …)
  boosts emergency entries, with `112` first among them.
- `recommendedHelplines(triage, question)` — the only mapping from an assistant
  answer to a phone number. It is deterministic over the triage categories and
  the question; the language model never supplies a number.
- `dialHref`, `parseStoredIds`, `toggleId`, `addRecentId` — helpers for the
  `tel:` link and the favourites/recents lists stored in `localStorage`
  (`lifeline:saath:favourites:v1`, `lifeline:saath:recents:v1`). Stored ids are
  validated against the directory and capped (12 favourites, 6 recents).

`src/lib/emergencyDirectory.test.ts` pins the seeded numbers, the 108/102
distinction, the Haryana scope, the absence of hospital/private-ambulance
entries, the search behaviour and the triage mapping.

## The page

`src/routes/saath.tsx` keeps the existing `.ll-learn` shell, the assistant
panel, and the search box. It adds:

- verified/unverified badges, the category chips with counts and the All India /
  Haryana switch;
- favourites and recently-opened rows;
- a details disclosure per card with the official source link and check date;
- the `LOCAL_RESOURCE_GAPS` explanation;
- the earlier uploaded registry (`src/data/saathLegacyRegistry.ts`) in a
  collapsed section labelled **unverified**, so records are not destroyed.

The legacy registry is not searchable and is not used for suggestions. At least
one of its numbers (a poison line) did not match AIIMS; it must not be trusted.

## Seeded numbers (all checked 2026-12-06)

112 (ERSS), 108 (emergency ambulance), 102 (patient transport), 100 (police),
101 (fire), 1033 (NHAI highway), 1070 (relief commissioner), 1077 (district
disaster control room), 1073 (Haryana road accident), 1091 (Haryana women),
181 (women), 1098 (child), 14416 and 1800-891-4416 (Tele-MANAS), 1800-116-117
and 011-26589391 (AIIMS poison information), 1906 (LPG), 1930 (cyber fraud),
104 (state health information, state-dependent) and 139 (railway, kept
`owner-supplied` / unverified).

## Not verified

- That every number answers today. The pages were checked on the date above,
  not called from this workspace.
- Any state's district-level hospital, blood bank or ambulance operator.
- The legacy registry's correctness.
- Caller experience: language menu, wait time and whether a state routes 112 to
  its own control room.
