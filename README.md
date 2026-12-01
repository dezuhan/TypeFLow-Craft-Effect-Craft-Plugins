# TypeFlowCraft

**Text animation presets and controls for [EffectCraft](https://github.com/storytold/effectcraft).**

69 presets, per-character/word/line timing, sliders with custom values, stacked animations, a single spring-back bounce, and a live preview canvas.

![Version](https://img.shields.io/badge/version-1.8.0--Beta-4F9DFF?style=flat-square)
![Host](https://img.shields.io/badge/host-EffectCraft-2b2b2b?style=flat-square)
![Presets](https://img.shields.io/badge/presets-69-F2C744?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)

## What it does

- **Live preview canvas**: a horizontal strip in the Animation tab that loops the current settings on its own text before you apply, with editable text (Lorem ipsum by default), a play/pause button and a speed control.
- **Animate Effects grid**: every effect sits on the same four columns (checkbox, slider, value, unit), so the checkboxes, sliders and value boxes line up down the whole section and stay aligned when the panel is resized.
- **Preset dropdown** above the preview: all 69 presets in one list, labelled "Category - Name".
- **Three easing curves** in a segmented tab strip: Linear, Ease Out (with an Ease slider) and Elastic (with Dampening and Frequency). Elastic overshoots the target once and settles back, like a single spring snap.
- **Two write modes** (Tools → Options → Write As):
  - **Keyframes** — a handful of editable keys: Linear 2, Ease Out 2 with real ease handles, Elastic 3. Visible and editable in the timeline.
  - **Expression** — one expression per Range Selector and **no keyframes at all**. Smoothest curve; Elastic oscillates exactly like the classic damped-sine expression. Nothing appears in the timeline, which is the trade-off.
- **69 presets in 9 categories**: Entrance, Pop & Scale, Motion, Focus & Blur, Words & Lines, Type & Tech, Exit, Emphasis, Combo.
- **Full animation controls**: Move Dir., Bounce, Mode, Direction, Scope, Out Order, Duration, Stagger, Ease, Hold, Strength.
- **Mode In & Out** replays the entrance backwards to leave: the Out phase is the same curve as In, played in reverse time, so the text exits exactly the way it arrived instead of re-running the entrance.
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
2. Pick a preset from the **Preset** dropdown at the top of the **Animation** tab, or set the controls yourself.
3. Watch the **Preview** below it: it loops the settings on its own text. Click the text field to preview your own words, and use **Speed** and the play/pause button to hold a frame.
4. Choose the **Easing** curve: **Linear**, **Ease Out** (Ease slider) or **Elastic** (Dampening, Frequency).
5. Click **Apply Animation** for the first animation, then **Add Animation** for the next ones.
6. Start At, Anchor, Replace Last, and Add From Current live in **Tools → Options**.

## Notes

- The preview is a guide, not a render: it uses its own text and the panel's own playback, while Apply writes to the selected layers.
- The preview draws the same curve Apply writes, so the shape you watch is the shape that plays back.
- **Keyframes** mode is compact: 20 characters cost 40 keys with Linear/Ease Out and 60 with Elastic. **Expression** mode costs zero keys.
- In Expression mode the animation lives in the expression, so it disappears from the timeline. Turn expressions off on a property and that selector stops animating.
- The preview draws Fade, Move, Zoom, Blur, Tracking, Offset and Color. Rotate, Skew and Leading have no equivalent in the ScriptUI drawing API, so the canvas notes them instead of faking them.
- Preview playback runs only while the panel is open and the Animation tab is showing, so it leaves no background timer behind.
- Long text is grouped according to **Max Selectors** under **Tools → Limits**.
- Position on text animators is **additive**: if a previous animation is still running, its offset still affects the final position.
- Tested on **EffectCraft 0.26.0**. The script uses the After Effects-style text animator API.

## Credits

Created by **dezuhan** — [github.com/dezuhan](https://github.com/dezuhan).

## License

[MIT](LICENSE) © 2026 dezuhan.
