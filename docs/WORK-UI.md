# Work HUD

`dist/work-ui.js` and `dist/work-ui.css` add a compact professional-work HUD
inside the existing full-screen particle stage. It is not a page section and
never scrolls the page: the copy occupies the left third on desktop, tabs take
the project picker's slot at the bottom, and the centre/right of the scene
stays clear for the particles. The renderer, scene selection and header belong
to the main page (`dist/script.js`, `dist/hero.js`); this module draws no canvas.

## Integration (owned by main)

- Markup: an empty `div#work-panel` with `hidden` inside `section.particle-stage`.
- Link `./work-ui.css` and import `./work-ui.js`, then call
  `mountWorkUI(document)`; it returns `{ dispose() }`. Until then the files
  reference each other only in comments so the unreferenced-files check passes.
- Add `work-ui.js` to `SHIPPED_JS` in `scripts/checks/shared.cjs` and its text
  to the font-subset scan if it should be gated like the other scripts. Every
  character used is already in `UNICODES` (ASCII, `·`, `←`).
- Mounting adds `body.work-ui-ready`; main can then route Experience, Resume
  and Contact clicks to modes instead of the dialog. Disposal removes it.
  Without the module everything still works through the existing dialog.
- `#work-navigation` hosts the page's shared section subheader above the copy.
  The module's standalone back button hides only while that shared node is present.

## Event contract

`window` CustomEvent `portfolio:mode`, `detail: { mode }`, where mode is
`knowledge`, `replication`, `payments`, `career`, `contact` or `null`
(no professional panel). `destination:home` on a null request asks the page to
restore Home and focus its Resume choice; other null requests return to projects.
These events are authoritative. On each valid event the module
synchronously sets `#work-panel.hidden`, `data-work-mode`, `body.work-view`,
each view's `hidden` and each tab's `aria-selected`/`tabindex`. Invalid
details are ignored; re-dispatching the current mode is a no-op.

Only knowledge, replication and payments appear in this tab row. Resume
(`career`) and Contact are separate header sections with named regions and no
professional tab row. See [Sections](SECTIONS.md) for the ordered navigation,
persistent welcome and visitor-selected sections.

Experience uses the shared `.scene-picker` grid from `dist/styles.css`: three
equal columns, a title and subtitle, and the same spacing, active border and
responsive sizing as Projects. `work-ui.css` hides only the personal picker
while professional views are open. Back to projects and Escape restore the last
selected demo, or TERRA if none was selected, before focusing its picker.

Controls (tabs, Home, Escape inside the panel, the in-panel
Contact buttons) only *request* navigation by dispatching the same event; the
module shows what the event says, so a main listener that redirects wins.

Focus moves only for navigation: a tab keeps focus on itself; an in-panel link
or an external event raised while focus is on a control (a header button)
focuses the new view's title; returning to projects from inside the panel
focuses `#projects`. Initial load, a restored mode while focus rests on the body,
and repeated dispatches do not move focus.

## Contents

Knowledge assistant, replication and payments each have an eyebrow, a title,
one short paragraph, an abstract `aria-hidden` line diagram (no text, numbers
or fake dashboards) and a Problem / My contribution / Outcome switcher.
Career has three selectable milestones (May 2019 CSU degree, June 2019
Brainspire/3Cloud, September 2024 senior role). Career and the Experience cases
do not repeat PDF or Contact actions beneath every stage. Contact is the
dedicated destination for the selectable address, mailto, LinkedIn, GitHub,
the PDF and a copy button. All copy is taken from `dist/index.html` and
`dist/Andrei_Bautin_Resume.pdf`; the only figures are "more than 11 hours of
manual work each day" and "5+ engineers".

Resume uses a separate bottom `.scene-picker` milestone row. Selection emits
`portfolio:career-step` with its zero-based index. `work-shapes.js` supplies
explicit per-particle node ownership, including each node's rings and trails;
journey connections have no node owner. `hero.js` enlarges and brightens the
selected node while keeping its neighbours visible. This emphasis is independent
of the motion uniform, so reduced motion retains selection without an animation
loop. Rotation and zoom preserve the selected milestone.

Every tab row is `role=tablist` with roving tabindex and automatic activation:
ArrowLeft/ArrowRight wrap, Home/End jump.

Experience details crossfade in place over 300ms. The three text layers share a
grid cell that reserves the tallest step's space, keeping the tabs and surrounding
copy still. Only the selected text is exposed to assistive technology; reduced
motion switches immediately.
The outer work view owns scrolling on constrained screens; the switcher and
detail never create a second scrollbar when changing steps.

Resume milestones also keep three factual text layers in one grid cell rather
than rebuilding the paragraph. A 320ms opacity transition with 3px settling
motion accompanies the existing synchronous `portfolio:career-step` emphasis.
Selection and ARIA state update immediately; CSS interpolates interrupted
transitions to the latest choice, with no timer or queued content replacement.
Only the selected layer is exposed to assistive technology. Reduced motion
removes the fade and settling motion. Roving focus stays on the milestone row.

The grid reserves the longest caption so the heading and actions do not jump
between milestones. Phone Resume gets slightly more reading room and omits its
redundant Resume eyebrow. Its HUD is the sole scroll owner; the inner work view
uses natural height and visible overflow. At the reviewed 390 x 844 viewport,
all three captions and the PDF/contact actions fit without a scrollbar. Small
phones and short landscape views retain one thin outer reading scrollbar;
no facts are truncated, and the bottom milestone row stays outside that region.

Copy email reports success only after `navigator.clipboard.writeText`
resolves. On rejection or a missing API it selects the address and says how
to copy it; without selection support it names the address. A late answer
from an earlier click, or one after `dispose()`, is ignored.

`dispose()` removes its listeners, timers and DOM, restores the panel's
`hidden`, removes both body classes and returns focus to `#projects` if it was
inside the panel.

## Tests and limits

`scripts/work-ui.test.cjs` loads the module through `vm.SourceTextModule`
against a small fake DOM: mount/dispose, synchronous event state, focus
policy, roving keys, Escape/back, the main-page veto, factual content,
clipboard success/denied/missing/stale/disposed, and CSS scope.

The November 29 Resume follow-up reviewed native Chrome switching at 390 x 844,
320 x 568, 568 x 320 and desktop, including rapid selection and Home/End keys.
Small-phone scrolling reached the complete senior caption and PDF/contact
actions. Tests also cover retained node identity, latest selected text/ARIA,
matching model events, re-entry/disposal and the single scroll-owner CSS contract.
Physical Safari, real multitouch, screen-reader output, physical safe areas and
GPU frame rate remain unchecked. See MOBILE-REVIEW.md for browser evidence.
