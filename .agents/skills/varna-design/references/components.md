# Components and states

| State | Visible behavior | Interaction |
| --- | --- | --- |
| Rest | Stable label and target, semantic border or background | Native control semantics |
| Hover | Raise contrast or surface emphasis | Fine pointer, never the only way to reveal an action |
| Pressed | Immediate feedback inside the same hit area | Commit on the normal activation event |
| Selected or active | Persistent emphasis, reinforced by shape, label, icon, or position | Expose state with the component's native input or ARIA pattern |
| Focus-visible | 2 px outline with space or clear inner contrast | Keyboard focus stays visible above sticky bars |
| Disabled | Muted style, persistent label, nearby reason when helpful | Native disabled state when unavailable. Use `aria-disabled` for focusable explanation only if activation is also guarded |
| Busy | Concise status and predictable target width | Guard duplicate submits, preserve focus, announce progress without repetitive updates |
| Error | Field-level description with recovery | Keep input, identify the problem, and focus the first invalid field on submission |

## Controls

- **Buttons.** One primary action for the current task. Use action text with a clear object. Use icon-only actions for familiar, repeated tasks. Keep destructive styling within the specific decision. Offer undo or confirmation based on the consequences of the action.
- **Tabs and disclosures.** Use tabs for peer views and standard arrow-key navigation. Use a button with pressed state for a mutually exclusive material choice that applies a new value. Use `details` or a disclosure button for secondary controls. If a choice reveals settings, place them directly after the choice or inside its group.
- **Menus.** Group related actions with clear labels. Limit submenus where you can and preserve access to diagnostic or rarely used tools. Escape closes and restores focus. Arrow keys move within an application menu. Menu options have one painted label and one accessible name.
- **Forms.** Keep label, value, units, error, and help together. Make label and switch one target. Numeric fields should allow typed input, predictable stepping and visible constraints. A slider can preview continuously and make one undoable commit at gesture end. Provide the equivalent numeric field for precise edits.
- **Panels.** Use task navigation above scope, content, and primary action. Put the current caption or composition scope where it is visible before a change. Fold advanced controls. Panels keep focus order when stacked and never cover their primary controls with a fixed footer.
- **Tables.** Associate headers with their data. Preserve cell navigation and sorting. Keep the adjustable grid and its horizontal scroll within the table region. Match textual alignment, retain numbers in full, and allow thumbnail-free rows to stay compact.
- **Timelines and canvas.** Display a concrete selection state. Provide keyboard nudge, undo, and numeric alternatives for move, resize, and zoom. Keep overlay helpers scoped to their owned object. Keep visual bounds and hit bounds distinct and test both at high zoom.
- **Feedback.** Show actionable empty, loading, missing-host, missing-effect, and failed-output states. Preserve existing content until a replacement succeeds. If the operation runs in a host, report native and simulated results separately.

Use the [verification checklist](verification.md) and see [sources](sources.md) for the related design systems.
