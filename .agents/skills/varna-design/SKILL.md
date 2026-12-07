---
name: varna-design
description: Design, implement, simplify, or audit Varna Labs interfaces using shared design tokens, accessible component states, responsive desktop and touch layouts, and measured task flows. Use for Adobe CEP or UXP panels, web apps, editors, AR builders, timelines, tables, design reviews, and RTL interfaces.
---

# Varna Design Skill

Treat the product's main task and the user's context as the starting point. Keep the existing platform, supported features, project format, host integrations, and output quality in view.

1. Open [foundations.md](references/foundations.md) for sizing, layout, color, typography, and icon rules. Use [tokens.json](references/tokens.json) for the numerical defaults. For existing products, map the defaults to the current semantic tokens and document exceptions based on the host.
2. Open [components.md](references/components.md) when working on buttons, menus, forms, panels, tables, or timelines. Match keyboard behavior, states, and narrow layouts to the task.
3. Follow [workflow.md](references/workflow.md) when simplifying or implementing a workflow. Record an actual starting state, count the required user actions, and verify feature parity. For an audit, record severity, location, steps, and measurable impact.
4. Run the relevant portion of [verification.md](references/verification.md) before calling the design complete. Distinguish browser automation, a mocked host, and a native host. Apply requested fixes through the feature's normal entry point.
5. Use [sources.md](references/sources.md) to choose a reference or tool. Prefer the smallest native or existing solution. Any added dependency needs a reason tied to accessibility, behavior, or maintainability and a check for runtime, license, and performance.

Build around one visible primary action per task. Place contextual adjustments beside the selected item. Keep common controls directly available and put specialist settings in a labeled disclosure. Use reversible defaults where the system has enough information. Preserve visible feedback and an accessible path to the full feature set.

Answer in the user's language. Report before and after task measurements, what you verified, and what remains unverified. For research-only requests, provide a decision and its evidence. For an implementation request, make and verify the change.
