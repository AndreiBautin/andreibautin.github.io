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
Creative targets remain 1-3 and professional targets 4-8. Backend entries use
explicit renderer targets 9-11 (`data-renderer-scene` on their buttons) built
by `dist/backend-shapes.js`: SaaS Core's two tenant islands, policy boundary,
permission gate and receipt ledger; Feature Flags' 48-beacon rollout field with
published and draft layers and a release gate; Incident Intelligence's layered
timeline trails converging into a faceted incident crystal that branches to six
evidence records. These are architecture illustrations, not live usage data.
Their idle motion is shader flow 6-8, still under reduced motion and paused with
hidden documents. The accepted hosted captures stay in Preview notes and appear
on the stage only as the graphics/model-unavailable fallback (styles.css).
Reading notes never emits a scene change or resets manual creative orientation.
This remains static DOM orchestration, with no domain layer or dependencies.

## Retained captures

These PNG files are exact accepted hosted real-backend captures, not mockups:

| File | Actual backend capture source | SHA-256 |
| --- | --- | --- |
| dist/images/feature-flags-local.png | actual hosted HTTPS ad1376bf2ef0ad37ae4a07bd8dd6366c5adb592f, desktop-seed-viewport.png | 44406c51bf7bcfa2e681732fac2a0f651d276954c7688d484076825940503b5b |
| dist/images/saas-core-local.png | actual hosted HTTPS dc4475a22792776aa344d7c37233f1d1740c826d, control-plane-desktop-viewport.png | 4d73ad7fb200745e224c9adfde0db64c15fc7b7866fb01e938c97b912de2abd1 |
| dist/images/incident-intelligence-local.png | actual hosted HTTPS 1eb537d7141a6f66d58182aff69af76694a192ea, semantic-ready desktop viewport | 174be35b9eb2f0b635f729cf76027cda41b82e40e8eed2349a8b3e0c188d06fa |

Their original manifests are retained in the external showcase handoff evidence.
Feature Flags hosted evidence is `feature-flags-hosted-ad1376b/manifest.json`,
with five successful actual HTTPS workflows and production cookie/CSP/full
frontend/API identity assertions. Its verified URL is
https://feature-flags-showcase.onrender.com/. The accepted hosted PNG was copied
byte for byte; it happens to be byte-identical to the earlier seeded local PNG,
so the legacy asset filename/hash remains unchanged. Provenance now records the
actual hosted source and receipt. Product captions carry no commit/digest text;
they explain the private temporary sandbox and possible sleeping-service wait.
Cold-wake timing was not deliberately measured. Source remains private.

SaaS evidence is `saas-hosted-1796932327358/manifest.json`, SHA-256
44e1e8b9812bb00dd0177d9326185efbb415642e99bb4e93f0df5e6debccff23.
All 22 receipt/report/provider/capture hashes were checked before copy, and the
actual desktop and phone images were inspected. Nine hosted workflows passed,
with full intended identities and production cookie/reset/tenant fences. The
first timing failure remains in its own evidence. Neither that retry nor these
portfolio source changes prove deliberate cold wake or a physical phone.

Incident evidence is `incident-hosted-ready-media-1796933204159/manifest.json`,
SHA-256 c536d935deabc55e35bd16e1b00ef0bc17416ae0c437c9f9a58f07248cc05cc5.
All eight proof/image hashes were checked before copy. Eight actual hosted
workflows passed; the separate capture-only refresh records ready desktop and
phone views with 25 evidence rows, no loading state and matching identities
before and after. That refresh is not a second full workflow suite. The actual
desktop and phone images were inspected. The 1520 x 1000 desktop viewport PNG
is copied unchanged and contained at its natural aspect ratio. Earlier local
captures remain in external evidence and are superseded here by hosted media.
All displayed sample tenants/users are fictional. Incident exposes a read-only
synthetic stream; Feature Flags and SaaS use private temporary sandboxes.

The source catalog now supplies all three accepted HTTPS destinations. Final
portfolio stamp, full verification, publication guard and browser acceptance
are recorded separately in the portfolio implementation receipt. Accepted app
hosting does not establish that this portfolio revision has been published.

## Release seam and publication hold

`dist/backend-releases.js` is the backend destination and accepted real-backend media
seam. Its optional capture record carries a safe local image path, source commit,
SHA-256, named evidence receipt, original dimensions and sourceClean true. The
current hosted Incident record carries finalRevisionPending false after source/media
reconciliation. Future representative media must keep that flag true until its
source is reconciled. No layout redesign is required when accepted media changes.
Changing accepted media does not change the backend models. Each demo
stays null until real secure hosting and live browser acceptance establish its
HTTPS URL, exact 40-character source commit, verifiedAt UTC timestamp and named
evidence receipt. Source stays null until its GitHub repository is verified
public; the absence of public source does not justify changing visibility.
The UI omits unverified links rather than publishing a disabled placeholder URL.
Localhost, IP literals, credentials, private suffixes and reserved example names
are rejected. This validator is a configuration boundary, not proof of hosting:
the operator must actually verify every destination and retain its receipt.

`node scripts/check-portfolio-release.cjs` blocks Pages artifact upload until
all three accepted backend destinations are supplied. `npm run verify` judges
the implementation independently; both gates are required before publication.
The release gate also requires Incident capture provenance to match the live
source commit and verifies the retained image bytes against that SHA-256.
An unreconciled representative capture also blocks publication.
Before release, run stamp and full verify and inspect actual desktop/phone
behavior and live URLs. Push and deployment require the coordinator's final
publication handoff after the local evidence is accepted. The creative destination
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
