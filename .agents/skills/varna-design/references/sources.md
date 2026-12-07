# Design references and tool choices

Varna's tokens are local design decisions informed by the references below. Use platform requirements first for native components and WCAG as the accessibility reference.

| Decision | Reference |
| --- | --- |
| Symmetric task grouping, Adobe density, form controls and visible focus | [Adobe Spectrum](https://spectrum.adobe.com/) · [Spectrum tokens](https://github.com/adobe/spectrum-tokens) |
| Role-based color, large touch targets, adaptive panes | [Material Design 3](https://m3.material.io/) |
| Desktop menus, settings, and density | [Fluent 2](https://fluent2.microsoft.design/) |
| Data tables and structured forms | [IBM Carbon](https://carbondesignsystem.com/) |
| Motion, system interactions, typography, native touch sizes | [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/) · [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/) |
| Docks, inspectors, canvas, and desktop environment | [Blender HIG](https://developer.blender.org/docs/features/interface/human_interface_guidelines/) · [GNOME HIG](https://developer.gnome.org/hig/) · [KDE HIG](https://develop.kde.org/hig/) |
| Navigation, task workspaces, accessible component patterns | [Atlassian Design System](https://atlassian.design/) · [Primer](https://primer.style/) |
| Contrast, target size, keyboard and reflow | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) |
| Web interface review and motion performance | [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) |
| Reusable agent skills | [Codex skills](https://developers.openai.com/codex/skills/) |

Choose tools for a gap in the current stack. Prototype in Penpot or Excalidraw when the workflow is unsettled. Use Storybook for a component catalog and Style Dictionary when synchronizing tokens across multiple shipping formats. For existing React apps, compare Radix, React Aria, or existing framework controls against the interaction and accessibility requirements. Motion suits interruptible UI motion. Use GSAP when the product needs its timeline features. Evaluate Dockview for a true docking editor and Konva for canvas editing. Keep the CEP panel on its existing DOM and CSS when it already provides the necessary behavior. Confirm host compatibility, licensing, offline assets, and the footprint before adding a dependency. Playwright and Axe Core cover complementary portions of testing. UI/UX Pro Max and design-review skills can generate alternatives or critique, whose output needs validation against product rules.
