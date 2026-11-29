# Portfolio decisions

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
- All particle models, including the Home name, support normal drag, pinch and wheel
  inspection. Home has no header branding, role/location label or theme toggle;
  retain four bottom section choices. Interior sections share a compact content
  subheader with a back arrow and Resume/Experience/Projects/Contact navigation;
  keep it above the copy, never fixed in the screen corners.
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
- Enhanced phones center the model in a clear stage with direct manipulation
  and top section navigation. Details is an accessible
  disclosure: opening it reflows the canvas above/beside the existing copy,
  without a modal or model-covering text. These phone exceptions do not change
  the desktop's content subheader composition.
- Phone Details opens project notes directly, with one stable Back to model
  affordance. Preserve the reading step, scroll and model orientation on collapse.
  Escape must not fall through to hidden desktop controls or scene navigation.
  Animate inspector children, never its ancestor: transforms relocate fixed nav.
