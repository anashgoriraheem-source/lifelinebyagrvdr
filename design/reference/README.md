# UI reference images (not shipped assets)

Reference composites supplied for the Lifeline Academy UI reverse-engineering
specification. They are **design references only** — never used as UI
screenshots, backgrounds or character art in the application (spec §7).

| File | Role |
| --- | --- |
| `Lifeline_Academy_Emergency_Dashboard.png` (1672×941) | **B (canonical)** — layout/components/copy for Academy, Lesson and Emergency. 72% progress ring, Level-Up bar (720/1200 XP), lesson tabs (Overview/Diagram/Key Facts/Real-Life Example/Quiz), SOS panel reading “Tap to alert emergency services” (copy overridden by spec §9). |
| `Lifeline_Academy__Learn__Prepare__Save_Lives.png` (1672×941) | **A (secondary)** — extra states only: level card, lesson overview list with labelled heart diagram, explorer modes and level-rewards panels. 68% ring and “-100%” artefacts must not be copied. |

Note: the source filenames in the downloads folder were swapped relative to
their content; the copies here follow the spec's role assignments (verified
by visual inspection: 72% = B canonical, 68% = A secondary).

Where the images and the spec disagree on safety or data honesty (spec §9),
the spec wins: no fake stats, no “help is on the way” copy, no automatic
calls, `tel:112` only (108 shown for ambulance), and the real Emergency
Mode hub at `/emergency` keeps its existing plain, high-contrast design.
The Academy Emergency view (`?view=emergency`) implements the §5 panel with
those overrides built in.
