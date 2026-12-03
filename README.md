# build-plan

A Claude skill for the moment right before you build a web app (for landing pages, use landing-directions). It reads the project (brief, research, strategy, style guide, wireframes) and the component library's docs, then shows one clean page to approve: what gets built, which library components each screen uses (with a real picture of each one, taken from the library's docs) and what is custom and why, how the style guide maps onto the library, demo data, images, what's left for later, and the few decisions only you can make. Nothing gets built until you say go.

## Install

Copy this folder into your project's `.claude/skills/` folder (or `~/.claude/skills/` to use it everywhere), then ask Claude to "plan the build".

## Requirements

Node.js. The component pictures need a headless Chromium: if none is installed, run `npx playwright install chromium-headless-shell` once.

## Font

The Allo font is by Josh Puckett, under the SIL Open Font License (`assets/OFL.txt`).
