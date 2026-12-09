# Interactive demo apps

The portfolio remains a static, single-screen particle application. Its project
models are previews; opening a project enters the standalone app. NACRE and
PELAGIC retain stateless APIs for earlier experiments; TERRA generates seeded worlds in browser workers.
There are no accounts,
shared worlds, cloud saves, or cross-device sync.

## NACRE

Slime, Clay and Ice have independent browser workspaces. Move, Sculpt, Knife
and Smooth work directly on the material; WebGPU renders the continuous
surface while a browser solver advances gravity and contact. Each material
autosaves locally, with one Undo step for a complete stroke. The older
sculpture archive and knife/thermal APIs remain for compatibility; they are
not the current tool palette.

The public page answered HTTP 200 during the December 9 repository audit.
Its `/verification.json` returned 404, so the audit could not tie the live
NACRE build to an exact source commit. This is a source-provenance gap,
not evidence that its tools or tests failed. Historical native checks of
earlier mixed sculptures do not establish acceptance of this tool palette.

These are bounded particle/contact approximations, not engineering material
models. Touch, device-loss recovery, and a long editing session were not fully
checked in the native browser.

## PELAGIC

A jellyfish, manta and hammerhead share one luminous open-water scene.
Orbit and zoom to explore; a click or still tap sends a light pulse.
Design adjusts each animal's form, translucency, colour and attached light
pattern while preserving authored paths. Appearance edits last for this page
visit. There is no aquarium or player-controlled swimming in the active
page, and it makes no application API requests. Earlier swim modules and
backend routes remain isolated for compatibility.

On December 9 the public page answered HTTP 200 and included Design. Its
release receipt reported `passed: true` and commit
`f472088cc854c0b91c862253594d1010c42e7894`, matching the local checkout.
The public GitHub default branch was still
`b60d4775f4400a2995814d41a8a358b5718b30b5`; source synchronization remains
pending. The audit did not exercise Design or physical touch. Previous
swimming acceptance records describe an earlier revision.

## TERRA

TERRA is the procedural planet explorer: generate a seeded world, tune its
settings, fly or tour its landscapes, and share a link to the same world.
Deterministic generation and worker-built terrain patches are the engineering
showcase. The generator runs in browser workers; it is not presented as a
hosted world-generation API. Recent terrain, trees, water, rain and lava work
remain, with the pre-survival explorer flight and orbit return.

The portfolio currently links to the GitHub Pages explorer. It answered
HTTP 200 during the December 9 audit; the public default branch had passing
CI and deployment evidence at `07b0772b697171f27c27655e673605269f4b3aa2`.
A separate Sites revision reported verified local commit
`04c6ab57500e2c39e5278b21ae9f01f6ba62ad0e`. Selecting and synchronizing
the canonical public version remains pending; the launch link is unchanged.

The survival experiment is deferred. Its complete source is preserved at
`preserve/terra-survival-20261128` in the TERRA repository, commit
`1ee4bc92fc138ef990009018f5993e71a9921b52`, with a future-work handoff there.
Existing browser saves are left untouched. Survival controls, resource rules
and game APIs are outside the active portfolio demo. Previous survival test
and acceptance counts describe that archived milestone, not this explorer
release. Thaumara also remains tabled.

## Evidence boundaries

The December 9 audit checked repository snapshots, recorded CI runs, public
page responses and available release receipts. It did not repeat historical
native acceptance or run the standalone apps' full gates. HTTP 200 alone
does not prove an interactive workflow.

Automated gates establish rule, storage, transport, and packaging behavior;
they do not establish visual quality or every real input sequence. Public
deployment receipts and native acceptance records live in the operator's
control directory outside Git. No provider transcript or credentials ship in
the portfolio. The earlier [acceptance queue](SUITE-ACCEPTANCE.md) is historical.
