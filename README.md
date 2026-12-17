# Andrei Bautin portfolio

Explore Andrei Bautin's public graphics projects through interactive demos.
The Experience section covers his professional work with .NET and Azure.

**Live demo:** [Andrei Bautin portfolio](https://andreibautin.github.io/)

On Dec 17, 2026, the GitHub Pages deployment was verified at [commit `991109d`](https://github.com/andreibautin/andreibautin.github.io/commit/991109dae6cd04798f64410161666e090495818d).

**Verify:** `npm run verify`

**Engineering decision and tradeoff:** Publish `dist/` directly as the source,
without a build step. Delivery stays simple, but generated asset freshness must
be enforced by verification: stale output fails before push.

## Exploring the portfolio

An extruded particle name shares a scene with a planet, folded ribbon, and
jellyfish. The same dots transform between all four forms. Pointer movement
disturbs the field; clicking sends an expanding wave. Live demos, resume,
experience and contact remain direct controls. No account or backend.

The welcome stays on the particle name after a brief formation. Choose
**Explore my background** for Resume or **Explore projects** for the demos.
The header orders Resume, Experience, Projects and Contact. Sections stay put
until selected; there is no timed tour or automatic navigation. Reduced motion
shows the settled name immediately.
See [section navigation](docs/SECTIONS.md).
The [opening handoff](docs/OPENING.md) explains renderer readiness and fallbacks.

## The idea

There is no build: `dist/` is the source, published to GitHub Pages as-is.
What a build would normally guarantee, `verify` pins instead - every
generated file (stamped links, the Three.js subset, the logo module, the
font subset) is checked against its generator, so a stale one fails the push
rather than reaching the site.

More: [architecture](docs/ARCHITECTURE.md), [testing](docs/TESTING.md),
[security](SECURITY.md).

## Presentation

One scene, four forms. TERRA | Procedural Planet Explorer; NACRE | Liquid
Sculpture Studio; PELAGIC | Interactive Ocean Life. The particle forms are
purpose-built previews, not embedded copies of the applications. Actual
project captures and engineering details appear under How it works.
See [interactive app scope and acceptance](docs/INTERACTIVE-SUITE.md) for what
the live demos do and which checks remain incomplete.

The scene uses shader animation and analytic pointer forces, not a physical
fluid solver. Reduced motion keeps a still with instant scene changes. If
WebGL is unavailable, the HTML identity and project controls remain usable.

## Run it

Double-click `start-app.bat` (Node.js 20 or newer). It starts the preview,
waits until http://127.0.0.1:4357 serves this portfolio, and opens that
address once. `start-app.bat --no-browser` does the same without a browser
or a pause, for an operator that will refresh the page itself. Details are
in [startup](docs/STARTUP.md). `npm run dev` still serves the same port.
`npm run verify` is the gate; after cloning, run
`git config core.hooksPath .githooks` so it also gates every push. The
launcher does not change that Git setting.
