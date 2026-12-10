# Interactive details

The current Projects parent offers Backend systems or Interactive experiences.
Group selection replaces its row with three project choices. Project Back now
returns to that group chooser before Home; phone notes still close to the same
selected project first. Creative model routes and reading state remain intact.
Backend presentation uses real retained captures with explicit unavailable
release links; see [project groups](PROJECT-GROUPS.md). Earlier descriptions of
Projects opening the first creative demo refer to the prior composition.

The fullscreen particle stage remains the application. Information changes in
response to a visitor's choice, with no timed tour or scrolling homepage.
This integrates Claude's task 06 flow review, revised against the final source.

## Home

Three controls lead to Resume, Experience and Projects. Hover or keyboard focus
previews the chosen section in the welcome copy; leaving restores the identity.
This never changes the URL or particle target. Selection opens that section.
The resume keeps its PDF and modified-click fallback. Experience keeps the
nonmodal About panel if the optional professional module is unavailable.
The controls use the same full-width `.scene-picker` row as Projects and
Experience, with thin top rules and short subtitles. They have no card surface.
Professional details use unboxed captions; resume milestones show compact dates
with full descriptive accessible labels. The selected caption retains the degree,
employer or certification facts and the approved PDF remains available.
Home has no top branding, role/location label, theme toggle or duplicate menu.
Other sections retain quiet in-stage Home actions; header menus stay hidden. A saved theme
preference still loads without requiring a visible theme control.

## Project field notes

`dist/script.js` opens `aside#project-info` inside the particle stage from
How it works. The aside replaces project copy, with no backdrop, focus trap or
renderer pause. Its Overview, Under the hood and Preview buttons expose one
content block at a time. Launch/source links and the bottom picker stay usable.
Changing projects keeps the notes open, selects the new article and starts at
Overview. Back to project or Escape closes the notes and focuses How it works;
Home or a professional destination closes them. The professional Home action
returns to the welcome and focuses its Resume choice. Escape retains the
last-demo return (TERRA initially).

`dist/index.html` retains the actual descriptions and captures; no facts are
generated. The panel needs only the classic UI script, so it works if graphics
or professional imports fail. Without JavaScript, the noscript links and PDF
remain. Short/narrow viewports scroll the panel internally, not the page.

## Phone reading flow

The top Details / Back to model toggle is removed. The model has a clear stage
above the active scene's compact reading area, or beside it in landscape. Only
that bounded area scrolls; section navigation and bottom scene choices remain
available. Project Open / How it works actions lead the reading area, followed
by its caption. How it works opens the existing notes; Back to project stays
sticky inside those notes, away from the top of the screen. Resume, Experience
and Contact expose their copy and actions directly, without a disclosure layer.

Opening project notes focuses the heading without page scrolling; returning
focuses the visible How it works action. Reopening the same project retains its
reading step and scroll. Selecting a different project starts its Overview.
Neither reading action changes the scene, camera framing or manual orientation.
Escape closes project notes once; another Escape leaves that project selected.
Professional keyboard navigation and dialog priority retain their existing paths.
No asynchronous disclosure focus work or hidden phone opener remains.

Desktop composition is unchanged. Never transform the inspector ancestor:
its fixed phone navigation must remain anchored to the screen.

## Model inspection

`dist/hero.js` captures pointers only on the canvas. Normal mouse/pen drag
and one-finger drag rotate the actual particle geometry from the first pixel.
Right-drag remains compatible. A stationary tap sends a wave; dragging and
pinching suppress it. A second touch pointer changes distance-based zoom,
without rotation; lifting it resumes one-finger rotation without a position jump.
A third pointer is ignored. Controls and selectable copy receive their own input.

Yaw wraps and pitch is bounded to 60 degrees each way. Cancel/lost capture,
window blur, hiding, scene changes and context loss release all captures.
Nonfinite coordinates are ignored. Zoom stays between 0.65 and 1.5 times the
normal size. Wheel deltas normalize pixel/line/page units; Ctrl/Command-wheel
retains browser zoom. Copy panels scroll independently of the canvas.

There are no visible turn, zoom or reset buttons. Tab focuses the model canvas;
arrow keys rotate, plus/minus zoom, and Home resets. Screen-reader instructions
are associated with that canvas, and keyboard focus has a visible inset outline.
Other shortcuts remain native. All scenes, including the Home name, use this
same input path. Selection resets inspection, and reduced motion still allows
explicit manipulation. Contextual notes stay separate from canvas input.

The footer contact shortcut is removed; Contact remains in section navigation
and the professional panels, with native email and profile links.
The points/FPS counter is removed. The footer appears only for an actual graphics
failure; adaptive quality still uses frame timing internally.

Reduced motion disables automatic animation and waves; explicit inspection
still renders on demand. Controls appear only after successful graphics startup
and disappear on context loss. Manual rotation and text navigation are independent.
Professional Problem / My contribution / Outcome choices reveal the selected
account in place; the reveal animation is disabled for reduced motion.

## Resume motion

The four career nodes retain their geometry coordinates. `work-shapes.js` replaces
the former straight baseline with short tilted orbital trails. In `hero.js`,
flow identity 4 spins the node rings, bobs their centers, sends light pulses along
the curved journey and gently rocks the assembly. It fades in only after the
scene morph settles and uses the existing paused/reduced-motion frame lifecycle.
Selecting a resume milestone updates `portfolio:career-step` and emphasizes that
node's pulse without navigating or advancing the story automatically.

Resume uses smaller particle footprints and lower opacity than the other scenes
to limit additive overlap in its dense rings. Its spheres carry deterministic
local directional shading, preserving shadow faces and the gold credential node.
Selected milestones receive a restrained light sweep rather than a broad white
boost. Exposure follows the existing flow fade and stays consistent in reduced
motion; it does not alter the project models or their palette.

The RAG scene shares that restrained particle footprint and opacity. Its gold
core has local directional shading and a lower energy floor, so it remains
separate from the cyan orbits and document surfaces. Packet travel and connection
pulses retain their existing motion and timing. Resume's tuning is unchanged.
Both scenes share `surfaceTone` for local shading. The rendering addition stays
within the existing compressed visual budget, with no new dependency or request.
Other scene exposure remains unchanged.

## Contact and presentation scale

The content subheader carries a thin back arrow with a 44px hit area, an accessible
Back to home label and visible keyboard focus. It sits above the section copy,
alongside Resume, Experience, Projects and Contact links with an active underline.
One shared navigation node moves between the scene copy, professional HUD and
project details so routing and focus use the same controls everywhere. The arrow
returns to the welcome choices rather than following browser history. Home keeps
four matching bottom choices (two columns on phones) and hides the interior
subheader. Scrolling project notes keeps that row sticky. Only `#scene-summary`
announces project copy changes; the relocated navigation is outside its live region.
Short screens move the content's upper bound to 28px so the row remains reachable
while details scroll inside their panel.

Contact joins the same gated loop as flow identity 5. Its open nexus ring turns,
satellite bodies rotate, packet bands travel and curved connections carry pulses.
A slow whole-shape precession, breathing and float make the scene visibly alive
without pointer input. The old ungated Contact wobble/alpha floor is removed.
All nine scenes retain their distinct idle movement: name rock/float, planet and
sculpture spin, jellyfish pulse, and five professional flow identities. Reduced
motion deliberately settles them; hidden frames pause their clock.

Default presentation is 12 percent larger (8 percent on narrow phones), applied
to model coordinates before stage positioning. Wheel zoom/reset remains relative
to that baseline; text and interface sizing do not change.

## Evidence and limits

Navigation tests execute the shipped classic script: direct Home Experience,
intent previews, stale hover after navigation, detail-step visibility, retained
notes on project changes, Escape/focus return and professional transitions.
Renderer tests execute the actual pointer handlers: threshold, pointer identity,
bounded pitch, cancellation, manual reduced-motion renders and reset. These do
not simulate held mouse buttons at the operating-system level. Wheel tests cover
unit normalization, bounds, browser zoom modifiers and reset. These state tests do
not establish GPU appearance. Native Chrome review checks the actual stage,
field notes, preview images, model drag and turn controls separately. Physical
mobile, touch and screen-reader acceptance remain open.
