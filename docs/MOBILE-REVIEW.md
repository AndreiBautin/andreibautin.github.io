# Mobile portfolio review

## Local unpublished project grouping

Projects adds Backend systems / Interactive experiences at the parent level.
Each group, its three project choices, and note steps replace the same bottom
row. Back closes notes to the selected project, then returns to groups, then
Home. Backend captures occupy the model band, while creative models remain
draggable. Local headless Chrome acceptance covers 1280 x 800, 390 x 844,
320 x 568 and 844 x 390: group/project routes, notes return, one visible picker,
no page overflow, real capture loading, fallback and actual WebGL pause/resume.
Retained screenshots and exact source state live in the external showcase
evidence manifest. This does not establish physical phone/Safari or deployed
acceptance; the historical checks below do not certify the new grouping. See
[project groups](PROJECT-GROUPS.md) for release and evidence boundaries.

## Current refinement: focused career and case-study stages

The repeated PDF/Contact action rows are removed from Career milestones and
Experience cases. Stage changes now show only their own factual content and
navigation. Contact retains the approved PDF download, email, copy and profile
links, and Home's native Resume PDF fallback remains. Regression tests protect
the uncluttered stage content and the dedicated Contact destination.

## Latest correction: global top section rail (2026-12-11)

The user reversed Home-only parent navigation. On phone interiors (project
groups, projects, field notes, Resume, Experience, Contact) the existing
`#section-navigation` shows its four links as a compact thin-rule rail beside
the safe-area Back arrow: current section accented, siblings muted, 44px
targets, 10px labels (9px under 360px width). Landscape confines the rail to
the model column so the reading column keeps its top. Home keeps its four
bottom tiles with no header. The bottom stays one contextual row and Back stays
hierarchical (notes, project, groups, Home). Source and unit geometry only
until the browser acceptance run records it.

## Superseded: one contextual row and parent-level Back

User feedback supersedes the stacked main/scene rows below. Phones now expose
one bottom row at a time: Home sections; project choices; Experience cases;
Resume milestones; or the existing Contact actions. Opening project notes
replaces the project row with Overview / Under the hood / Preview. Parent
section links no longer form a second bottom row (they moved to the top rail above).

The top-left Back closes notes to the same selected project first, preserving
reading step, scroll and model state; the next Back returns Home. Sibling tabs
are not recorded as history. Phone Escape follows the same parent semantics;
desktop Escape and composition retain their existing behavior. Note steps and
Contact actions use their existing DOM nodes, mounted at stage root on phones
and restored to their owners for desktop. Disposal removes detached owned links.

DOM regressions exercise stepwise Back, sibling changes, exact note-row restore,
Contact docking/resizing/disposal and Escape. Computed geometry checks require
all child choices to replace the same bottom row and keep reading clear. These
checks do not establish physical-phone appearance or touch acceptance.

## Earlier correction: stable bottom dock and top-left return

The shared navigation now mounts directly in the particle stage on phone
breakpoints, outside the scrolling caption/inspector/HUD ancestors. It keeps
the same four full-width thin-rule section choices at the bottom as Home, with
scene choices directly above. The shared back arrow is fixed independently to
the top-left safe area, so it remains reachable without taking a tab column.
The dock background is transparent. Dynamic viewport height keeps the stage and
both rows on the same basis as browser bars expand or collapse.

Desktop retains its content subheader. A media-query change relocates the same
navigation node without changing selection, reading state or model orientation.
Route regressions exercise project notes and all professional sections, then
phone-to-desktop-and-back resizing and Home return. Geometry tests cover the
top-left control, bottom dock and reading clearance at the existing phone sizes.
These are source/DOM and computed-geometry checks; physical phone, Safari and
rendered visual acceptance remain unchecked in this source-only run.

Reviewed November 29, 2026 with supported native Chrome controls and its
responsive device toolbar. The repository started clean at `02ea037`.

## Initial audit and first framing changes

- The portrait canvas occupies the upper 78svh of the same particle stage.
  Its existing resize handler and pointer projection use the actual canvas
  bounds. Copy, section navigation and the bottom pickers remain HTML.
- Phone margins and bottom controls respect the safe-area environment insets.
  Primary scene choices have a 48px minimum height; section navigation,
  detail steps, actions and professional links have 44px minimum heights.
  The narrowest header wraps its four section links into two rows.
- Experience text keeps its natural height inside a larger scrolling panel.
  Its children cannot flex-shrink over one another. Only that panel scrolls;
  section navigation and the bottom experience choices remain accessible.
- Short landscape viewports put the canvas beside the active copy. Project
  preview images retain their aspect ratio, and detail panels remain in-stage.
- NACRE's summary and engineering copy describe the current Move, Sculpt,
  Knife and Smooth tools rather than the removed fire/frost toolbar.

These are responsive extensions in `dist/styles.css` and `dist/work-ui.css`.
No dependencies, hosting changes, alternate homepage, facts, resume PDF bytes,
project implementations or save data were changed.

## Larger phone models follow-up (superseded composition)

The `mobile-hero-prominence-20261129-1` correction increases the welcome's
projected width by approximately 40 percent at representative portrait sizes.
Phone-specific name and shape limits in `hero.js` fill the available width;
the tablet and desktop framing is unchanged. Portrait section copy starts at
52svh (46svh below 360px), leaving the upper stage to the model. Existing
44/48px touch targets, safe-area margins and bounded copy scrolling remain.
Landscape lowers the model center and caps its scale separately so the tall
jellyfish clears the viewport top and bottom choices.

Native Chrome visual checks for this follow-up covered welcome and Resume at
320 x 568, the tall PELAGIC preview at 375 x 667, welcome/Resume/Experience at
390 x 844, Contact at 430 x 932, and welcome/PELAGIC at 844 x 390. Touch section selection and small
Resume copy scrolling were exercised. A regression test projects conservative
Resume bounds through the actual camera at phone canvas dimensions as well as
tablet/desktop dimensions, and checks the increased phone scales. This is
viewport emulation, not physical Safari acceptance. The external receipt records
the release commit and live checks after the existing Pages workflow.

## Current centered phone composition

`mobile-centered-stage-20261129-1` replaces the upper-band composition on
enhanced phones. The actual particle model sits in a clear central canvas,
with top section navigation, bottom scene choices, and visible 44px inspection
controls around its perimeter. Portrait Reset sits below the model; landscape
Reset moves to the side. This applies to the shared renderer, not just the name.

Details is a native button with `aria-expanded` and labelled controlled regions.
It reveals the existing readable copy and project/resume/contact actions. The
canvas reflows above portrait copy or beside landscape copy, rather than being
covered by text. Only copy scrolls; section and scene navigation remain outside
it. Escape closes Details and returns focus; a hidden desktop control cannot
consume the desktop's Escape navigation. Without the enhancement, the previous
HTML copy and direct links remain available. No modal or focus trap was added.

`styles.css` owns these cross-panel layout adaptations; `work-ui.css` retains
its module-only selector boundary. A ResizeObserver in `hero.js` updates camera
framing when the disclosure changes the canvas dimensions. Phone model origins
are centered, while desktop framing and interaction presentation stay unchanged.

Observed with native Chrome viewport controls: 320 x 568 welcome and knowledge
model, professional Details, touch navigation; 390 x 844 PELAGIC, Resume and
Contact, Details opening/closing, visible touch zoom and Reset; 844 x 390
professional stage and separate copy; 568 x 320 PELAGIC with Details both closed
and open. The final portrait PELAGIC and small landscape layout were rechecked
after the control placement corrections. The desktop companion occluded some
left-edge regions; it was preserved. Physical Safari, real safe-area insets,
multitouch and device performance remain unchecked. Existing keyboard,
reduced-motion, fallback and module-boundary checks remain in the full gate.

Regression tests exercise disclosure state, Escape handling across phone and
desktop visibility, centered phone camera bounds at actual stage dimensions,
and the existing rotation/zoom controls. Release evidence belongs in the
external receipt after Pages and exact-live smoke verification.

## Observed browser checks

| Viewport | Checks |
| --- | --- |
| 320 x 568 | Welcome copy and four choices; narrow experience navigation and bounded text panel. |
| 375 x 667 | Experience problem/contribution switching, scrolling through the complete detail and action links, replication, all three project choices and preview images. |
| 390 x 844 | Portrait section navigation, professional work, payments, welcome choices and model/copy separation. |
| 430 x 932 | Contact email/link wrapping, Resume, and touch selection of the September 2024 milestone. |
| 844 x 390 | Short landscape experience layout; copy and the model use separate columns. |

No horizontal content overflow was apparent in the inspected portfolio views.
This is a visual observation, not a DOM geometry assertion. Longer details need
vertical scrolling inside their bounded panel, especially on the smallest phone.

Public TERRA, NACRE and PELAGIC entry points were inspected at 375 x 667.
TERRA loaded a generated planet and its controls. NACRE rendered the existing
saved clay and tool/material controls; that saved sculpture sits partly beyond
the narrow camera view. PELAGIC rendered its three animals and controls. These
were entry checks, not full mobile playthroughs. Existing app tabs were reused
and no sculpture, character or world edits were made for this audit.

## Validation and limits

Run `npm run stamp` and the full `npm run verify` gate before committing, then
use the existing Pages workflow and `scripts/smoke.cjs` to establish what is live.
The exact commit, gate result, Pages run and final live readback belong in the
external receipt `mobile-portfolio-review-20261129-1` after publication.

Chrome viewport emulation does not certify Safari, a physical iPhone GPU,
frame rate, pinch gestures, browser toolbar changes, notches or the native PDF
viewer. Safe-area CSS was reviewed; physical inset behavior was not observed.
Existing automated reduced-motion, fallback and keyboard checks remain in the
gate; no new physical screen-reader or reduced-motion browser run is claimed.
The desktop companion sometimes overlapped part of a screenshot and is not
part of the webpage. Linked applications retain their own mobile framing and
performance limitations; this correction does not change those repositories.

Claude and Grok's existing native CLI sessions were preserved. Their current
launcher has no supported in-place task handoff available here; it would require
restarting them, which this request excludes. No substitute provider sessions
or log interfaces were launched.


## Natural direct manipulation follow-up

`portfolio-natural-drag-20261129-1` removes the perimeter turn/zoom/reset cluster.
The centered stage, top navigation, safe areas, bottom choices and separate
Details disclosure retain their existing framing. Normal pointer/finger drag
rotates every model; two canvas touches zoom proportionally. The canvas alone
owns these gestures, while text and controls retain their normal input.
Canvas focus exposes screen-reader instructions; arrows rotate, plus/minus zoom,
and Home resets, without restoring visible direction buttons.

Supported native Chrome checks on November 29 covered actual desktop PELAGIC
rotation by normal left drag, PELAGIC drag at 390 x 844 and 320 x 568, Details
opening/closing and independent copy scrolling at 320 x 568, and Resume dragging
at 844 x 390. Screenshots showed changed model orientation while section and
picker state stayed unchanged, with no directional cluster. The desktop
companion overlapped part of the screenshots and was left in place.

These are native-pointer checks in Chrome responsive viewports, not proof of a
physical touch device or Safari behavior. The available control API cannot
produce two simultaneous physical contacts. Pinch ratios, bounds, third-pointer
rejection, cancellation, one-finger resumption, missed releases, reduced-motion
inspection and focused keyboard/wheel behavior have synthetic regression tests.
Physical iPhone multitouch, Safari gesture arbitration, screen-reader operation,
notch insets and GPU frame rate remain unchecked.

A later desktop keyboard check observed arrow rotation, Home reset and a focus
outline. Native screenshots intermittently omitted the HTML copy after ordinary
reloads as well as focus changes; tabbing back to navigation restored a capture
with the same copy and selection. This is an unresolved capture/presentation
limitation in this Chrome environment, not proof of a fully checked focus paint
path. Experimental layering/focus changes were not retained without evidence
that they solved it. No browser extensions or desktop settings were changed.

## Details flow follow-up

Historical intermediate design, superseded by the contextual-flow removal below.

`portfolio-details-flow-20261129-1` addresses the observed two-layer phone flow:
Details exposed a summary with How it works, followed by both Back to project
and Close details. Project Details now opens the existing inspector directly.
One fixed 140 x 44 control becomes Back to model, with a chevron and expanded
state. Resume, Experience and Contact share this same reading/return behavior.

Heading focus uses preventScroll, and returning restores focus to Details.
Per-panel scroll positions and selected reading steps survive collapsing;
queued opening focus is cancelled by close, scene changes or desktop resizing.
Escape closes reading once without a second Escape navigating to another scene
or targeting a hidden desktop opener. Dialogs keep their own Escape handling.
No renderer events or inspection resets are sent by reading toggles.

The canvas reflows smoothly; only reading children animate, keeping fixed phone
navigation stable. Reduced motion removes both transitions and the reveal.
Desktop composition and its How it works / Back to project behavior remain.

Native Chrome checks on November 29 covered project opening and return at
390 x 844, 320 x 568 and 568 x 320; selected Under the hood copy and its scrolled
position survived reopening. A dragged model retained its orientation after a
Details round trip. Two Escape presses at 320 x 568 stayed on the project.
Resume and Experience reading were inspected at 390 x 844, and desktop project
notes opened and returned with their existing layout. Automated tests exercise
the shipped disclosure and global keyboard handlers, including stale focus,
dialog priority, professional scroll state and desktop Escape behavior.

These observations use Chrome responsive viewports and native pointer/keyboard
input. Physical Safari, multitouch, safe-area insets, screen-reader output and
GPU frame rate remain unchecked. Existing native CLI sessions and unrelated
applications were preserved; no linked demo source changed.

## Remove the top Details toggle

`portfolio-remove-top-details-20261129-1` removes the toggle, its hidden-caption
state and its dedicated keyboard/focus machinery. Live inspection confirmed that
simply deleting its markup would have left all phone copy and actions hidden.
The active caption now lives in a compact bounded reading area below the clear
model stage; landscape puts them side by side. The page itself does not scroll.
Project Open / How it works actions lead that area. Notes retain their existing
Overview / Under the hood / Preview choices and source link, with a sticky
Back to project action inside the reading panel. Resume milestones, experience
steps, the PDF and contact actions remain in their existing contextual flow.

Project note step and scroll are retained when closing and reopening. Heading
and return focus use preventScroll, and reading never emits a renderer scene
event. A different project starts its own Overview. The shipped-script navigation
regressions cover this state, Escape, cancelled/modified events, focus, native
link fallbacks, professional routes and independent navigation. Obsolete tests
for the removed disclosure are replaced by contextual navigation regressions.

Native Chrome review covered 390 x 844 project framing/direct drag and notes;
320 x 568 project actions, lower launch/source links and sticky return, plus
Resume and Contact scrolling to their PDF/profile actions; 568 x 320 Experience
copy and step controls beside the model; and unchanged desktop project notes.
No top toggle or replacement appeared in these views. Long copy still needs
internal scrolling, especially on the smallest phone. Physical Safari, real
multitouch, screen-reader output, notch behavior and GPU frame rate remain
unchecked. Native CLI sessions, Matrix layout and VideoPlayer were untouched.

## Resume milestone transition follow-up

`portfolio-resume-transitions-20261129-1` inspected all three live milestones.
At 390 x 844, June 2019 and September 2024 overflowed the outer career work view,
with PDF/contact actions below the fold; the short degree caption fit. The
switcher itself did not own a separate scrollbar. Its career callback rebuilt
the text on every selection, causing the abrupt replacement.

Career text now uses persistent, overlapping grid layers with a restrained
320ms crossfade and 3px settling motion. The same selection immediately updates
ARIA and the model's existing milestone emphasis. No delayed content writes or
animation queue can restore an earlier stage. The tallest caption reserves space,
keeping headings and actions steady; reduced motion switches immediately.

Phone Resume reclaims the repeated eyebrow and slightly enlarges the reading
area. Its HUD owns any necessary scrolling, with natural-height inner content.
At 390 x 844, the full senior caption and actions fit without scrolling. At
320 x 568 and 568 x 320, content retains one thin outer scrollbar rather than
being clipped or squeezed over the model. Native scrolling reached the final
senior-role sentence and PDF/contact actions. The model, top section navigation
and bottom milestone choices stay separate from the reading region.

Native Chrome review covered all stages at typical portrait size, rapid taps
ending on the correct senior caption/node, small-phone full-content scrolling,
landscape switching with Home, and desktop Home/End switching. A capture during
landscape switching showed outgoing and incoming text fading in the same space.
Desktop layout and direct model input were retained without renderer changes.
The previously documented intermittent Chrome keyboard capture omission remains
a limitation; physical Safari/multitouch, screen-reader output, physical insets
and frame rate were not certified. Native CLI sessions, Matrix layout and
VideoPlayer jobs were preserved.

## Stable bottom section navigation and Experience reading

`portfolio-mobile-stable-nav-20261201-1` addresses two phone complaints: the
four section choices started in Home's bottom row and then jumped to a fixed
top row inside Resume, Experience, Projects and Contact, and Experience needed
awkward scrolling.

Diagnosis from the shipped CSS: enhanced phones pinned `#section-navigation`
with `position:fixed;top:var(--phone-top)` once a section opened, while Home
showed `#welcome-sections` at `bottom:var(--phone-bottom)`. Experience reused
the generic reading area (`min(68svh, 100svh - 224px)` to 80px from the bottom),
about 190px on a 390 x 844 phone, for roughly 400px of eyebrow, title, lede,
Problem / My contribution / Outcome steps (with the reserved tallest step) and
actions.

Phone changes, all inside the existing enhanced-phone media blocks of
`dist/styles.css` (desktop rules are unchanged):

- One 48px section row owns the bottom safe-area position in every state. Home
  keeps its four welcome choices there; interiors place the existing shared
  section navigation (back arrow plus Resume / Experience / Projects /
  Contact) in the same row, with the same uppercase mono thin-rule look and the
  current section marked in the accent colour. There is no top navigation row
  and no duplicate. The back arrow occupies the row's leading 44px, so interior
  labels sit slightly right of Home's; the row's height and position match.
- Interior scene choices (projects, experience tabs, resume milestones) sit
  directly above that row. Reading areas end above them.
- Without a top row, the model stage starts at the top safe area. Resume,
  Projects and Contact keep exactly their previous reading height and gain 8px
  of model height.
- Experience gets a 400px reading budget beside a smaller model that still
  takes about a third of the screen. It also gets slightly tighter margins and
  1.55 line height at the same 14px text. On typical 390-430px phones the
  longest case study is estimated to fit without scrolling. Smaller phones
  keep the model floor, and the single outer work view scrolls. No text is
  hidden, clipped or shrunk, and no scrollbar is masked.
- Landscape phones keep the model beside the copy, with the same bottom section
  row and the scene row above it.

Computed from the shipped variables (no safe-area insets), model height and
reading height in px:

| Viewport | Home | Projects | Resume | Experience (before → after reading) |
| --- | --- | --- | --- | --- |
| 320 x 568 | 312 / 144 | 264 / 144 | 224 / 184 | 177 / 144 → 231 |
| 375 x 667 | 411 / 144 | 363 / 144 | 320 / 187 | 211 / 144 → 296 |
| 390 x 844 | 542 / 190 | 494 / 190 | 426 / 258 | 284 / 190 → 400 |
| 430 x 932 | 602 / 218 | 554 / 218 | 479 / 293 | 372 / 218 → 400 |

`scripts/mobile-layout.test.cjs` evaluates these custom properties at five
phone sizes, with and without notch insets. It checks:

- the shared bottom row and the scene row above it;
- that reading never overlaps the scene choices;
- the Experience budget and model floor;
- unchanged reading space for the other sections;
- the landscape row;
- that desktop rules do not use the new phone variables.

Limits: supported native browser access was unavailable: the desktop control
tool reported GetCursorPos access denied. No substitute GUI harness was used.
Whether the longest Experience case study fits in 400px is a text-metric
estimate (about 49 characters per 14px line at 358px), not a measured render.
The back arrow's horizontal offset relative to Home's labels has also not been
viewed. Physical Safari, real insets, multitouch, screen-reader order (the
section navigation stays first in the DOM, before the copy) and frame rate
remain unchecked.
