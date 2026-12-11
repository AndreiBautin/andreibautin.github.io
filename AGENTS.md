# Portfolio decisions

- Projects has a group parent level and three choices per group. Keep semantic
  project identity separate from particle targets: creative targets stay 1-3,
  professional 4-8, and backend models are explicit renderer targets 9-11
  (SaaS Core, Feature Flags, Incident Intelligence) from dist/backend-shapes.js.
  The user superseded the earlier no-backend-model decision on 2026-12-11:
  screenshots leave the main stage and remain only in Preview notes and the
  graphics/model-unavailable fallback. Never append optional shape lists; each
  module fills only its own fixed slots, so a failure cannot renumber or lend a
  model. Backend models are architecture illustrations, never live data. Phone
  Back closes notes, then returns to groups, then Home. Only one bottom row appears.
- Backend destination release data lives in dist/backend-releases.js. Never
  replace null with guessed/local URLs or advertise private source as public.
  The Pages release check intentionally blocks this unpublished draft until
  all three actual live acceptance receipts exist. Do not bypass it to deploy.

- Career milestones and Experience case-study stages show their content without
  persistent PDF/Contact action rows. Download and contact actions belong to
  Contact; preserve the approved PDF and Home's native Resume-link fallback.

- Phone navigation has one contextual bottom row, never stacked rows, plus a
  global top rail (2026-12-11 user decision; it replaces the earlier rule that
  main sections appear only on Home). Home shows its four tiles at the bottom.
  Every interior (project groups, projects, notes, Resume, Experience, Contact)
  shows Resume/Experience/Projects/Contact in a thin-rule rail beside the Back
  arrow, current section accented, so no Home detour. The rail is the one
  existing #section-navigation node; the bottom row holds only the scene/
  milestone choices, note steps or Contact actions. Back is hierarchical:
  notes, then project, then groups, then Home. Rail and sibling selections are
  not Back history. The arrow stays at the top-left safe inset.
  Shared navigation, note steps and Contact actions mount outside scrolling
  panels on phones. Restore their existing nodes on desktop, never duplicate
  links or reset the model. work-ui.js owns detached Contact-action disposal.

- Read CLAUDE.md and docs/ARCHITECTURE.md before editing.
- Preserve the immersive single-screen particle application. Extend its scene,
  navigation and click-open panels; do not append a scrolling marketing or resume
  homepage. The user explicitly rejected that composition on November 25, 2026.
- The restored presentation is commit 60bd42e. Rejected story work is preserved
  on preserve/scroll-story-20261125; do not reintroduce its layout by assumption.
- Intro, professional work, resume and contact enhancements must fit the existing
  interaction model. Review their composition before implementing a replacement.
- Keep direct project/contact links, keyboard access, reduced motion, renderer
  fallback and the approved resume PDF bytes. Facts must come from the resume.
- dist/ is source; no application build or domain layer. No dependencies,
  inline script/style, innerHTML or eval. Port 4357 is pinned.
- Run npm run stamp and npm run verify before committing. Do not push or publish
  during a local design correction; publication requires its own authorization.
- The approved opening is a calm welcome: one renderer-only name formation,
  then ambient interaction. Never cycle sections or auto-land on Resume after
  loading. Resume, Experience, Projects and Contact change only on selection.
- Home choices preview their context on focus/hover without routing. Project
  details stay in the stage and remain open across project changes. No modal
  focus traps, including the professional fallback; text stays upright while
  particle models support direct drag and canvas-focused keyboard inspection.
- Home uses the same thin-rule scene-picker as Projects and Experience. Keep
  captions unboxed and resume milestones compact; models are the visual focus.
- Home's visible supporting heading is Software Engineer, followed by the career
  bio. Keep the accessible clipped name; do not repeat it visibly
  beneath the 3D name.
- All particle models, including the Home name, support normal drag, pinch and wheel
  inspection. Home has no header branding, role/location label or theme toggle;
  retain four bottom section choices. Interior sections share a compact content
  subheader with a back arrow and Resume/Experience/Projects/Contact navigation;
  keep it above the copy on desktop, never fixed in the screen corners.
  On enhanced phones the current level's choices replace the previous options
  in one bottom safe-area row; interior main-section links remain available in
  the compact top rail beside Back, without duplicating the Home tiles.
- Avoid persistent interaction instructions and footer contact shortcuts. The
  focusable canvas has screen-reader instructions and arrow/zoom/reset keys;
  do not restore visible directional turn buttons.
- Resume has no decorative baseline. Career nodes/rings/trails move in the gated
  professional shader flow, pause when hidden and settle with reduced motion.
- Every model has visible idle motion, including Contact flow 5. Keep motion gated
  through transitions and reduced motion; base enlargement must preserve framing.
- Phone layouts retain one stage: safe-area-aware bottom choices, touch-sized
  controls and a bounded scrolling copy panel. Professional copy children must
  not flex-shrink over one another. Keep the canvas in the upper portrait band
  or beside landscape copy; see docs/MOBILE-REVIEW.md for actual acceptance limits.
- Enhanced phones keep the draggable model clear above/beside a compact bounded
  reading area. Active scene information and actions are visible in that flow;
  do not reintroduce a top Details / Back to model toggle or hide all captions.
  Projects retain contextual Open / How it works and Back to project controls.
  Resume, Experience and Contact expose their existing copy without disclosure.
  These phone exceptions do not change desktop composition. Preserve reading
  step, scroll and model orientation on a project notes round trip. Never
  transform the inspector ancestor: transforms relocate its fixed phone nav.
- Resume milestone captions stay mounted in a shared grid cell. Toggle the
  selected layer and ARIA synchronously with model emphasis; do not queue text
  replacements. Reserve the longest caption, respect reduced motion and keep
  one outer phone reading scrollbar when content cannot fit; never clip facts.
