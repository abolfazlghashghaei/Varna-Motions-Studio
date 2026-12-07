# Workflow simplification

1. **Inventory routes and tasks.** List entry points, the state users start in, scope, primary action, and visible success. Include existing advanced abilities, saved configurations, undo, and export paths.
2. **Measure the existing path.** Count deliberate actions including required selections, tab changes, and confirmations. Count times users must choose an option without a clear intent. Record menu depth from the owning workspace. Use the same starting state and success criteria for before and after. Separate required actions from optional editing.
3. **Choose defaults deliberately.** Use the current selection or last valid scope when safe. Keep all-captions scope visible when a change can affect multiple captions. For expensive native work, update the panel immediately, coalesce repeat requests, and preserve the final requested scope.
4. **Group by task.** Combine redundant commands only after checking their side effects. Place relevant controls next to the selected item. Put advanced tuning inside the task. Avoid repeating a panel title as a card title and as a separate toolbar label.
5. **Implement and verify.** Reuse the state model and native commands. Keep persistent state and undo consistent. Restore prior output if staging fails. Validate keyboard operation, mixed text, resize, cancellation, and partial native failure. Preserve outputs and project interchange.

| Metric | Design target |
| --- | --- |
| Frequent task | 1–2 actions where feasible |
| Standard task | 2–3 actions where feasible |
| Menu depth | Up to two levels where practical |
| Primary action | One prominent action for a task |
| Preview | Immediate feedback and a bounded cost |
| Feature parity | Existing controls remain reachable and saved settings are readable |

## Applied example in Varna Motion Studio

Start inside Background Appearance with effect controls on their default values. To use Smoke plus Glassary, the earlier flow used the Smoke card, the separate effects section, an effect choice, the combination mode, and Apply. The revised flow uses the Smoke card and the inline Glassary switch. Glass Glow has a named action for the AE Glass and Cosmic recipe. The Glass Shape area also offers a base style picker. The retained effects section still contains detailed vendor controls.

Record the counts as **5 → 2** for the Smoke path using the stated starting preferences. Repeat with saved preferences, another caption selected, failed effect detection, and the same scope before making broader claims. Validate that the recipe retains the base style, shape geometry, text motion, and existing output when a dependency is unavailable.
