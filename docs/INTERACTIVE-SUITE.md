# Interactive demo apps

The portfolio remains a static, single-screen particle application. Its project
models are previews; opening a project enters the standalone app. NACRE and
PELAGIC have stateless APIs; TERRA generates seeded worlds in browser workers.
There are no accounts,
shared worlds, cloud saves, or cross-device sync.

## NACRE

Slime, Clay and Ice have independent saved workspaces. Equip Sculpt, Knife,
Fireball or Frost, then use the tool directly on the material. Knife strokes and
aimed thermal impacts pass bounded geometry to a stateless API; WebGPU renders
the continuous surface while a browser solver advances gravity and contact.
Each material retains its own local edits and in-session Undo history. The old
mixed sculpture key, API and archive remain preserved in the source app.

The previous mixed revision `a980f5b7f52ae8609ad81ea9682984dc3b47ea08` passed the full gate with
185 tests and native GPU readback. The public deployment was checked in native
Chrome: a running mixed sculpture, a visible slice, Undo, and a second slice
retained after refresh. The anonymous live API also returned changed bonds for
a real slice, and its release receipt matched that commit.

These are bounded particle/contact approximations, not engineering material
models. Touch, device-loss recovery, and a long editing session were not fully
checked in the native browser.

## PELAGIC

A jellyfish, manta, and hammerhead share the spectral scene. Click or keys 1-3
choose the controlled animal. Each has a signature action and nearby animals
react; release eases back to the overview. Movement and action batches pass
through the API. Local saves retain progress. There is no aquarium mode.

Main `b60d4775f4400a2995814d41a8a358b5718b30b5` passed the full gate with
153 tests. Native Chrome checked all three animals, selection, the manta chase
view and action control, release, and the live connection status. An anonymous
API request selected the manta and applied its action; the public release
receipt matched that commit. Sustained held-key movement, mobile input, and
audio remain outside this native acceptance pass.

## TERRA

TERRA is the procedural planet explorer: generate a seeded world, tune its
settings, fly or tour its landscapes, and share a link to the same world.
Deterministic generation and worker-built terrain patches are the engineering
showcase. The generator runs in browser workers; it is not presented as a
hosted world-generation API. Recent terrain, trees, water, rain and lava work
remain, with the pre-survival explorer flight and orbit return.

The survival experiment is deferred. Its complete source is preserved at
`preserve/terra-survival-20261128` in the TERRA repository, commit
`1ee4bc92fc138ef990009018f5993e71a9921b52`, with a future-work handoff there.
Existing browser saves are left untouched. Survival controls, resource rules
and game APIs are outside the active portfolio demo. Previous survival test
and acceptance counts describe that archived milestone, not this explorer
release. Thaumara also remains tabled.

## Evidence boundaries

Automated gates establish rule, storage, transport, and packaging behavior;
they do not establish visual quality or every real input sequence. Public
deployment receipts and native acceptance records live in the operator's
control directory outside Git. No provider transcript or credentials ship in
the portfolio. The earlier [acceptance queue](SUITE-ACCEPTANCE.md) is historical.
