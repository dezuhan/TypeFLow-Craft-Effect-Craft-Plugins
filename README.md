# TypeFlowCraft

**Text animation presets and controls for [EffectCraft](https://github.com/storytold/effectcraft).**

69 presets, per-character/word/line timing, sliders with custom values, stacked animations, and a single spring-back bounce.

![Version](https://img.shields.io/badge/version-1.6.1-4F9DFF?style=flat-square)
![Host](https://img.shields.io/badge/host-EffectCraft-2b2b2b?style=flat-square)
![Presets](https://img.shields.io/badge/presets-69-F2C744?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)

## What it does

- **69 presets in 9 categories**: Entrance, Pop & Scale, Motion, Focus & Blur, Words & Lines, Type & Tech, Exit, Emphasis, Combo.
- **Full animation controls**: Move Dir., Bounce, Mode, Direction, Scope, Out Order, Duration, Stagger, Ease, Hold, Strength.
- **Animate Effects**: Fade, Move X/Y/Z, Zoom X/Y, Rotate, Skew, Blur, Tracking, Leading, Offset, Color.
- **Sliders with manual input**: each slider has a comfortable range, while the box accepts a custom value.
- **Add Animation**: stack a new animation on the same text without losing the previous ones.
- **Add From Current**: when Move is on, the new animation starts from the visible position at the playhead.
- **Bounce** is a single spring-back, not a multi-rebound preset.
- One Apply or Add is one undo step.

## Install

1. Copy `TypeFlowCraft.jsx` to EffectCraft's ScriptUI Panels folder:

   ```
   ~/.var/app/ai.storyteller.effectcraft/config/effectcraft/Scripts/ScriptUI Panels/
   ```

   On Windows/macOS, use EffectCraft's own `Scripts/ScriptUI Panels` folder.

2. Restart EffectCraft.
3. Open **Window → TypeFlowCraft.jsx**.

You can also run it as a floating panel via **File → Scripts → Run Script File...**

## How to use

1. Select one or more text layers.
2. Pick a preset in **Presets**, or set the controls in **Animation**.
3. Click **Apply Animation** for the first animation, then **Add Animation** for the next ones.
4. Start At, Anchor, Replace Last, and Add From Current live in **Tools → Options**.

## Notes

- Long text is grouped according to **Max Selectors** under **Tools → Limits**.
- Position on text animators is **additive**: if a previous animation is still running, its offset still affects the final position.
- Tested on **EffectCraft 0.26.0**. The script uses the After Effects-style text animator API.

## Credits

Created by **dezuhan** — [github.com/dezuhan](https://github.com/dezuhan).

## License

[MIT](LICENSE) © 2026 dezuhan.
