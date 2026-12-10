# Project groups: local unpublished implementation

Projects opens a two-choice parent stage: Backend systems and Interactive
experiences. Each group replaces that row with three project choices. Notes
replace the same phone row with Overview / Under the hood / Preview. Phone Back
closes notes, returns to groups, then Home; siblings are not history. Desktop
retains its contextual notes and section navigation. Existing creative hashes
and the NACRE construct alias remain valid. Backend routes are #saas-core,
#feature-flags and #incident-intelligence; group aliases are #backend-systems
and #interactive-experiences. No renderer or professional module is needed to
read a project or use an accepted destination.

`dist/script.js` maps project identities to explicit presentation metadata.
Creative targets remain 1-3 and professional targets 4-8. Backend entries have
no particle target: the hidden renderer settles on target 0 and pauses its
animation loop. A retained real application capture occupies the existing stage;
Incident has an honest textual pending state until its owner supplies evidence.
Reading notes never emits a scene change or resets manual creative orientation.
This remains static DOM orchestration, with no domain layer or dependencies.

## Retained captures

These PNG files are exact copies, not mockups or deployed acceptance evidence:

| File | Actual local backend source | SHA-256 |
| --- | --- | --- |
| dist/images/feature-flags-local.png | 311cadc8180d76ecba0e80b927ee79bff3a0c542, desktop-seed-viewport.png | 44406c51bf7bcfa2e681732fac2a0f651d276954c7688d484076825940503b5b |
| dist/images/saas-core-local.png | ec532be05e4c3b12d46f3762887ff2ecba2dda14, desktop-after-workflow-viewport.png | 313f3108fa1827975fd538c989ebe865f458b2077546b3253d2ec4e7d8897043 |

Their original manifests are retained in the external showcase handoff evidence.
All displayed sample tenants/users are fictional. Incident has no new capture
yet. Do not substitute a prior demo image or imply live acceptance occurred.

## Release seam and publication hold

`dist/backend-releases.js` is the only backend destination catalog. Each demo
stays null until real secure hosting and live browser acceptance establish its
HTTPS URL, exact 40-character source commit, verifiedAt UTC timestamp and named
evidence receipt. Source stays null until its GitHub repository is verified
public; the absence of public source does not justify changing visibility.
The UI omits unverified links rather than publishing a disabled placeholder URL.
Localhost, IP literals, credentials, private suffixes and reserved example names
are rejected. This validator is a configuration boundary, not proof of hosting:
the operator must actually verify every destination and retain its receipt.

`node scripts/check-portfolio-release.cjs` blocks Pages artifact upload until
all three accepted backend destinations are supplied. It deliberately fails in
this local draft; `npm run verify` still judges the implementation independently.
Before release, update staging availability copy/capture captions to match the
final receipts, add the accepted Incident capture, run stamp and full verify,
and inspect actual desktop/phone behavior and live URLs. No push, merge or deploy
is part of this local implementation phase. The published creative destination
catalog is unchanged. Its historical source/deployment provenance limitations
remain documented in `docs/INTERACTIVE-SUITE.md`; no other application source or
deployment branch was changed to hide those differences.

## Verification boundaries

Navigation tests execute the shipped classic script, including group selection,
parent Back, direct routes, late graphics/module readiness, fallback copy,
unavailable launch links and explicit creative/professional renderer mapping.
Release tests inject partial and complete synthetic catalogs and prove incomplete
data blocks publication. Synthetic test URLs are not deployment receipts.
Computed layout and headless browser acceptance supplement those tests after
the shared heavy grant is assigned. Physical phone/Safari, touch GPU performance
and interactive hosted acceptance cannot be established by source tests.
