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

Start inside Background Appearance in the desired caption scope. Choose the Smoke preset and enable AE Glass from the switch directly beneath that card. Count these as two actions and record any earlier navigation separately. The existing background model picker has one entry for each recipe. Glass uses AE Glass, Glass Shape uses standalone Glassary, and Glass Glow uses AE Glass with Cosmic.

Check the same path for a solid and a translucent backdrop, another caption selected, failed effect detection, and the same scope before making broader claims. Validate that the recipe retains the base style, shape geometry, text motion, and existing output when a dependency is unavailable.

## Performance examples from the production panel

- When editing one caption in a 1,000-row list, update the affected row and its correction preview. The full list remains available for search, keyboard navigation, playback, and multi-selection.
- When several timeline actions need the same in-flight composition information, share the request. Eight simultaneous refreshes in the table fixture produced one host call. Following the playhead stays optional and stops when the table is inactive.
- Check whether a Marker output supports the selected motion before requesting host work. Preserve the current preview when validation rejects the combination. Offer the equivalent Text Layer path and keep the supported advanced options nearby.
