# build-plan

A Claude skill to run once your web app's build plan is written (for landing pages, use landing-directions). It turns the plan into one page where you see every component the app will use, with real pictures taken from the component library's docs and up to 3 alternatives per slot. The plan's pick is selected by default. You can filter to free parts only, pick what you like, answer the open decisions, then copy the build prompt and paste it back in the chat to start the build. Works with any component library that has public docs pages.

## Install

Copy this folder into your project's `.claude/skills/` folder (or `~/.claude/skills/` to use it everywhere), then ask Claude to "visualize the plan" once the plan is written.

## Requirements

Node.js and Python 3 (Pillow optional, it makes the pictures lighter). The component pictures need a headless Chromium: if none is installed, run `npx playwright install chromium-headless-shell` once.

## Font

The page uses the Logiaweb look. The Inter Tight font is by The Inter Project Authors and Instrument Serif by The Instrument Serif Project Authors, under the SIL Open Font License (`assets/OFL-*.txt`).
