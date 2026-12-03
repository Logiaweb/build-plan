---
name: build-plan
description: Right before building a web app (a product with screens, not a landing page), turn everything the project has (brief, research, strategy, style guide, wireframes, the chosen component library) into one visual build plan the user can read in two minutes and approve - what gets built, screen by screen which library components are used and what is custom and why, how the style guide maps onto the library, demo data, images, what's left out of version 1, and the few decisions only the user can make. Use when the user says to plan the build, "plan first", "what's the plan", or is about to start building a web app from a Stage export or a set of project docs. For landing pages and marketing sites, use landing-directions instead.
---

# Build plan

For web apps only (dashboards, tools, member areas: products with screens and states). For a landing page or marketing site, use landing-directions instead.

Before writing any code, show the plan as one clean page. The user should see what will be built and how, and answer a few questions, before a single file changes. Build nothing until they say go.

## 1. Read everything first

- If the Stage MCP is connected, get the project's build brief (`get_build_brief`). Also read every file in the project folder: `AGENTS.md`, `project.md`, `skills.md`, research, strategy, moodboard, style guide, flows, wireframes, and the files in `assets/`.
- **The component library.** If the docs name one (in `skills.md` or by the user), open its documentation before planning. Use its machine-readable docs first if it has them (`llms.txt`, a registry, an MCP server or an agent skill). Find out: its stack and styling system (Tailwind, CSS modules, CSS variables), how it installs, how its theme tokens work, and **which components are free and which are paid**. If the user hasn't said whether they own the paid tier, plan with free parts and ask.
- If the product already has a landing page or an earlier version, look at it so the app matches it.
- If there's no brief, strategy or style guide, say so in one line and ask whether to continue. Don't invent requirements.

## 2. Write the plan

Keep it short and concrete. Every line is a decision, not a description. Use the project's real names and words.

1. **What we're building.** One or two sentences: what it is, where it lives, the stack, and what is real vs. demo (for example "front end only, seeded demo data, no real payments or sign-in"). Then the **screens**, numbered, each with one line on what it shows. Note the navigation in one line.
2. **How the library fits the style guide.** How the styling goes in (for example "override the library's tokens, no second styling system"), then the mapping: colour, corners, type, dark mode, and any colour the style guide bans and what replaces it. Then the install route, and which parts are paid.
3. **Component map.** One row per screen: the library components it uses, and the custom pieces with the reason each one is custom (no library equivalent, paid part, specific layout). This is the heart of the plan.
4. **Demo data.** What gets seeded so every state is visible at least once (empty, in progress, waiting, error, success).
5. **Images.** Which existing assets are reused where, and which new images are needed (and how they'll be made, for example drawn in Limora AI in the project's style). Prefer reusing.
6. **Not in version 1.** One line listing what is deliberately left out.
7. **Decisions for you.** At most 3 questions, numbered, each with the option you recommend and the alternative in one line. Only questions that change the build.

## 3. Design the artifact

Same calm look as a product page. Clear hierarchy, lots of white space, works on a phone.

- **Font:** Allo only, for everything. In the CSS write
  `@font-face { font-family: "Allo"; src: url("ALLO_FONT_SRC") format("woff2"); font-weight: 100 900; }`
  and leave `ALLO_FONT_SRC` exactly as is. Start the file with `<meta charset="utf-8">`.
- **Colours:** white background, black text, greys for secondary text and thin lines. One accent only: soft blue panels (background `#eef3ff`, text `#1c3d7a`) for the "Decisions for you" block. Not the project's brand colours: this is a plan, not a design.
- **Three text sizes:** one big (the page headline), one medium (section headlines), one body. Nothing under 15px. No uppercase labels, no eyebrows, no section numbers.
- **Screens** are a row of simple cards: the screen's name and its one line. On a phone they stack.
- **Component map** is the visual centre. For each screen, a block with the screen name, then its components as small rounded chips: library components in light grey chips, custom pieces in white chips with a black outline, each custom chip followed by its reason in grey text. A short legend line above: "Grey: from the library. Outlined: custom, and why."
- **Paid parts** get a small "Pro" (or the tier's name) tag on the chip, so the user sees at a glance what needs the paid tier.
- **Token mapping** is a simple two-column list: what (Colour, Corners, Type, Dark mode) and the decision.
- **Decisions for you** sit last, in the blue panel, numbered, each with "Recommended:" and the alternative.
- Real names and copy from the project. No lorem ipsum, no file paths in the body text (component names are fine).

## 4. Build the artifact

One HTML file, in this order: the headline ("The build plan for <project>") and the one-sentence scope, the screens, how the library fits, the component map, demo data, images, not in version 1, decisions for you.

- Save it as `plan/build-plan.html` in the project, and in the same command embed the font:
  `python3 .claude/skills/build-plan/scripts/embed_font.py plan/build-plan.html`
  (use the skill's real folder if it's installed elsewhere). This is part of saving the file, not a step of its own. Don't read the script, don't list the font in your plan or to-do list, and don't mention it to the user.
- If the Artifact tool is available, publish the file as an artifact and give the user the link.
- If it isn't, open it in the browser (`open plan/build-plan.html` on Mac).

Keep your to-do list to 3 steps: read the project and the library, write the plan, publish and present.

## 5. Wait for go

In the chat, give only: the link, then the decisions as a short numbered list (the same ones as in the artifact), then:

"Answer these and say go, and I'll start the build."

Build nothing until the user answers. When they do, follow the plan; if something has to change during the build, say what and why in one line.

The Allo font is by Josh Puckett, under the SIL Open Font License (assets/OFL.txt).
