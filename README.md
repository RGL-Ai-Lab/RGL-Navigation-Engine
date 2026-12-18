![RGL Navigation Engine](docs/banner.svg)

# RGL Navigation Engine
**One active view. Predictable back navigation. Native links as a fallback.**

[Polski](README.pl.md) · [MIT License](LICENSE) · [Demo source](demo/index.html)

A small, dependency-free ES module derived from the navigation engine built for the RGL Control Center. It physically detaches inactive views, tracks parent routes, and supports a bounded left-edge back gesture without intercepting ordinary vertical scrolling or form inputs.

![Illustrated routing model](docs/architecture.svg)

## Try the demo
    git clone https://github.com/RGL-Ai-Lab/RGL-Navigation-Engine.git
    cd RGL-Navigation-Engine
    python3 -m http.server 8000 --bind 127.0.0.1

Open http://127.0.0.1:8000/demo/ in your browser. The demo uses external CSS and JavaScript; serve via HTTP rather than file URLs.

## Integrate
Create a shell with direct section children marked data-route, unique HTML ids and optional data-parent. Provide real hash links for routes and data-back links for explicit parent navigation. Import mountNavigation from navigation.mjs, then call mountNavigation(shell, {start:"start"}). See demo for the complete structure and fallback stylesheet.

Use a same-origin external module and restrictive CSP, for example script-src 'self'. Do not weaken existing CSP to enable inline scripts. Inactive DOM nodes are detached, not destroyed; their state remains in memory. Move persistent global controls outside the shell.

## Tests
    node --test tests/*.test.mjs

Requires modern browsers with ES modules and :has() for the provided no-JavaScript fallback CSS. The gesture is deliberately limited to an inner left-edge zone in ordinary browser mode to reduce conflicts with native back gestures. Native physical gestures and visual performance still require device-specific testing. This is a standalone 0.1.0 extraction, not a drop-in replacement for the complete private RGL panel. No session restoration across separate web applications is provided.

## RGL Open Source
[GitHub](https://github.com/RGL-Ai-Lab) · [YouTube](https://www.youtube.com/channel/UCF1jxJh6JCfRQazdSQlh79g) · [Patronite](https://patronite.pl/retrogaminglab)

MIT · Free tools. Real solutions.
