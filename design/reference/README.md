# UI reference images (not shipped assets)

Reference composites supplied for the Lifeline Academy UI reverse-engineering
specification. They are **design references only** — never used as UI
screenshots, backgrounds or character art in the application (spec §7).

| File | Role |
| --- | --- |
| `Lifeline_Academy_Emergency_Dashboard.png` (1672×941) | **B (canonical)** — layout/components/copy for Academy, Lesson and Emergency. Shows 72% progress ring, Level-Up bar (720/1200 XP), lesson tabs (Overview/Diagram/Key Facts/Real-Life Example/Quiz) and the SOS panel. |
| `Lifeline_Academy__Learn__Prepare__Save_Lives.png` (1672×941) | **A (secondary)** — extra states only: level card, lesson overview list with labelled heart diagram, explorer modes and level-rewards panels. Shows 68% ring and “-100%” artefacts which must not be copied. |

Note: the source filenames in the downloads folder were swapped relative to
their content; the copies here follow the spec's role assignments above
(verified by visual inspection: 72% = B, 68% = A).

Where the images and the spec disagree on safety or data honesty (spec §9),
the spec wins: no fake stats, no “help is on the way” copy, no automatic
calls, `tel:112` only. The composite's Emergency panel is built as the
Academy's own `?view=emergency` screen (SOS `tel:` link first, 108 named for
an ambulance, four rows opening first-aid steps with “Call 112” on top),
while `/emergency` — the real Emergency Mode hub with the press-and-hold SOS
and the automatic-alert workflow — keeps its existing plain, high-contrast
design rather than the composite's gothic panel.
