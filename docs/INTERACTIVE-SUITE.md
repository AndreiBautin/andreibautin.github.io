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

The December 10 bounded read-only follow-up confirmed the page answers HTTP
200, loads /assets/index-BeIFfG-f.js, and still returns 404 for
/verification.json. Its public repository main is
9230e958d7eb46aef38edba57eda606217938131. The live bundle has no verified
commit association in the inspected evidence. The portfolio keeps useful access
labeled Project repository, with the deployed revision explicitly unverified;
it does not imply that public main is the exact live source. The current public
README confirms NACRE's material/tool project identity. Historical native checks
of earlier mixed sculptures do not establish acceptance of this tool palette.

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
The December 10 follow-up reconfirmed that live receipt and the public main
`b60d4775f4400a2995814d41a8a358b5718b30b5`. GitHub's exact-commit read for
f472088cc854c0b91c862253594d1010c42e7894 returned 422, No commit found.
The repository is public but does not expose the deployed revision in that
read; the portfolio labels the link Project repository and explains the known
revision divergence. The public README confirms this project's identity and
links to the same advertised demo; exact live source remains a separate gap.
No repository or host was changed. The audit did not exercise
Design or physical touch. Previous
swimming acceptance records describe an earlier revision.

The live main bundle SHA-256 matches the receipt:
331af068cd338aa8c94b879233c85ae5ae43c9e39104c77631cd8fb0a2c5b5d9.
The served HTML hashes to
bb85eaff788b77f3288d8fc08058dcb057acd3cc78ec8b151b98e2141ce0e36e,
which differs from the receipt's
d42f40061d3f8f7479669ab7c7d0ef287129e0afb82c990a7c70d5edd6014793.
The cause of that HTML difference is unchecked. Receipt availability and one
matching asset do not establish byte-for-byte acceptance of the whole release.

## TERRA

TERRA is the procedural planet explorer: generate a seeded world, tune its
settings, fly or tour its landscapes, and share a link to the same world.
Deterministic generation and worker-built terrain patches are the engineering
showcase. The generator runs in browser workers; it is not presented as a
hosted world-generation API. Recent terrain, trees, water, rain and lava work
remain, with the pre-survival explorer flight and orbit return.

The advertised destination remains the GitHub Pages explorer. The December 10
read-only follow-up tied that specific destination to public main
`07b0772b697171f27c27655e673605269f4b3aa2`: its current
/planet-generator/assets/index-IavovWq3.js contains that full build marker, and
the latest successful Deploy run is 46204932640 at the same commit. The source
link is pinned to that exact public tree. No /verification.json is available,
so this is build-marker and deployment-record association, not a cryptographic
release manifest or a new interactive playthrough.
A separate Sites/local revision remains
`04c6ab57500e2c39e5278b21ae9f01f6ba62ad0e`; it is not the advertised Pages
destination. Its separate history does not require overwriting either source
or switching the current launch link to make this advertised pair consistent.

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
