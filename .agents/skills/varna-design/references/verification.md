# Verification before delivery

- Open every changed destination from normal navigation. Test desktop panel widths of 240, 320, 400, 620, 800, and the widest supported. For responsive touch products include a phone, a tablet in both orientations, and a desktop viewport. Test at 200% zoom and independently scrollable regions.
- Verify every available state and keyboard operation. Tab order follows the layout, focus stays visible, modal and menu dismissal restores focus, and selectable controls announce their state.
- Run dark, light, reduced motion, and RTL. Use long but plausible labels, mixed-language text, emoji with joined codepoints, empty and one-item states, large counts, signed values, and long filenames. Verify the actual host's display of numeric fields and native selects where available.
- Measure default and advanced flows from the same starting conditions. Check scope, undo/redo, save/reload, existing projects, and recovery after missing dependencies.
- For rendering pipelines, try all user-visible output modes, replacement, cancellation, and large inputs. Verify valid files by reopening or parsing them. Record format restrictions and distinguish preview video, host-model execution, and a native render.
- Check time to visible feedback, repeat actions while native work is busy, and verify the final request. Test for stalled controls, dropped edits, and retained work after abort. Pause invisible or unused preview tasks.
- Verify contrast in each theme and state. Use an automated accessibility check and manual keyboard review. Inspect actual translucent composites. Report temporary environmental gaps and concrete failed cases as such.

A useful audit record includes the route, scope, starting state, width, input language, steps, expected behavior, observed result, status, and whether a host was simulated. Model throughput does not establish speed on a slow workstation. Report the browser and host versions when known.
