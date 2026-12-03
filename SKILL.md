---
name: build-plan
description: Once a web app's build plan is written (a product with screens, not a landing page), turn it into a visual component picker - every component slot of the plan shown with real pictures of up to 3 alternatives from the chosen component library, the plan's pick selected by default, a free-only filter, and a "Copy the build prompt" button. The user picks, copies the prompt, pastes it back in the chat, and the build starts. Works with any component library that has public docs pages (Arc, shadcn/ui, Aceternity, Origin UI, Magic UI, HeroUI, Mantine...). Use when the user says "visualize the plan", "show me the components", "let me pick the components", "build plan", or has just approved a plan for a web app. For landing pages and marketing sites, use landing-directions instead.
---

# Build plan: pick your components

For web apps only (dashboards, tools, member areas: products with screens and states). For a landing page or marketing site, use landing-directions instead.

This runs **after** the plan is written. Don't re-plan and don't ask questions. Turn the plan into one page where the user sees every component the app will use, compares up to 3 alternatives for each, picks, and copies a prompt back into the chat.

Keep your to-do list to 4 steps: read the plan and the library, write the picker data, take the pictures, publish.

## 1. Read the plan and the library

- **The plan.** It's in the chat, in a plan file (`plan.md`, `PLAN.md`, `.cursor/plans/`, `plan/`) or in the project docs. Use it as it is: screens, components, custom pieces, decisions. If there is no plan at all, say so in one line and stop.
- **The library.** The one the plan names. Read its machine-readable docs first if it has them (`llms.txt`, a registry or catalog file, an MCP server), otherwise its components index page. You need, for each component: its name, its docs page address, and whether it's free or paid.
- If the plan says the user owns the paid tier, paid parts are normal options. If it doesn't say, still show them, tagged Pro, and keep the plan's free pick as the default.

## 2. Write the picker data

Write `plan/picker.json` (see `references/picker-example.json` for a full real example). For each screen of the plan, list its **slots**: one slot per job a component does ("Totals", "Card actions", "Empty board").

- **Option 1 is always the plan's pick** (`default: 0`).
- Add **up to 2 alternatives from the same library** that do the same job differently (a dropdown menu vs a context menu vs a split button). Real alternatives only: if nothing else in the library fits, the slot has 1 option. Never pad with near-copies (three looks of the same switch).
- If the plan builds something custom where the library has a part, the custom build is one option (`"name": null`, with the reason in `note`) and the library part is another.
- **One or several.** By default the user can keep several options in a slot (a user menu and a team switcher can live side by side). Add `"single": true` when two picks would fight over the same place or job, so the slot keeps one choice and shows "Pick one". This applies to the navigation, the page header or layout, the theme switch, the main view of a screen (board, table, list), a form's flow, an input for one value (amount, date, client), the confirm method for one action, and loading states.
- Each option: `name` (the picture's file name, kebab-case), `title`, `docs` (the docs page address), `pro` (true for paid), `note` (one short line: what's different about this one).
- Pieces that are custom with no library alternative go in the section's `custom` list as `[name, why]`.
- `decisions`: the plan's open questions (at most 3), each with options and the recommended one as `default`.
- `fit`: how the library maps to the project's style guide, as `[what, decision]` pairs (Colour, Corners, Type, Dark mode).
- `promptIntro` and `promptOutro`: the first and last lines of the prompt the user will copy. Intro: "Build <project> following the plan we agreed on, with these <library> components:". Outro: "Use these exact components, map them to the <project> style as planned, keep everything else from the plan, and start the build."

- `title`: "<Project> web app: pick your *components*". Wrap one word in `*stars*`: it shows in the orange serif highlight.

Use the project's real names and words. No lorem ipsum.

## 3. Take a picture of every option

Write `plan/components.txt`, one line per option that has a `name`: `name docs-address`. Then run, from the project folder:

`node .claude/skills/build-plan/scripts/shoot_components.mjs plan/img --list plan/components.txt`

(use the skill's real folder if it's installed elsewhere). It opens each docs page in a headless browser, finds the live preview, frames the component and saves `plan/img/<name>.png`. It prints `ok` or `failed` per line, and `(fallback ... check it)` when it had to guess.

- Look at the fallbacks and failures. Retry with a more specific address (some docs put the demo on its own page or anchor). If it still fails, keep the option without a picture; never use a made-up image.
- If no headless browser is available, the script says how to install one (`npx playwright install chromium-headless-shell`). Ask the user before installing.

## 4. Build and publish

`python3 .claude/skills/build-plan/scripts/build_picker.py plan/picker.json plan/img plan/site`

It writes `plan/site/index.html` (Logiaweb design, font, footer and behaviour already done, don't edit it) and `plan/site/img/`. It lists any option still missing a picture.

- If the Artifact tool is available, publish `plan/site/index.html` plus every file in `plan/site/img/` (served as `img/<file>`) and give the user the link.
- If it isn't, open it: `open plan/site/index.html` on Mac.

The page shows each screen with its slots, the pictures side by side (one or several picks per slot), the plan's pick marked "In the plan", Pro tags, a "Free only" filter, the decisions, and a bottom bar with "Copy the build prompt".

## 5. Hand it over

In the chat, give only the link and this line:

"Pick a component for each slot (the plan's choice is already selected; click a card to add it or remove it; slots marked Pick one keep a single choice), answer the decisions, then press Copy the build prompt and paste it here."

Build nothing until the prompt comes back. When it does, build with exactly those components (when a slot lists several "together", use each where it fits, for example a user menu and a team switcher side by side); if something has to change during the build, say what and why in one line.

The Inter Tight font is by The Inter Project Authors and Instrument Serif by The Instrument Serif Project Authors, under the SIL Open Font License (assets/OFL-*.txt).
