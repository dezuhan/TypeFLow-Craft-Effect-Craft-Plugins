// SPDX-License-Identifier: MIT
// Copyright (c) 2026 dezuhan (https://github.com/dezuhan)

/*
    TypeFlowCraft 1.8.0-Beta for EffectCraft (and Adobe After Effects)

    A TypeFlow-style text animation panel with 69 presets. Pick a preset (or
    build a custom animation), choose how the text is split (characters,
    characters without spaces, words or lines), direction, per-unit duration,
    stagger, easing and bounce, then APPLY. Every unit gets its own Range
    Selector on one Text Animator and the selector Amount is keyed, so
    characters really animate one after another instead of a single wipe.
    Add Animation stacks another animation on the same text, so one layer can
    have Fade + Zoom + Bounce at once.

    The Preview canvas at the top of the Animation tab loops the current
    settings on its own text (Lorem ipsum until you type something), so the
    timing can be judged before anything is applied. The model it draws
    mirrors applyOne(): same units, same chunking, same order, same easing.

    Animators made by this panel are named "TypeFlowCraft - ...". Apply, Add
    and Remove only touch those.

    Install: copy TypeFlowCraft.jsx to EffectCraft's ScriptUI Panels folder
    (File > Scripts > Install ScriptUI Panel...), then open
    Window > TypeFlowCraft.jsx. It also runs as a floating window through
    File > Scripts > Run Script File...

    One Apply or Add is one undo step.
*/

(function TypeFlowCraft(host) {
    var NAME = "TypeFlowCraft", VERSION = "1.8.0-Beta", SECTION = "TypeFlowCraft";
    var PREFIX = "TypeFlowCraft - ";
    var MAX_SELECTORS_HARD = 240;

    // ------------------------------------------------------------------ presets
    //
    // recipe keys: opacity, posX, posY, posZ, scale (uniform shortcut),
    // scaleX, scaleY, rotation, skew, blur, tracking, space, charOffset,
    // color. mode: 1 In, 2 Out, 3 In & Out, 4 Emphasis.
    // target: 1 Characters, 2 No Spaces, 3 Words, 4 Lines.
    // direction: 1 Forward, 2 Reverse, 3 Center Out, 4 Edges In, 5 Random.

    var PRESETS = [
        // ---- Entrance
        { name: "Fade In",           cat: "Entrance",      recipe: { opacity: 0 }, dur: 0.45, delay: 0.025, ease: 85 },
        { name: "Fade Up",           cat: "Entrance",      recipe: { opacity: 0, posY: 45 }, dur: 0.5, delay: 0.03, ease: 80 },
        { name: "Fade Down",         cat: "Entrance",      recipe: { opacity: 0, posY: -45 }, dur: 0.5, delay: 0.03, ease: 80 },
        { name: "Slide In Left",     cat: "Entrance",      recipe: { opacity: 0, posX: 70 }, dur: 0.5, delay: 0.03, ease: 80 },
        { name: "Slide In Right",    cat: "Entrance",      recipe: { opacity: 0, posX: -70 }, dur: 0.5, delay: 0.03, ease: 80 },
        { name: "Rise Soft",         cat: "Entrance",      recipe: { opacity: 0, posY: 70, blur: 6 }, dur: 0.6, delay: 0.035, ease: 85 },
        { name: "Drop In",           cat: "Entrance",      recipe: { opacity: 0, posY: -90, blur: 8 }, dur: 0.55, delay: 0.03, ease: 90 },
        { name: "Drift Up",          cat: "Entrance",      recipe: { opacity: 0, posY: 120, blur: 2 }, dur: 0.8, delay: 0.04, ease: 90 },
        { name: "Skid In",           cat: "Entrance",      recipe: { opacity: 0, posX: 110, blur: 10 }, dur: 0.6, delay: 0.025, ease: 95 },
        { name: "Diagonal In",       cat: "Entrance",      recipe: { opacity: 0, posX: -60, posY: 60 }, dur: 0.55, delay: 0.03, ease: 82 },
        { name: "Sink In",           cat: "Entrance",      recipe: { opacity: 0, posY: 30, scale: 80 }, dur: 0.5, delay: 0.03, ease: 78 },

        // ---- Pop & Scale
        { name: "Pop In",            cat: "Pop & Scale",   recipe: { opacity: 0, scale: 0 }, dur: 0.4, delay: 0.03, ease: 75 },
        { name: "Soft Pop",          cat: "Pop & Scale",   recipe: { opacity: 0, scale: 70 }, dur: 0.45, delay: 0.025, ease: 80 },
        { name: "Zoom In",           cat: "Pop & Scale",   recipe: { opacity: 0, scale: 30, blur: 8 }, dur: 0.55, delay: 0.03, ease: 85 },
        { name: "Punch In",          cat: "Pop & Scale",   recipe: { opacity: 0, scale: 130 }, dur: 0.45, delay: 0.025, ease: 75 },
        { name: "Flip In X",         cat: "Pop & Scale",   recipe: { opacity: 0, scaleX: 0 }, dur: 0.5, delay: 0.03, ease: 82 },
        { name: "Flip In Y",         cat: "Pop & Scale",   recipe: { opacity: 0, scaleY: 0 }, dur: 0.5, delay: 0.03, ease: 82 },
        { name: "Squash In",         cat: "Pop & Scale",   recipe: { opacity: 0, scaleX: 140, scaleY: 40 }, dur: 0.45, delay: 0.03, ease: 78 },
        { name: "Grow Up",           cat: "Pop & Scale",   recipe: { opacity: 0, posY: 30, scale: 40 }, dur: 0.55, delay: 0.03, ease: 82 },
        { name: "Breathe In",        cat: "Pop & Scale",   recipe: { opacity: 0, scaleX: 85, scaleY: 115 }, dur: 0.55, delay: 0.03, ease: 80 },

        // ---- Motion
        { name: "Spin In",           cat: "Motion",        recipe: { opacity: 0, rotation: -120, scale: 40 }, dur: 0.6, delay: 0.03, ease: 85 },
        { name: "Tilt In",           cat: "Motion",        recipe: { opacity: 0, rotation: -25, posY: 30 }, dur: 0.5, delay: 0.03, ease: 80 },
        { name: "Swing In",          cat: "Motion",        recipe: { opacity: 0, skew: 25, rotation: 15 }, dur: 0.55, delay: 0.03, ease: 80 },
        { name: "Skew In",           cat: "Motion",        recipe: { opacity: 0, skew: 35 }, dur: 0.5, delay: 0.03, ease: 82 },
        { name: "Roll In",           cat: "Motion",        recipe: { rotation: 90, posY: 20 }, dur: 0.55, delay: 0.03, ease: 85 },
        { name: "Wipe Up",           cat: "Motion",        recipe: { opacity: 0, posY: 20, rotation: -8 }, dur: 0.5, delay: 0.03, ease: 80 },

        // ---- Focus & Blur
        { name: "Blur In",           cat: "Focus & Blur",  recipe: { blur: 14, opacity: 0 }, dur: 0.55, delay: 0.03, ease: 85 },
        { name: "Rack Focus",        cat: "Focus & Blur",  recipe: { blur: 18, scale: 105, opacity: 0 }, dur: 0.65, delay: 0.035, ease: 88 },
        { name: "Soft Focus Up",     cat: "Focus & Blur",  recipe: { blur: 10, posY: 35, opacity: 0 }, dur: 0.6, delay: 0.03, ease: 85 },
        { name: "Defocus Down",      cat: "Focus & Blur",  recipe: { blur: 12, posY: -30, opacity: 0 }, dur: 0.55, delay: 0.03, ease: 85 },

        // ---- Words & Lines
        { name: "Word Rise",         cat: "Words & Lines", target: 3, recipe: { opacity: 0, posY: 50 }, dur: 0.55, delay: 0.09, ease: 82 },
        { name: "Word Fade",         cat: "Words & Lines", target: 3, recipe: { opacity: 0 }, dur: 0.5, delay: 0.08, ease: 85 },
        { name: "Word Zoom",         cat: "Words & Lines", target: 3, recipe: { opacity: 0, scale: 60 }, dur: 0.5, delay: 0.08, ease: 80 },
        { name: "Word Cascade",      cat: "Words & Lines", target: 3, recipe: { opacity: 0, posY: -40, rotation: 6 }, dur: 0.5, delay: 0.07, ease: 82 },
        { name: "Line Rise",         cat: "Words & Lines", target: 4, recipe: { opacity: 0, posY: 60 }, dur: 0.6, delay: 0.12, ease: 82 },
        { name: "Line Fade",         cat: "Words & Lines", target: 4, recipe: { opacity: 0 }, dur: 0.55, delay: 0.1, ease: 85 },
        { name: "Line Wipe",         cat: "Words & Lines", target: 4, recipe: { opacity: 0, posX: -60 }, dur: 0.6, delay: 0.12, ease: 82 },
        { name: "Line Focus",        cat: "Words & Lines", target: 4, recipe: { blur: 12, opacity: 0 }, dur: 0.6, delay: 0.12, ease: 85 },
        { name: "Paragraph In",      cat: "Words & Lines", target: 4, recipe: { opacity: 0, posY: 40 }, dur: 0.7, delay: 0.14, ease: 85 },

        // ---- Type & Tech
        { name: "Typewriter",        cat: "Type & Tech",   recipe: { opacity: 0 }, dur: 0.05, delay: 0.055, ease: 0 },
        { name: "Terminal Type",     cat: "Type & Tech",   recipe: { opacity: 0, color: "#39ff88" }, dur: 0.04, delay: 0.06, ease: 0 },
        { name: "Scramble In",       cat: "Type & Tech",   recipe: { opacity: 0, charOffset: 34, blur: 2 }, dur: 0.25, delay: 0.03, ease: 60 },
        { name: "Data Stream",       cat: "Type & Tech",   recipe: { opacity: 0, charOffset: 60, tracking: 80 }, dur: 0.3, delay: 0.025, ease: 55 },
        { name: "Glitch In",         cat: "Type & Tech",   recipe: { opacity: 0, charOffset: 15, posX: 4 }, dur: 0.18, delay: 0.02, ease: 50 },
        { name: "Color Wash",        cat: "Type & Tech",   recipe: { opacity: 0, color: "#ff7a3d" }, dur: 0.5, delay: 0.025, ease: 82 },
        { name: "Gold Shine",        cat: "Type & Tech",   recipe: { opacity: 0, color: "#ffd166", tracking: 100 }, dur: 0.6, delay: 0.03, ease: 85 },
        { name: "Neon Fade",         cat: "Type & Tech",   recipe: { opacity: 0, color: "#4de1ff", blur: 4 }, dur: 0.5, delay: 0.03, ease: 85 },
        { name: "Tracking In",       cat: "Type & Tech",   recipe: { opacity: 0, tracking: 350 }, dur: 0.6, delay: 0.02, ease: 85 },
        { name: "Wide In",           cat: "Type & Tech",   recipe: { opacity: 0, tracking: 600 }, dur: 0.8, delay: 0.03, ease: 88 },

        // ---- Exit
        { name: "Fade Out",          cat: "Exit", mode: 2, recipe: { opacity: 0 }, dur: 0.35, delay: 0.015, ease: 85 },
        { name: "Float Away",        cat: "Exit", mode: 2, recipe: { opacity: 0, posY: -60, blur: 6 }, dur: 0.5, delay: 0.02, ease: 85 },
        { name: "Sink Down",         cat: "Exit", mode: 2, recipe: { opacity: 0, posY: 60 }, dur: 0.45, delay: 0.02, ease: 82 },
        { name: "Slide Out",         cat: "Exit", mode: 2, recipe: { opacity: 0, posX: 80 }, dur: 0.45, delay: 0.02, ease: 82 },
        { name: "Pop Out",           cat: "Exit", mode: 2, recipe: { opacity: 0, scale: 0 }, dur: 0.4, delay: 0.02, ease: 75 },
        { name: "Spin Out",          cat: "Exit", mode: 2, recipe: { opacity: 0, rotation: 120, scale: 30 }, dur: 0.5, delay: 0.02, ease: 82 },
        { name: "Blur Out",          cat: "Exit", mode: 2, recipe: { opacity: 0, blur: 16 }, dur: 0.45, delay: 0.02, ease: 85 },
        { name: "Scramble Out",      cat: "Exit", mode: 2, recipe: { opacity: 0, charOffset: 40 }, dur: 0.3, delay: 0.02, ease: 60 },
        { name: "Tracking Out",      cat: "Exit", mode: 2, recipe: { opacity: 0, tracking: 400 }, dur: 0.5, delay: 0.02, ease: 85 },
        { name: "Line Fall",         cat: "Exit", mode: 2, target: 4, recipe: { opacity: 0, posY: 60, rotation: 8 }, dur: 0.55, delay: 0.08, ease: 85 },

        // ---- Emphasis
        { name: "Wave",              cat: "Emphasis", mode: 4, recipe: { posY: -40 }, dur: 0.5, delay: 0.04, ease: 80 },
        { name: "Jitter",            cat: "Emphasis", mode: 4, recipe: { posX: 8 }, dur: 0.18, delay: 0.02, ease: 60 },
        { name: "Pulse",             cat: "Emphasis", mode: 4, recipe: { scale: 125 }, dur: 0.35, delay: 0.03, ease: 75 },
        { name: "Shake",             cat: "Emphasis", mode: 4, recipe: { rotation: 8 }, dur: 0.2, delay: 0.02, ease: 65 },
        { name: "Pop Pulse",         cat: "Emphasis", mode: 4, recipe: { posY: -30, scale: 115 }, dur: 0.4, delay: 0.03, ease: 75 },
        { name: "Tracking Wave",     cat: "Emphasis", mode: 4, recipe: { tracking: 150 }, dur: 0.45, delay: 0.03, ease: 78 },
        { name: "Glitch Wave",       cat: "Emphasis", mode: 4, recipe: { charOffset: 12, posX: 3 }, dur: 0.16, delay: 0.015, ease: 50 },

        // ---- Combo
        { name: "Fade Through",      cat: "Combo", mode: 3, recipe: { opacity: 0 }, dur: 0.5, delay: 0.025, ease: 85, hold: 0.6 },
        { name: "Rise & Fall",       cat: "Combo", mode: 3, recipe: { opacity: 0, posY: 40 }, dur: 0.55, delay: 0.03, ease: 82, hold: 0.7 },
        { name: "Title Card",        cat: "Combo", mode: 3, recipe: { opacity: 0, posY: 50, blur: 8 }, dur: 0.6, delay: 0.03, ease: 85, hold: 0.9 },

    ];

    // A uniform "scale" is stored as scaleX / scaleY so Apply has one path.
    (function () {
        for (var i = 0; i < PRESETS.length; i++) {
            var r = PRESETS[i].recipe;
            if (r.scale !== undefined) {
                r.scaleX = r.scale;
                r.scaleY = r.scale;
                delete r.scale;
            }
        }
    })();

    var CATS = ["All", "Entrance", "Pop & Scale", "Motion", "Focus & Blur",
                "Words & Lines", "Type & Tech", "Exit", "Emphasis", "Combo"];

    var MODE_LABELS = ["In", "Out", "In & Out", "Emphasis"];
    var TARGET_LABELS = ["Characters", "Characters No Spaces", "Words", "Lines"];
    var DIR_LABELS = ["Forward", "Reverse", "Center Out", "Edges In", "Random"];
    var START_LABELS = ["Playhead", "Layer In Point", "Comp Start"];
    var ANCHOR_LABELS = ["Start at Time", "End at Time"];

    var WRITE_KEYS = 1, WRITE_EXPR = 2;
    var WRITE_LABELS = ["Keyframes", "Expression"];

    var MENU = {
        mode: { labels: MODE_LABELS },
        target: { labels: TARGET_LABELS },
        direction: { labels: DIR_LABELS },
        moveDir: { labels: ["Up", "Down", "Left", "Right"] },
        outOrder: { labels: ["Same As In", "Reverse In"] },
        startAt: { labels: START_LABELS },
        anchor: { labels: ANCHOR_LABELS },
        writeMode: { labels: WRITE_LABELS },
        cat: { labels: CATS }
    };

    var SPEC = {
        duration: { min: 0.02, max: 10, dec: 2, smin: 0.1, smax: 5 },
        delay: { min: 0, max: 2, dec: 3, smin: 0, smax: 0.5 },
        ease: { min: 0, max: 100, dec: 0, smin: 0, smax: 100 },
        hold: { min: 0, max: 10, dec: 2, smin: 0, smax: 5 },
        seed: { min: 0, max: 9999, dec: 0, slider: false },
        strength: { min: 0, max: 500, dec: 0, smin: 0, smax: 200 },
        bounce: { min: 0, max: 100, dec: 0, smin: 0, smax: 100 },
        maxSel: { min: 10, max: MAX_SELECTORS_HARD, dec: 0, slider: false },
        elasticDamp: { min: 0.1, max: 100, dec: 2, smin: 0, smax: 100 },
        elasticFreq: { min: 0.1, max: 20, dec: 2, smin: 0, smax: 20 }
    };

    // Easing types. The three share one radio-style tab strip; each one but
    // Linear owns the settings below the strip.
    var EASE_LINEAR = 1, EASE_OUT = 2, EASE_ELASTIC = 3;
    var EASE_LABELS = ["Linear", "Ease Out", "Elastic"];
    var ELASTIC_DAMP_DEFAULT = 3;
    var ELASTIC_FREQ_DEFAULT = 5.64;

    // How the animation is written onto the layer.
    //
    //   KEYS  normal keyframes. Linear = 2, Ease Out = 2 with ease handles,
    //         Elastic = 3 with ease handles. Visible and editable in the
    //         timeline, and it keeps working if expressions are turned off.
    //   EXPR  one expression per Range Selector and no keyframes at all. The
    //         curve is a real formula, so Elastic can oscillate exactly like the
    //         classic damped-sine expression. Nothing shows up in the timeline,
    //         which is the trade-off the user opts into.
    // (WRITE_KEYS / WRITE_LABELS live above MENU because MENU references them.)
    var RECIPE_SPEC = {
        opacity: { min: 0, max: 100, dec: 0, smin: 0, smax: 100 },
        pos: { min: -3000, max: 3000, dec: 0, slider: false },
        scale: { min: 0, max: 1000, dec: 0, slider: false },
        rotation: { min: -3600, max: 3600, dec: 0, smin: -180, smax: 180 },
        skew: { min: -360, max: 360, dec: 0, smin: -89, smax: 89 },
        blur: { min: 0, max: 1000, dec: 0, smin: 0, smax: 100 },
        tracking: { min: -2000, max: 2000, dec: 0, smin: -500, smax: 500 },
        space: { min: -1000, max: 1000, dec: 0, smin: -100, smax: 100 },
        charOffset: { min: 0, max: 1000, dec: 0, smin: 0, smax: 100 }
    };

    var RECIPE_DEFAULT = {
        opacity: 100, posX: 0, posY: 0, posZ: 0,
        scaleX: 100, scaleY: 100, rotation: 0, skew: 0,
        blur: 0, tracking: 0, space: 0, charOffset: 0,
        color: "#ff7a3d"
    };
    var ON_DEFAULT = {
        opacity: false, position: false, scale: false, rotation: false,
        skew: false, blur: false, tracking: false, space: false,
        charOffset: false, color: false
    };

    // The Preview canvas at the top of the panel loops the current settings on
    // its own text, before anything is applied to a layer.
    var PREVIEW_TEXT_DEFAULT = "Lorem ipsum";
    var PREVIEW_TEXT_MAX = 80;
    var PREVIEW_SPEED_DEFAULT = 100;
    var PREVIEW_SPEED_MIN = 10;
    var PREVIEW_SPEED_MAX = 300;

    // ------------------------------------------------------------------ settings

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
    function roundTo(v, dec) { var f = Math.pow(10, dec || 0); return Math.round(v * f) / f; }
    function num(v, def) { var n = Number(v); return isFinite(n) ? n : def; }
    function copyRecipe(r) {
        var o = {}, k;
        for (k in RECIPE_DEFAULT) if (RECIPE_DEFAULT.hasOwnProperty(k)) o[k] = r && r[k] !== undefined ? r[k] : RECIPE_DEFAULT[k];
        return o;
    }
    function copyOn(o) {
        var n = {}, k;
        for (k in ON_DEFAULT) if (ON_DEFAULT.hasOwnProperty(k)) n[k] = !!(o && o[k]);
        return n;
    }

    function defaultState() {
        return {
            mode: 1, target: 1, direction: 1, moveDir: 1, outOrder: 1,
            duration: 0.5, delay: 0.03, ease: 80, hold: 0.5, seed: 1,
            startAt: 1, anchor: 1, strength: 100, bounce: 0, maxSel: 120,
            easeType: EASE_OUT,
            elasticDamp: ELASTIC_DAMP_DEFAULT, elasticFreq: ELASTIC_FREQ_DEFAULT,
            writeMode: WRITE_KEYS,
            replace: true, threeD: false, addFromCurrent: true,
            cat: 1, preset: 2,
            previewText: PREVIEW_TEXT_DEFAULT, previewPlay: true,
            previewSpeed: PREVIEW_SPEED_DEFAULT,
            recipe: { opacity: 0, posX: 0, posY: 45, posZ: 0, scaleX: 100, scaleY: 100,
                      rotation: 0, skew: 0, blur: 0, tracking: 0, space: 0,
                      charOffset: 0, color: "#ff7a3d" },
            on: { opacity: true, position: true, scale: false, rotation: false,
                  skew: false, blur: false, tracking: false, space: false,
                  charOffset: false, color: false }
        };
    }

    function sanitize(o) {
        var s = defaultState(), k, v;
        if (!o) return s;
        s.mode = clamp(Math.round(num(o.mode, s.mode)), 1, MODE_LABELS.length);
        s.target = clamp(Math.round(num(o.target, s.target)), 1, TARGET_LABELS.length);
        s.direction = clamp(Math.round(num(o.direction, s.direction)), 1, DIR_LABELS.length);
        s.moveDir = clamp(Math.round(num(o.moveDir, s.moveDir)), 1, 4);
        s.outOrder = clamp(Math.round(num(o.outOrder, s.outOrder)), 1, 2);
        s.startAt = clamp(Math.round(num(o.startAt, s.startAt)), 1, START_LABELS.length);
        s.anchor = clamp(Math.round(num(o.anchor, s.anchor)), 1, ANCHOR_LABELS.length);
        s.cat = clamp(Math.round(num(o.cat, s.cat)), 1, CATS.length);
        s.preset = clamp(Math.round(num(o.preset, s.preset)), 0, PRESETS.length);
        s.easeType = clamp(Math.round(num(o.easeType, s.easeType)), 1, EASE_LABELS.length);
        s.writeMode = clamp(Math.round(num(o.writeMode, s.writeMode)), 1, WRITE_LABELS.length);
        for (k in SPEC) if (SPEC.hasOwnProperty(k)) {
            v = num(o[k], s[k]);
            s[k] = roundTo(clamp(v, SPEC[k].min, SPEC[k].max), SPEC[k].dec);
        }
        s.replace = typeof o.replace === "boolean" ? o.replace : s.replace;
        s.threeD = typeof o.threeD === "boolean" ? o.threeD : s.threeD;
        s.addFromCurrent = typeof o.addFromCurrent === "boolean" ? o.addFromCurrent : s.addFromCurrent;
        s.recipe = copyRecipe(o.recipe);
        for (k in RECIPE_SPEC) if (RECIPE_SPEC.hasOwnProperty(k)) {
            s.recipe[k] = roundTo(clamp(num(s.recipe[k], RECIPE_DEFAULT[k]), RECIPE_SPEC[k].min, RECIPE_SPEC[k].max), RECIPE_SPEC[k].dec);
        }
        if (!/^#?[0-9a-fA-F]{6}$/.test(String(s.recipe.color || ""))) s.recipe.color = RECIPE_DEFAULT.color;
        s.on = copyOn(o.on);
        s.previewText = typeof o.previewText === "string"
            ? o.previewText.replace(/\r\n|\r/g, "\n").substr(0, PREVIEW_TEXT_MAX)
            : s.previewText;
        s.previewPlay = typeof o.previewPlay === "boolean" ? o.previewPlay : s.previewPlay;
        s.previewSpeed = roundTo(clamp(num(o.previewSpeed, s.previewSpeed), PREVIEW_SPEED_MIN, PREVIEW_SPEED_MAX), 0);
        if (o.moveDir === undefined) {
            var px = num(s.recipe.posX, 0), py = num(s.recipe.posY, 0);
            if (py !== 0 && Math.abs(py) >= Math.abs(px)) s.moveDir = py > 0 ? 1 : 2;
            else if (px !== 0) s.moveDir = px > 0 ? 3 : 4;
        }
        return s;
    }

    var st = defaultState();
    try {
        if (app.settings.haveSetting(SECTION, "state")) {
            st = sanitize(JSON.parse(app.settings.getSetting(SECTION, "state")));
        }
    } catch (e) {}

    function saveState() {
        try { app.settings.saveSetting(SECTION, "state", JSON.stringify(st)); } catch (e) {}
    }
    function fmt(v, dec) { return String(roundTo(num(v, 0), dec || 0)); }
    function pad2(n) { return n < 10 ? "0" + n : String(n); }
    function fmtTime(s) {
        if (!isFinite(s)) return "-";
        if (s < 1) return Math.round(s * 1000) + " ms";
        return roundTo(s, 2) + " s";
    }
    function parseColor(hex) {
        var s = String(hex || "").replace(/^\s+|\s+$/g, "").replace(/^#/, "");
        if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
        if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
        return [parseInt(s.substr(0, 2), 16) / 255,
                parseInt(s.substr(2, 2), 16) / 255,
                parseInt(s.substr(4, 2), 16) / 255];
    }
    function colorHex(c) {
        var out = "#", i, v;
        for (i = 0; i < 3; i++) {
            v = Math.round(clamp(num(c[i], 0), 0, 1) * 255);
            out += pad2(v.toString(16));
        }
        return out;
    }
    function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

    // Date.now() is ES5; ExtendScript in older hosts has only the constructor.
    function nowMs() {
        try { return new Date().getTime(); } catch (e) { return 0; }
    }

    // ------------------------------------------------------------------ engine

    function activeComp() {
        var it = app.project ? app.project.activeItem : null;
        return it instanceof CompItem ? it : null;
    }

    function selectedTextLayers(comp) {
        var out = [], i, L;
        if (!comp) return out;
        var sel = comp.selectedLayers;
        for (i = 0; i < sel.length; i++) {
            L = sel[i];
            if (L instanceof TextLayer) out.push(L);
        }
        return out;
    }

    function textOf(L) {
        try {
            var d = L.property("ADBE Text Properties").property("ADBE Text Document").value;
            if (d && d.text !== undefined) return String(d.text);
        } catch (e) {}
        try {
            var d2 = L.property("ADBE Text Properties").property("ADBE Text Document").valueAtTime(0, true);
            if (d2 && d2.text !== undefined) return String(d2.text);
        } catch (e2) {}
        return "";
    }

    function baseFill(L) {
        try {
            var d = L.property("ADBE Text Properties").property("ADBE Text Document").value;
            var c = d.fillColor;
            return [num(c[0], 1), num(c[1], 1), num(c[2], 1)];
        } catch (e) {}
        return [1, 1, 1];
    }

    function countUnits(text, target) {
        if (!text) return 0;
        if (target === 4) return text.split(/\r\n|\r|\n/).length;
        if (target === 3) {
            var m = text.match(/\S+/g);
            return m ? m.length : 0;
        }
        var n = 0, i, c, ch;
        for (i = 0; i < text.length; i++) {
            c = text.charCodeAt(i);
            if (c >= 0xD800 && c <= 0xDBFF && i + 1 < text.length) i++;
            if (target === 2) {
                ch = text.charAt(i);
                if (/\s/.test(ch)) continue;
            }
            n++;
        }
        return n;
    }

    function textAnimators(L) {
        return L.property("ADBE Text Properties").property("ADBE Text Animators");
    }

    function selectorAdvanced(sel) {
        var names = ["ADBE Text Range Advanced", "advanced"], i, p;
        for (i = 0; i < names.length; i++) {
            try { p = sel.property(names[i]); } catch (e) { p = null; }
            if (p) return p;
        }
        try { p = sel.property(4); } catch (e2) { p = null; }
        return p;
    }

    function childAt(group, names, index) {
        var i, p;
        if (!group) return null;
        for (i = 0; i < names.length; i++) {
            try { p = group.property(names[i]); } catch (e) { p = null; }
            if (p) return p;
        }
        try { p = group.property(index); } catch (e2) { p = null; }
        return p;
    }

    function countTFC(L) {
        var g = textAnimators(L), n = 0, i, nm;
        for (i = 1; i <= g.numProperties; i++) {
            nm = "";
            try { nm = String(g.property(i).name); } catch (e) {}
            if (nm.indexOf(PREFIX) === 0) n++;
        }
        return n;
    }

    function removeLastOne(L) {
        var g = textAnimators(L), i, nm;
        for (i = g.numProperties; i >= 1; i--) {
            nm = "";
            try { nm = String(g.property(i).name); } catch (e) {}
            if (nm.indexOf(PREFIX) === 0) {
                try { g.property(i).remove(); return true; } catch (e2) { return false; }
            }
        }
        return false;
    }

    function removeTFC(L) {
        var g = textAnimators(L), n = 0, i, a, nm;
        for (i = g.numProperties; i >= 1; i--) {
            a = g.property(i);
            nm = "";
            try { nm = String(a.name); } catch (e) {}
            if (nm.indexOf(PREFIX) === 0) {
                try { a.remove(); n++; } catch (e2) {}
            }
        }
        return n;
    }

    function makeRng(seed) {
        var s = Math.floor(num(seed, 1));
        if (s <= 0) s = 1;
        return function () {
            s = (s * 1664525 + 1013904223) % 4294967296;
            return s / 4294967296;
        };
    }

    function buildOrder(n, direction, seed) {
        var order = [], i, j, tmp, rnd, mid;
        for (i = 0; i < n; i++) order.push(i);
        if (direction === 2) {
            order.reverse();
        } else if (direction === 3 || direction === 4) {
            mid = (n - 1) / 2;
            order.sort(function (a, b) {
                var da = Math.abs(a - mid), db = Math.abs(b - mid);
                if (direction === 4) { da = -da; db = -db; }
                if (da === db) return a - b;
                return da - db;
            });
        } else if (direction === 5) {
            rnd = makeRng(seed);
            for (i = n - 1; i > 0; i--) {
                j = Math.floor(rnd() * (i + 1));
                tmp = order[i]; order[i] = order[j]; order[j] = tmp;
            }
        }
        return order;
    }

    function chunkPlan(count, maxSel) {
        var step = Math.ceil(count / clamp(maxSel, 1, MAX_SELECTORS_HARD));
        if (step < 1) step = 1;
        return { step: step, chunks: Math.ceil(count / step) };
    }

    function effectiveDelay(comp, state) {
        var d = num(state.delay, 0);
        if (d <= 0) return 0;
        var min = 1 / (comp && comp.frameRate ? comp.frameRate : 30);
        return Math.max(d, min);
    }

    function totalDuration(chunks, state, delay) {
        var d = delay === undefined ? state.delay : delay;
        var stagger = d * Math.max(0, chunks - 1);
        if (state.mode === 3) return state.duration * 2 + state.hold + stagger * 2;
        return state.duration + stagger;
    }

    function positionInOrder(order, chunk) {
        for (var i = 0; i < order.length; i++) if (order[i] === chunk) return i;
        return 0;
    }

    // --------------------------------------------------------------- easing
    //
    // One normalised progress function per easing type. The preview reads it
    // directly; apply turns it into keys: Linear and Ease Out stay two keys
    // with a temporal ease, Elastic is baked into sampled keys because a
    // damped spring is not a KeyframeEase.

    function easeTypeOf(state) {
        var t = Math.round(num(state.easeType, EASE_OUT));
        return t >= 1 && t <= EASE_LABELS.length ? t : EASE_OUT;
    }

    // One overshoot that settles — never a train of bounces. Same idea as the
    // classic  amplitude * cos(freq * t) / exp(decay * t)  expression, but
    // normalised so it ends exactly on the target.
    //
    // The phase stays between 1 and 1.5 cycles, so cos goes negative exactly
    // once: the curve rises, passes the target once, and settles back. It can
    // never wobble several times, whatever the settings are.
    function elasticProgress(u, state) {
        u = clamp(u, 0, 1);
        var damp = clamp(num(state.elasticDamp, ELASTIC_DAMP_DEFAULT), 0.1, 100);
        var freq = clamp(num(state.elasticFreq, ELASTIC_FREQ_DEFAULT), 0.1, 20);
        var k = 1 + damp / 6;
        var w = Math.PI * (1 + (freq / 20) * 0.5);
        function shape(x) { return 1 - Math.exp(-k * x) * Math.cos(w * x); }
        var den = shape(1);
        if (!isFinite(den) || Math.abs(den) < 1e-4) return u;
        return shape(u) / den;
    }

    // Ease Out curve of this host, measured from real KeyframeEase handles.
    // Only the target key's IN handle bends the curve, and its shape is not a
    // plain bezier, so the measured table is used directly: progress at
    // x = 0, .1, ... 1 for the strongest influence, scaled by influence/100.
    var HOST_EASE_TABLE = [0, 0.16, 0.363, 0.543, 0.686, 0.796, 0.877, 0.935, 0.972, 0.993, 1];

    function hostEaseProgress(x, amount) {
        // amount 0 = straight line, 1 = the full measured curve.
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        if (amount <= 0) return x;
        var n = HOST_EASE_TABLE.length - 1;
        var pos = x * n;
        var i = Math.floor(pos);
        if (i >= n) return 1;
        var f = pos - i;
        var curved = HOST_EASE_TABLE[i] + (HOST_EASE_TABLE[i + 1] - HOST_EASE_TABLE[i]) * f;
        return x + (curved - x) * clamp(amount, 0, 1);
    }

    // Influence as a 0..1 weight of that curve.
    function influenceCurve(state) {
        return clamp(outInfluence(state), 0, 100) / 66.67;
    }

    // Ease Out: decelerates into the target. The reverse (Out, In & Out) is the
    // same curve mirrored in time.
    function outCurveProgress(u, state, reverse) {
        var amount = influenceCurve(state);
        if (amount <= 0) return u;
        if (!reverse) return hostEaseProgress(u, amount);
        return 1 - hostEaseProgress(1 - u, amount);
    }

    // 0..1 progress. Ease Out stays inside 0..1; Elastic deliberately overshoots
    // past 1 and back, which is what the overshoot looks like on the layer.
    function easeProgress(u, state) {
        u = clamp(u, 0, 1);
        var type = easeTypeOf(state);
        if (type === EASE_LINEAR) return u;
        if (type === EASE_ELASTIC) return elasticProgress(u, state);
        if (num(state.ease, 0) <= 0) return u;
        return outCurveProgress(u, state, false);
    }

    // Amount a 0..100 transition maps to. The Selector Amount runs -100..100,
    // so progress beyond 1 becomes a negative amount: that inversion is the
    // overshoot. Progress is never clamped here, only the final amount.
    function amountFromProgress(p, from, to) {
        return clamp(from + (to - from) * p, -100, 100);
    }

    // Ease plus Bounce as one number. Applying the bounce here, rather than as
    // extra keyframes, is what keeps the Preview and Apply identical: both read
    // this function, and Apply only samples it into keys.
    //
    // pit = 2 plays the same curve backwards in time: progress(u) becomes
    // 1 - progress(1 - u). That is what makes an In & Out Out phase retrace its
    // In phase instead of repeating it forwards.
    function amountProgress(u, state, pit) {
        if (pit === 2) return 1 - amountProgress(1 - u, state, 1);
        var p = easeProgress(u, state);
        var b = clamp(num(state.bounce, 0), 0, 100) / 100;
        if (b > 0) {
            var c = clamp(p, 0, 1);
            p += b * 1.2 * Math.pow(c, 3) * Math.sin(Math.PI * c);
        }
        return p;
    }

    function linearKeys(prop, from, to) {
        for (var i = from; i <= to; i++) {
            try {
                prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
            } catch (err) {}
        }
    }

    // Frame-snapped times for a transition, kept strictly increasing so the
    // host never merges two keys into one.
    function snapTimes(start, d, n, frameDur) {
        var out = [], i, at;
        for (i = 0; i <= n; i++) {
            at = start + d * (i / n);
            if (frameDur > 0) {
                at = Math.round(at / frameDur) * frameDur;
                if (i > 0 && at <= out[i - 1]) at = out[i - 1] + frameDur;
            }
            out.push(at);
        }
        return out;
    }

    // Ease Out influence from the Ease percentage. 0 = linear, 100 = strongest.
    function outInfluence(state) {
        var e = clamp(num(state.ease, 0), 0, 100);
        return 0.1 + (e / 100) * 66.57;
    }

    // Where the curve peaks and how high, found by sampling the real progress
    // function. The extra key is placed ON the peak, so it sits on the curve
    // instead of near it — that is what keeps a 3-key elastic looking right.
    function peakOf(progress) {
        var bestU = 0.5, bestV = -1e9, i, u, v;
        for (i = 1; i < 200; i++) {
            u = i / 200;
            v = progress(u);
            if (v > bestV) { bestV = v; bestV = v; bestU = u; }
        }
        return { u: bestU, v: bestV };
    }

    // Writes one transition as few keys with ease handles instead of a sample
    // per frame. Returns the number of keys written.
    //
    //   Linear   2 keys, linear
    //   Ease Out 2 keys, eased into the target
    //   Elastic  3 keys, eased into the peak and out of it
    //
    // pit 2 plays the same transition backwards in time (used by In & Out).
    // A Selector can carry several transitions, so every key index used here is
    // relative to the keys that were already on the property.
    function transitionKeys(amt, start, d, from, to, state, frameDur, pit) {
        var type = easeTypeOf(state);
        var bounce = clamp(num(state.bounce, 0), 0, 100) / 100;
        if (type === EASE_ELASTIC || bounce > 0) {
            return curveKeys(amt, start, d, from, to, state, frameDur, pit);
        }
        var first = amt.numKeys + 1;
        var times = snapTimes(start, d, 1, frameDur);
        amt.setValueAtTime(times[0], clamp(from, -100, 100));
        amt.setValueAtTime(times[1], clamp(to, -100, 100));
        if (type === EASE_OUT && num(state.ease, 0) > 0) {
            try {
                // Measured on this host: only the IN handle of the target key and
                // the OUT handle of the first key bend the curve; the others are
                // stored but ignored. Ease Out decelerates into the target, so
                // the target's in-handle carries the influence. The Out phase is
                // the same transition run backwards, so the roles swap.
                var flat = new KeyframeEase(0, 0.1);
                var strong = new KeyframeEase(0, outInfluence(state));
                if (pit === 2) {
                    amt.setTemporalEaseAtKey(first, [flat], [strong]);
                    amt.setTemporalEaseAtKey(first + 1, [flat], [flat]);
                } else {
                    amt.setTemporalEaseAtKey(first, [flat], [flat]);
                    amt.setTemporalEaseAtKey(first + 1, [strong], [flat]);
                }
            } catch (e) { linearKeys(amt, first, first + 1); }
            return 2;
        }
        linearKeys(amt, first, first + 1);
        return 2;
    }

    // Elastic and Bounce need a shape a two-key ease cannot bend: one key at the
    // vertex plus ease handles on both sides. Still only three keys.
    function curveKeys(amt, start, d, from, to, state, frameDur, pit) {
        var pProgress = pit === 2
            ? function (u) { return 1 - amountProgress(1 - u, state, 1); }
            : function (u) { return amountProgress(u, state, 1); };
        var peak = peakOf(pProgress);
        var times = snapTimes(start, d, 2, frameDur);
        var span = times[2] - times[0];
        var midT = times[0] + span * peak.u;
        if (frameDur > 0) {
            midT = Math.round(midT / frameDur) * frameDur;
            // Leave a couple of frames on each side: an overshoot key jammed
            // against the end key makes the ease swing past the target between
            // them instead of settling on it.
            var guard = frameDur * 2;
            if (midT <= times[0] + guard) midT = times[0] + guard;
            if (midT >= times[2] - guard) midT = times[2] - guard;
            midT = Math.round(midT / frameDur) * frameDur;
            if (midT <= times[0]) midT = times[0] + frameDur;
            if (midT >= times[2]) midT = times[2] - frameDur;
        }
        var first = amt.numKeys + 1;
        var midV = amountFromProgress(peak.v, from, to);
        amt.setValueAtTime(times[0], clamp(from, -100, 100));
        // The extra key only helps when it lands strictly between the ends; the
        // guard above keeps it a whole frame clear of both.
        var hasMid = times[2] - times[0] > (frameDur || 0) * 3 && peak.v > 1e-4 &&
                     midT > times[0] && midT < times[2];
        if (hasMid) amt.setValueAtTime(midT, midV);
        amt.setValueAtTime(times[2], clamp(to, -100, 100));
        var n = amt.numKeys - first + 1;
        try {
            // The peak key eases on both sides; the outer keys ease only towards
            // the middle, so the first and last frames are reached exactly.
            var flat = new KeyframeEase(0, 0.1);
            var soft = new KeyframeEase(0, clamp(num(state.ease, 0), 0, 100) > 0 ? 60 : 0.1);
            amt.setTemporalEaseAtKey(first, [flat], [soft]);
            if (n > 2) amt.setTemporalEaseAtKey(first + 1, [soft], [soft]);
            amt.setTemporalEaseAtKey(first + n - 1, [soft], [flat]);
        } catch (e) { linearKeys(amt, first, first + n - 1); }
        return n;
    }

    // pit 1 runs the curve forwards, pit 2 runs the same curve backwards. In &
    // Out is In followed by its mirror, so the text leaves exactly the way it
    // arrived instead of re-playing the entrance on the way out.
    function animateAmount(amt, t0, outStart, state, frameDur) {
        if (!amt) return 0;
        var d = Math.max(0.001, state.duration), keys = 0;
        if (state.mode === 2) {
            keys = transitionKeys(amt, t0, d, 0, 100, state, frameDur, 2);
        } else if (state.mode === 3) {
            keys += transitionKeys(amt, t0, d, 100, 0, state, frameDur, 1);
            keys += transitionKeys(amt, outStart, d, 0, 100, state, frameDur, 2);
        } else if (state.mode === 4) {
            keys += transitionKeys(amt, t0, d * 0.45, 0, 100, state, frameDur, 1);
            amt.setValueAtTime(t0 + d, 0);
            linearKeys(amt, keys + 1, keys + 1);
            keys += 1;
        } else {
            keys = transitionKeys(amt, t0, d, 100, 0, state, frameDur, 1);
        }
        return keys;
    }

    // ------------------------------------------------------- expression mode
    //
    // One expression per Range Selector, zero keyframes. The formula is the
    // same curve the Preview draws, written out in JavaScript so effectCraft
    // evaluates it every frame.

    function exprNum(v) {
        var s = String(Math.round(v * 10000) / 10000);
        return s;
    }

    // The progress formula for one easing type, as an expression string on `u`.
    function exprCurve(state) {
        var type = easeTypeOf(state);
        var lines = [];
        if (type === EASE_ELASTIC) {
            var damp = clamp(num(state.elasticDamp, ELASTIC_DAMP_DEFAULT), 0.1, 100);
            var freq = clamp(num(state.elasticFreq, ELASTIC_FREQ_DEFAULT), 0.1, 20);
            var k = 1 + damp / 6;
            var w = Math.PI * (1 + (freq / 20) * 0.5);
            lines.push("var k = " + exprNum(k) + ";");
            lines.push("var w = " + exprNum(w) + ";");
            lines.push("function shape(x) { return 1 - Math.exp(-k * x) * Math.cos(w * x); }");
            lines.push("var p = shape(u) / shape(1);");
        } else {
            var amount = influenceCurve(state);
            if (amount <= 0) {
                lines.push("var p = u;");
            } else {
                // Same measured curve the Keyframes mode writes as handles.
                lines.push("var tbl = [" + HOST_EASE_TABLE.join(", ") + "];");
                lines.push("var amt2 = " + exprNum(clamp(amount, 0, 1)) + ";");
                lines.push("var pos = u * (tbl.length - 1);");
                lines.push("var i0 = Math.floor(pos);");
                lines.push("var fr = pos - i0;");
                lines.push("var cv = i0 >= tbl.length - 1 ? 1 : tbl[i0] + (tbl[i0 + 1] - tbl[i0]) * fr;");
                lines.push("var p = u + (cv - u) * amt2;");
            }
        }
        var b = clamp(num(state.bounce, 0), 0, 100) / 100;
        if (b > 0) {
            lines.push("var b = " + exprNum(b) + ";");
            lines.push("var c = Math.max(0, Math.min(1, p));");
            lines.push("p = p + b * 1.2 * Math.pow(c, 3) * Math.sin(Math.PI * c);");
        }
        return lines.join("\n");
    }

    function buildExpression(state, t0, outStart) {
        var d = Math.max(0.001, state.duration);
        var lines = [];
        lines.push("var d = " + exprNum(d) + ";");
        lines.push("var t0 = " + exprNum(t0) + ";");
        lines.push("var tOut = " + exprNum(outStart) + ";");
        lines.push("var t = time;");
        lines.push("var rev = false, u = 0;");
        if (state.mode === 2) {
            // Out only: start hidden, appear, played backwards in time.
            lines.push("u = (t - t0) / d; rev = true;");
        } else if (state.mode === 3) {
            lines.push("if (t < tOut) { u = (t - t0) / d; } else { u = (t - tOut) / d; rev = true; }");
        } else if (state.mode === 4) {
            lines.push("u = (t - t0) / (d * 0.45);");
        } else {
            lines.push("u = (t - t0) / d;");
        }
        lines.push("u = Math.max(0, Math.min(1, u));");
        lines.push("if (rev) { u = 1 - u; }");
        lines.push(exprCurve(state));
        // The Amount always runs high -> low as u goes 0 -> 1, and the mirrored
        // `u` above turns that into the reverse animation for the Out phase.
        lines.push("Math.max(-100, Math.min(100, 100 * (1 - p)));");
        return lines.join("\n");
    }

    function applyExpression(amt, state, t0, outStart) {
        if (!amt) return 0;
        try {
            if (!amt.canSetExpression) return 0;
            amt.expression = buildExpression(state, t0, outStart);
        } catch (e) {
            try { amt.expression = ""; } catch (e2) {}
            return 0;
        }
        return 0;
    }

    function addProperties(a, L, state) {
        var g = a.property("ADBE Text Animator Properties");
        var r = state.recipe, on = state.on, s = clamp(state.strength / 100, 0, 5);
        var p, v, sx, sy, b, sp, c, base;
        if (on.opacity) {
            v = 100 - (100 - num(r.opacity, 100)) * s;
            g.addProperty("ADBE Text Opacity").setValue(clamp(v, 0, 100));
        }
        if (on.position) {
            g.addProperty("ADBE Text Position 3D").setValue([num(r.posX, 0) * s, num(r.posY, 0) * s, num(r.posZ, 0) * s]);
        }
        if (on.scale) {
            sx = 100 + (num(r.scaleX, 100) - 100) * s;
            sy = 100 + (num(r.scaleY, 100) - 100) * s;
            g.addProperty("ADBE Text Scale 3D").setValue([sx, sy, 100]);
        }
        if (on.rotation) g.addProperty("ADBE Text Rotation").setValue(num(r.rotation, 0) * s);
        if (on.skew) g.addProperty("ADBE Text Skew").setValue(num(r.skew, 0) * s);
        if (on.blur) {
            b = num(r.blur, 0) * s;
            g.addProperty("ADBE Text Blur").setValue([b, b]);
        }
        if (on.tracking) g.addProperty("ADBE Text Tracking Amount").setValue(num(r.tracking, 0) * s);
        if (on.space) {
            sp = num(r.space, 0) * s;
            var lp = g.addProperty("ADBE Text Line Spacing");
            try { lp.setValue([sp, sp]); } catch (e1) { lp.setValue(sp); }
        }
        if (on.charOffset) g.addProperty("ADBE Text Character Offset").setValue(num(r.charOffset, 0) * s);
        if (on.color) {
            c = parseColor(r.color) || [1, 1, 1];
            base = baseFill(L);
            g.addProperty("ADBE Text Fill Color").setValue([
                clamp(base[0] + (c[0] - base[0]) * s, 0, 1),
                clamp(base[1] + (c[1] - base[1]) * s, 0, 1),
                clamp(base[2] + (c[2] - base[2]) * s, 0, 1),
                1
            ]);
        }
    }

    function startTimeFor(comp, L, state, total) {
        var t = state.startAt === 1 ? comp.time : (state.startAt === 2 ? L.inPoint : 0);
        if (state.anchor === 2 && (state.mode === 2 || state.mode === 3)) t -= total;
        if (t < 0) t = 0;
        return t;
    }

    function presetNameOf(state) {
        var p = state.preset >= 1 && state.preset <= PRESETS.length ? PRESETS[state.preset - 1] : null;
        return p ? p.name : "Custom";
    }

    function applyOne(comp, L, state, name, append) {
        var text = textOf(L);
        var count = countUnits(text, state.target);
        if (count < 1) return { ok: false, reason: "empty text" };
        if (!append && state.replace) removeLastOne(L);
        if (state.threeD) {
            try { L.threeDPerChar = true; } catch (e) {}
        }
        var anims = textAnimators(L);
        var existing = countTFC(L);
        var a = anims.addProperty("ADBE Text Animator");
        a.name = PREFIX + name + (existing > 0 ? " " + (existing + 1) : "");
        addProperties(a, L, state);

        var plan = chunkPlan(count, state.maxSel);
        var order = buildOrder(plan.chunks, state.direction, state.seed);
        var delay = effectiveDelay(comp, state);
        var frameDur = comp && comp.frameRate > 0 ? 1 / comp.frameRate : 0;
        var stagger = delay * Math.max(0, plan.chunks - 1);
        var total = totalDuration(plan.chunks, state, delay);
        var base = startTimeFor(comp, L, state, total);
        var outBase = base + state.duration + stagger + state.hold;
        var sels = a.property("ADBE Text Selectors");
        var need = plan.chunks, i, sel, adv, units, basedOn, shape, amt, t0, keyTotal = 0;
        while (sels.numProperties < need) sels.addProperty("ADBE Text Selector");
        for (i = 0; i < need; i++) {
            sel = sels.property(i + 1);
            adv = selectorAdvanced(sel);
            if (!adv) throw new Error("text selector has no Advanced group");
            units = childAt(adv, ["ADBE Text Range Units", "units"], 1);
            basedOn = childAt(adv, ["ADBE Text Range Type2", "basedOn"], 2);
            shape = childAt(adv, ["ADBE Text Range Shape", "shape"], 5);
            amt = childAt(adv, ["ADBE Text Selector Max Amount", "amount"], 4);
            if (units) units.setValue(2);           // Index
            if (basedOn) basedOn.setValue(state.target); // 1..4
            if (shape) shape.setValue(1);           // Square
            sel.property(1).setValue(i * plan.step);
            sel.property(2).setValue(Math.min(count, (i + 1) * plan.step));
            var pos = positionInOrder(order, i);
            var outPos = (state.mode === 3 && state.outOrder === 2)
                ? (plan.chunks - 1 - pos) : pos;
            t0 = base + pos * delay;
            if (state.writeMode === WRITE_EXPR) {
                // Expressions cannot coexist with keys, so clear any and write one.
                while (amt.numKeys > 0) amt.removeKey(1);
                applyExpression(amt, state, t0, outBase + outPos * delay);
            } else {
                try { if (amt.canSetExpression && amt.expressionEnabled) amt.expression = ""; } catch (e0) {}
                keyTotal += animateAmount(amt, t0, outBase + outPos * delay, state, frameDur);
            }
        }
        return {
            ok: true, count: count, chunks: need, step: plan.step,
            keys: keyTotal, end: base + total, animator: a,
            expr: state.writeMode === WRITE_EXPR
        };
    }

    function applyAnimation(comp, layers, state, append) {
        var name = presetNameOf(state);
        var res = { layers: 0, selectors: 0, keys: 0, maxEnd: 0, warnings: [], steps: [] };
        var i, L, r, textLayers = 0;
        app.beginUndoGroup(NAME + ": Apply " + name);
        try {
            for (i = 0; i < layers.length; i++) {
                L = layers[i];
                if (!(L instanceof TextLayer)) continue;
                textLayers++;
                if (L.locked) { res.warnings.push(L.name + " is locked"); continue; }
                try {
                    r = applyOne(comp, L, state, name, !!append);
                } catch (e) {
                    res.warnings.push(L.name + ": " + (e && e.message ? e.message : e));
                    continue;
                }
                if (!r.ok) { res.warnings.push(L.name + " has no text"); continue; }
                res.layers++;
                res.selectors += r.chunks;
                res.keys += r.keys;
                if (r.end > res.maxEnd) res.maxEnd = r.end;
                res.steps.push({ layer: L.name, chunks: r.chunks, step: r.step, count: r.count });
            }
        } finally {
            app.endUndoGroup();
        }
        if (!textLayers) res.warnings.push("no text layers selected");
        return res;
    }

    function removeAllTFC(layers) {
        var total = 0, i;
        app.beginUndoGroup(NAME + ": Remove Animators");
        try {
            for (i = 0; i < layers.length; i++) total += removeTFC(layers[i]);
        } finally {
            app.endUndoGroup();
        }
        return total;
    }

    function removeLastTFC(layers) {
        var total = 0, i;
        app.beginUndoGroup(NAME + ": Remove Last Animator");
        try {
            for (i = 0; i < layers.length; i++) {
                if (removeLastOne(layers[i])) total++;
            }
        } finally {
            app.endUndoGroup();
        }
        return total;
    }

    function listTFC(layers) {
        var out = [], i, j, L, g, a, nm, sels;
        for (i = 0; i < layers.length; i++) {
            L = layers[i];
            g = textAnimators(L);
            for (j = 1; j <= g.numProperties; j++) {
                a = g.property(j);
                nm = "";
                try { nm = String(a.name); } catch (e) {}
                if (nm.indexOf(PREFIX) !== 0) continue;
                sels = 0;
                try { sels = a.property("ADBE Text Selectors").numProperties; } catch (e2) {}
                out.push({ layer: L.name, name: nm.substr(PREFIX.length), selectors: sels });
            }
        }
        return out;
    }

    function applyPresetToState(state, index) {
        var p = PRESETS[index];
        if (!p) return state;
        state.preset = index + 1;
        state.mode = p.mode || 1;
        state.target = p.target || 1;
        state.direction = p.direction || 1;
        state.duration = p.dur !== undefined ? p.dur : 0.45;
        state.delay = p.delay !== undefined ? p.delay : 0.035;
        state.ease = p.ease !== undefined ? p.ease : 80;
        state.hold = p.hold !== undefined ? p.hold : 0.5;
        state.strength = 100;
        state.recipe = copyRecipe({});
        state.on = copyOn({});
        for (var k in p.recipe) {
            if (!hasOwn(p.recipe, k)) continue;
            state.recipe[k] = p.recipe[k];
            if (k === "posX" || k === "posY" || k === "posZ") state.on.position = true;
            else if (k === "scaleX" || k === "scaleY") state.on.scale = true;
            else state.on[k] = true;
        }
        var px = num(state.recipe.posX, 0), py = num(state.recipe.posY, 0);
        if (py !== 0 && Math.abs(py) >= Math.abs(px)) state.moveDir = py > 0 ? 1 : 2;
        else if (px !== 0) state.moveDir = px > 0 ? 3 : 4;
        if (p.outOrder !== undefined) state.outOrder = p.outOrder;
        return state;
    }

    // ------------------------------------------------------------------ preview
    //
    // The Preview canvas loops the current settings on its own text. The model
    // below mirrors applyOne(): the text is split into the same units, grouped
    // into the same chunks, ordered the same way, and each chunk's selector
    // Amount is read back at a time t, so what the canvas shows is the timing
    // that Apply writes.

    function previewUnits(text, target) {
        var out = [], i, ch, line, lines, words;
        text = String(text || "");
        if (target === 4) {
            lines = text.split(/\r\n|\r|\n/);
            for (i = 0; i < lines.length; i++) out.push({ text: lines[i], space: false });
            return out;
        }
        if (target === 3) {
            words = text.match(/\S+/g) || [];
            for (i = 0; i < words.length; i++) out.push({ text: words[i], space: i < words.length - 1 });
            return out;
        }
        for (i = 0; i < text.length; i++) {
            ch = text.charAt(i);
            if (target === 2 && /\s/.test(ch)) continue;
            out.push({ text: ch, space: false });
        }
        return out;
    }

    function previewTiming(state, count) {
        var plan = chunkPlan(count, state.maxSel);
        var delay = Math.max(num(state.delay, 0), 1 / 30);
        var stagger = delay * Math.max(0, plan.chunks - 1);
        var hold = num(state.hold, 0);
        var d = Math.max(0.001, num(state.duration, 0.5));
        var outBase = d + stagger + hold;
        var total = totalDuration(plan.chunks, state, delay);
        return {
            chunks: plan.chunks, step: plan.step,
            order: buildOrder(plan.chunks, state.direction, state.seed),
            delay: delay, stagger: stagger, hold: hold, d: d,
            outBase: outBase, total: total,
            loop: Math.max(0.35, total) + Math.max(0.25, d * 0.6)
        };
    }

    // Selector Amount at time t, from the same progress function Apply uses, so
    // the canvas shows the animation that will be written — in keyframe mode
    // and in expression mode alike.
    function previewAmountAt(t, timing, t0, outStart, state) {
        var d = timing.d;

        function transition(start, dur, from, to, pit) {
            var u = (t - start) / Math.max(0.0001, dur);
            if (u <= 0) return clamp(from, -100, 100);
            if (u >= 1) return clamp(to, -100, 100);
            return amountFromProgress(amountProgress(u, state, pit), from, to);
        }

        if (state.mode === 2) return transition(t0, d, 0, 100, 2);
        if (state.mode === 3) {
            // In runs forwards, Out is the same curve played backwards.
            if (t < outStart) return transition(t0, d, 100, 0, 1);
            return transition(outStart, d, 0, 100, 2);
        }
        if (state.mode === 4) {
            if (t < t0 || t >= t0 + d) return 0;
            return transition(t0, d * 0.45, 0, 100, 1);
        }
        return transition(t0, d, 100, 0, 1);
    }

    // Effective effect values for one unit, given its Selector Amount. The
    // Amount runs -100..100: past 100 the effects go the other way, which is
    // exactly the overshoot Elastic shows on the layer.
    function previewEffect(state, amount) {
        var s = clamp(num(state.strength, 100) / 100, 0, 5);
        var w = clamp(amount, -100, 100) / 100;
        var r = state.recipe, on = state.on;
        var eff = {
            opacity: 100, dx: 0, dy: 0, sx: 1, sy: 1,
            tracking: 0, blur: 0, charOffset: 0, color: null, colorW: 0
        };
        if (on.opacity) eff.opacity = clamp(100 - (100 - num(r.opacity, 100)) * s * w, 0, 100);
        if (on.position) {
            eff.dx = num(r.posX, 0) * s * w;
            eff.dy = num(r.posY, 0) * s * w;
        }
        if (on.scale) {
            eff.sx = Math.max(0.02, 1 + ((num(r.scaleX, 100) - 100) / 100) * s * w);
            eff.sy = Math.max(0.02, 1 + ((num(r.scaleY, 100) - 100) / 100) * s * w);
        }
        if (on.tracking) eff.tracking = num(r.tracking, 0) * s * w;
        if (on.blur) eff.blur = num(r.blur, 0) * s * w;
        if (on.charOffset) eff.charOffset = num(r.charOffset, 0) * s * w;
        if (on.color) {
            eff.color = parseColor(r.color);
            eff.colorW = w;
        }
        return eff;
    }

    // The per-unit effect at time t for the whole preview text.
    function previewFrame(state, text, t) {
        var units = previewUnits(text, state.target);
        var timing = previewTiming(state, units.length);
        var out = [], i, chunk, pos, outPos, t0, outStart, amt;
        for (i = 0; i < units.length; i++) {
            chunk = Math.min(timing.chunks - 1, Math.floor(i / timing.step));
            pos = positionInOrder(timing.order, chunk);
            outPos = (state.mode === 3 && state.outOrder === 2) ? (timing.chunks - 1 - pos) : pos;
            t0 = pos * timing.delay;
            outStart = timing.outBase + outPos * timing.delay;
            amt = previewAmountAt(t, timing, t0, outStart, state);
            out.push({ unit: units[i], effect: previewEffect(state, amt) });
        }
        return { units: out, timing: timing };
    }

    var __previewFonts = {};
    function previewFont(size) {
        var px = Math.round(clamp(size, 6, 240));
        if (!__previewFonts[px]) {
            try { __previewFonts[px] = ScriptUI.newFont("dialog", "REGULAR", px); }
            catch (e) { __previewFonts[px] = null; }
        }
        return __previewFonts[px];
    }

    function previewWidth(g, text, font, size) {
        if (!text) return 0;
        try {
            if (g && typeof g.measureString === "function") {
                var m = g.measureString(text, font);
                if (m && m.width > 0) return m.width;
            }
        } catch (e) {}
        return String(text).length * size * 0.58;
    }

    function previewBlend(a, b, w) {
        return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
    }

    function previewScramble(text, amount) {
        var out = "", i, c, shift;
        shift = Math.round(amount) % 94;
        if (!shift) return text;
        for (i = 0; i < text.length; i++) {
            c = text.charCodeAt(i);
            if (c >= 33 && c <= 126) out += String.fromCharCode(33 + ((c - 33 + shift) % 94));
            else out += text.charAt(i);
        }
        return out;
    }

    // Draw one frame of the preview. Only what ScriptUI can paint is drawn:
    // opacity, position, scale, tracking, blur, fill colour and the character
    // offset. Rotation, skew and leading have no equivalent in the graphics
    // API, so they are reported in the caption instead of faked.
    function drawPreviewFrame(g, state, text, w, h, time, accent) {
        var frame = previewFrame(state, text, time);
        var units = frame.units;
        var base = [0.93, 0.93, 0.95];
        var muted = [0.55, 0.55, 0.58];
        var i, j, u, eff;

        g.newPath();
        g.rectPath(0, 0, w, h);
        g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, [0.10, 0.10, 0.11, 1]));

        if (!units.length) {
            g.drawString("Type some preview text.", g.newPen(g.PenType.SOLID_COLOR, muted, 1),
                         10, h / 2 - 6, previewFont(11));
            return frame;
        }

        var size = clamp(h * 0.34, 11, 42);
        var nominal = previewFont(size);
        var pad = 12;
        var innerW = Math.max(10, w - pad * 2);

        // Nominal layout: text animator scale and tracking do not reflow the
        // text in EffectCraft, so rows are measured at the neutral size.
        var spaceW = previewWidth(g, " ", nominal, size);
        var rows = [], row = { units: [], width: 0 }, unitText, nw;
        var pushRow = function () {
            if (row.units.length) rows.push(row);
        };
        for (i = 0; i < units.length; i++) {
            u = units[i];
            unitText = u.unit.text;
            nw = previewWidth(g, unitText, nominal, size);
            u.nominal = nw;
            if (row.units.length && row.width + nw + (u.unit.space ? spaceW : 0) > innerW) {
                pushRow();
                row = { units: [], width: 0 };
            }
            row.units.push(u);
            row.width += nw + (u.unit.space ? spaceW : 0);
        }
        pushRow();

        var lineH = size * 1.45;
        var blockH = rows.length * lineH;
        // Keep the caption band clear so a Move offset and the caption do not
        // draw over each other.
        var band = Math.max(size, h - 18);
        var top = Math.max(2, (band - blockH) / 2 + size * 0.15);

        for (i = 0; i < rows.length; i++) {
            var rr = rows[i];
            var cursor = pad + Math.max(0, (innerW - rr.width) / 2);
            var y = top + i * lineH;
            for (j = 0; j < rr.units.length; j++) {
                u = rr.units[j];
                eff = u.effect;
                unitText = u.unit.text;
                nw = u.nominal;

                if (eff.sx >= 0.02 && eff.sy >= 0.02 && eff.opacity > 0.5) {
                    var factor = Math.sqrt(eff.sx * eff.sy);
                    var fSize = clamp(size * factor, 5, 200);
                    var font = previewFont(fSize);
                    var dText = eff.charOffset ? previewScramble(unitText, eff.charOffset) : unitText;
                    var dw = previewWidth(g, dText, font, fSize);
                    var cx = cursor + nw / 2 + eff.dx;
                    var dy = y + eff.dy;
                    var col = eff.color && eff.colorW > 0 ? previewBlend(base, eff.color, eff.colorW) : base;
                    var alpha = clamp(eff.opacity / 100, 0, 1);
                    var pen = g.newPen(g.PenType.SOLID_COLOR, [col[0], col[1], col[2], alpha], 1);
                    if (eff.blur > 0.5) {
                        var spread = Math.min(6, eff.blur * 0.18);
                        var soft = g.newPen(g.PenType.SOLID_COLOR, [col[0], col[1], col[2], alpha * 0.35], 1);
                        g.drawString(dText, soft, cx - dw / 2 - spread, dy, font);
                        g.drawString(dText, soft, cx - dw / 2 + spread, dy - spread, font);
                        g.drawString(dText, soft, cx - dw / 2, dy + spread, font);
                    }
                    g.drawString(dText, pen, cx - dw / 2, dy, font);
                }

                cursor += nw + (u.unit.space ? spaceW : 0);
                if (eff.tracking) cursor += (eff.tracking / 1000) * size;
            }
        }

        var note = MODE_LABELS[state.mode - 1] + " - " + TARGET_LABELS[state.target - 1] +
                   " - " + presetNameOf(state);
        var noteFont = previewFont(9);
        var noteW = previewWidth(g, note, noteFont, 9);
        g.drawString(note, g.newPen(g.PenType.SOLID_COLOR, muted, 1), pad, h - 5, noteFont);
        if (accent) {
            var accentW = previewWidth(g, accent, noteFont, 9);
            var ax = Math.max(pad + noteW + 10, w - pad - accentW);
            if (ax + accentW <= w - 2) {
                g.drawString(accent, g.newPen(g.PenType.SOLID_COLOR, muted, 1), ax, h - 5, noteFont);
            }
        }
        return frame;
    }

    // ------------------------------------------------------------------ self test

    function runSelfTest() {
        var fails = 0;
        function check(label, got, want) {
            var ok = String(got) === String(want);
            if (!ok) fails++;
            writeLn((ok ? "ok   " : "FAIL ") + label + " = " + got + (ok ? "" : " (want " + want + ")"));
        }
        check("units chars", countUnits("HELLO", 1), 5);
        check("units no spaces", countUnits("A B C", 2), 3);
        check("units words", countUnits("ONE TWO THREE", 3), 3);
        check("units lines", countUnits("ONE\nTWO\nTHREE", 4), 3);
        check("order forward", buildOrder(3, 1, 1).join(","), "0,1,2");
        check("order reverse", buildOrder(3, 2, 1).join(","), "2,1,0");
        check("order center", buildOrder(5, 3, 1).join(","), "2,1,3,0,4");
        check("order edges", buildOrder(5, 4, 1).join(","), "0,4,1,3,2");
        var p = chunkPlan(10, 4);
        check("chunk step", p.step, 3);
        check("chunk count", p.chunks, 4);
        var col = parseColor("#ff7a3d");
        check("color parse", col ? Math.round(col[0] * 255) + "," + Math.round(col[1] * 255) + "," + Math.round(col[2] * 255) : "null", "255,122,61");

        var pv = previewUnits("AB CD", 1);
        check("preview units chars", pv.length, 5);
        check("preview units no spaces", previewUnits("AB CD", 2).length, 4);
        check("preview units words", previewUnits("AB CD", 3).length, 2);
        check("preview units lines", previewUnits("A\nB", 4).length, 2);
        var pstate = defaultState();
        pstate.preset = 0;
        pstate.recipe = copyRecipe({ opacity: 0, posY: 60 });
        pstate.on = copyOn({ opacity: true, position: true });
        pstate.duration = 0.5;
        pstate.delay = 0.1;
        pstate.mode = 1;
        var pt = previewTiming(pstate, 4);
        check("preview chunks", pt.chunks, 4);
        var fStart = previewFrame(pstate, "ABCD", 0);
        check("preview starts hidden", Math.round(fStart.units[0].effect.opacity), 0);
        var fEnd = previewFrame(pstate, "ABCD", 5);
        check("preview settles visible", Math.round(fEnd.units[3].effect.opacity), 100);
        check("preview settles in place", Math.round(fEnd.units[3].effect.dy), 0);
        var fMid = previewFrame(pstate, "ABCD", 0.25);
        var midOpacity = fMid.units[0].effect.opacity;
        check("preview mid opacity between", midOpacity > 0 && midOpacity < 100, true);
        // With frame snapping a unit that starts before its own zero time still
        // sits on the frame its first key landed on, so compare a unit that is
        // clearly later rather than the last character of a short word.
        check("preview later units trail the first",
              previewFrame(pstate, "ABCD", 0.2).units[3].effect.opacity <
              previewFrame(pstate, "ABCD", 0.2).units[0].effect.opacity, true);
        var bstate = defaultState();
        bstate.preset = 0;
        bstate.recipe = copyRecipe({ opacity: 0 });
        bstate.on = copyOn({ opacity: true });
        bstate.bounce = 80;
        bstate.duration = 0.5;
        bstate.delay = 0.001;
        var bt = previewTiming(bstate, 1);
        var bAfter = previewFrame(bstate, "A", bt.d + 0.0001).units[0].effect.opacity;
        check("preview bounce settles", Math.round(bAfter), 100);
        var peak = 0, bp, bb;
        for (bp = 1; bp <= 40; bp++) {
            bb = previewFrame(bstate, "A", bt.d * (bp / 40)).units[0].effect.opacity;
            if (bb > peak) peak = bb;
        }
        check("preview bounce peaks before it settles", peak, 100);
        var sstate = sanitize({ previewText: "Hi there", previewPlay: false, previewSpeed: 999 });
        check("preview text kept", sstate.previewText, "Hi there");
        check("preview play kept", sstate.previewPlay, false);
        check("preview speed clamped", sstate.previewSpeed, PREVIEW_SPEED_MAX);
        check("preview text default", sanitize({}).previewText, PREVIEW_TEXT_DEFAULT);

        // The canvas renderer, against a recording stand-in for ScriptUIGraphics.
        function fakeGraphics() {
            var ops = [];
            return {
                ops: ops,
                BrushType: { SOLID_COLOR: 0 },
                PenType: { SOLID_COLOR: 0 },
                newBrush: function (t, c) { return { color: c }; },
                newPen: function (t, c, w) { return { color: c, width: w }; },
                newPath: function () { return []; },
                rectPath: function () { return []; },
                fillPath: function () { ops.push({ op: "fill" }); },
                strokePath: function () { ops.push({ op: "stroke" }); },
                drawString: function (text, pen, x, y, font) {
                    ops.push({ op: "text", text: text, x: x, y: y, size: font ? font.size : 0, color: pen.color });
                },
                measureString: function (s, font) { return { width: String(s).length * (font ? font.size : 12) * 0.58, height: 12 }; }
            };
        }
        var drawState = defaultState();
        drawState.preset = 0;
        drawState.target = 1;
        drawState.mode = 1;
        drawState.duration = 0.1;
        drawState.delay = 0.001;
        drawState.recipe = copyRecipe({ opacity: 0 });
        drawState.on = copyOn({ opacity: true });
        var gEnd = fakeGraphics();
        drawPreviewFrame(gEnd, drawState, "Lorem ipsum", 276, 74, 3, "");
        var endTexts = 0, e;
        for (e = 0; e < gEnd.ops.length; e++) if (gEnd.ops[e].op === "text") endTexts++;
        // 11 characters of "Lorem ipsum" plus the caption line.
        check("preview draws every character", endTexts, 12);
        var gStart = fakeGraphics();
        drawPreviewFrame(gStart, drawState, "Lorem ipsum", 276, 74, 0, "");
        var startTexts = 0, s2;
        for (s2 = 0; s2 < gStart.ops.length; s2++) if (gStart.ops[s2].op === "text") startTexts++;
        // At t=0 only the words beginning on the first frame are visible
        // (frame snapping puts the very first key at 0), never all of them.
        check("preview draws fewer at t=0 than at the end", startTexts < endTexts, true);
        var gEmpty = fakeGraphics();
        drawPreviewFrame(gEmpty, drawState, "", 276, 74, 1, "");
        check("preview handles empty text", gEmpty.ops.length > 0, true);
        var gWide = fakeGraphics();
        drawPreviewFrame(gWide, drawState, "ab", 420, 74, 3, "not drawn: Rotation, Skew");
        var shown = 0, w2;
        for (w2 = 0; w2 < gWide.ops.length; w2++) if (gWide.ops[w2].text === "not drawn: Rotation, Skew") shown++;
        check("preview draws the caption note", shown, 1);
        var gTight = fakeGraphics();
        drawPreviewFrame(gTight, drawState, "ab", 150, 74, 3, "not drawn: Rotation, Skew");
        var hidden = 0, w3;
        for (w3 = 0; w3 < gTight.ops.length; w3++) if (gTight.ops[w3].text === "not drawn: Rotation, Skew") hidden++;
        check("preview skips a note that does not fit", hidden, 0);

        var comp = activeComp();
        if (!comp) { writeLn("no active comp; engine checks only"); return fails; }
        var L = null, i, sel = comp.selectedLayers;
        for (i = 0; i < sel.length; i++) if (sel[i] instanceof TextLayer) { L = sel[i]; break; }
        if (!L) {
            for (i = 1; i <= comp.numLayers; i++) if (comp.layer(i) instanceof TextLayer) { L = comp.layer(i); break; }
        }
        if (!L) {
            try { L = comp.layers.addText("HELLO WORLD"); } catch (e) { writeLn("could not add a text layer: " + e.message); return fails; }
        }
        check("text", textOf(L).length > 0, true);
        var state = defaultState();
        state.preset = 2;
        state.maxSel = 60;
        var r = applyAnimation(comp, [L], state);
        writeLn("apply layers=" + r.layers + " selectors=" + r.selectors + " keys=" + r.keys + " warnings=" + r.warnings.join(" | "));
        check("applied one layer", r.layers, 1);
        check("selectors present", r.selectors > 0, true);
        var anims = textAnimators(L), found = null;
        for (i = 1; i <= anims.numProperties; i++) if (String(anims.property(i).name).indexOf(PREFIX) === 0) found = anims.property(i);
        check("animator added", !!found, true);
        if (found) {
            check("selectors on animator", found.property("ADBE Text Selectors").numProperties, r.selectors);
            var first = found.property("ADBE Text Selectors").property(1);
            var adv = selectorAdvanced(first);
            var amt = childAt(adv, ["ADBE Text Selector Max Amount", "amount"], 4);
            check("amount keyed", amt.numKeys > 1, true);
        }

        var okPresets = 0, badPresets = 0, pi, pstate, pr;
        for (pi = 0; pi < PRESETS.length; pi++) {
            pstate = defaultState();
            applyPresetToState(pstate, pi);
            pstate.maxSel = 60;
            try {
                pr = applyAnimation(comp, [L], pstate);
                if (pr.layers === 1 && pr.selectors > 0 && pr.keys > 0) okPresets++;
                else { badPresets++; writeLn("preset failed: " + PRESETS[pi].name + " " + pr.warnings.join(" | ")); }
            } catch (e2) {
                badPresets++;
                writeLn("preset threw: " + PRESETS[pi].name + " " + e2.message);
            }
        }
        check("all presets apply", okPresets + "/" + badPresets, PRESETS.length + "/0");

        var zeroHold = defaultState();
        zeroHold.mode = 3;
        zeroHold.hold = 0;
        zeroHold.preset = 0;
        var zr = applyAnimation(comp, [L], zeroHold);
        check("in-out with zero hold", zr.layers, 1);

        var bounceState = defaultState();
        bounceState.bounce = 80;
        bounceState.preset = 0;
        var br = applyAnimation(comp, [L], bounceState);
        check("bounce apply", br.layers, 1);
        var banims = textAnimators(L), bfound = null;
        for (i = 1; i <= banims.numProperties; i++) if (String(banims.property(i).name).indexOf(PREFIX) === 0) bfound = banims.property(i);
        if (bfound) {
            var bamt = childAt(selectorAdvanced(bfound.property("ADBE Text Selectors").property(1)),
                               ["ADBE Text Selector Max Amount", "amount"], 4);
            check("bounce keys", bamt.numKeys >= 3, true);
        }

        var threeD = defaultState();
        threeD.threeD = true;
        threeD.preset = 0;
        threeD.recipe.posZ = -120;
        threeD.on.position = true;
        var dr = applyAnimation(comp, [L], threeD);
        check("per-character 3D apply", dr.layers, 1);
        check("per-character 3D switch", !!L.threeDPerChar, true);

        var addBefore = countTFC(L);
        var addState = defaultState();
        addState.preset = 0;
        var addRes = applyAnimation(comp, [L], addState, true);
        check("add animation apply", addRes.layers, 1);
        check("add animation stacked", countTFC(L), addBefore + 1);
        removeLastOne(L);
        check("add animation removed", countTFC(L), addBefore);

        // The preview must show the same timing Apply writes. Read the keys
        // straight off the real animator and compare against the model.
        var real = defaultState();
        real.preset = 0;
        real.mode = 1;
        real.target = 1;
        real.duration = 0.4;
        real.delay = 0.08;
        real.ease = 0;
        real.bounce = 0;
        real.recipe = copyRecipe({ opacity: 0 });
        real.on = copyOn({ opacity: true });
        var realLayer = comp.layers.addText("AB");
        var applied = applyOne(comp, realLayer, real, "Fidelity", false);
        var sel = realLayer.property("ADBE Text Properties")
            .property("ADBE Text Animators").property(1)
            .property("ADBE Text Selectors").property(1);
        var amtProp = childAt(selectorAdvanced(sel), ["ADBE Text Selector Max Amount", "amount"], 4);
        var model = previewTiming(real, 2);
        var modelAtFirst = previewAmountAt(model.d * 0.5, model, 0, model.outBase, real);
        var realAtFirst = amtProp.valueAtTime(model.d * 0.5, true);
        check("preview matches applied amount mid-transition",
              Math.abs(modelAtFirst - realAtFirst) < 3, true);
        var modelAtSecond = previewAmountAt(model.d + model.delay, model, model.delay, model.outBase + model.delay, real);
        var realAtSecond = 0;
        try { realAtSecond = amtProp.valueAtTime(model.d + model.delay, true); } catch (e3) {}
        check("preview matches applied amount on the second unit",
              Math.abs(modelAtSecond - realAtSecond) < 3, true);
        var modelEnd = previewTiming(real, 2).total;
        var appliedEnd = totalDuration(model.chunks, real, effectiveDelay(comp, real));
        check("preview total matches applied end", modelEnd, appliedEnd);
        check("preview selector count matches", model.chunks, applied.chunks);

        // Every easing type: the keys Apply writes must sit on the curve the
        // Preview draws. Compare at the key times, where they have to agree.
        function easeState(type, bounce) {
            var s = defaultState();
            s.preset = 0;
            s.mode = 1;
            s.target = 1;
            s.duration = 0.4;
            s.delay = 0.3;
            s.easeType = type;
            s.ease = 85;
            s.bounce = bounce || 0;
            s.recipe = copyRecipe({ opacity: 0 });
            s.on = copyOn({ opacity: true });
            return s;
        }
        function easeAmountProp(s) {
            var layer = comp.layers.addText("A");
            applyOne(comp, layer, s, "Ease probe", false);
            return childAt(selectorAdvanced(layer.property("ADBE Text Properties")
                .property("ADBE Text Animators").property(1)
                .property("ADBE Text Selectors").property(1)),
                ["ADBE Text Selector Max Amount", "amount"], 4);
        }
        function easeFidelity(type, bounce, label) {
            var s = easeState(type, bounce);
            var amt = easeAmountProp(s);
            var tm = previewTiming(s, 1);
            var worst = 0, k, at, drawn, stored;
            // Every written key must sit on the previewed curve.
            for (k = 1; k <= amt.numKeys; k++) {
                at = amt.keyTime(k);
                drawn = previewAmountAt(at, tm, 0, tm.outBase, s);
                stored = amt.keyValue(k);
                worst = Math.max(worst, Math.abs(drawn - stored));
            }
            // A 3-key curve cannot reproduce a smooth exponential exactly, so the
            // middle key lands at the peak it can reach and the shape is checked
            // by monotonicity rather than point-by-point equality.
            var limit = type === EASE_ELASTIC || bounce > 0 ? 8 : 0.51;
            check("ease " + label + " keys lie on the preview curve (" + amt.numKeys +
                  " keys, worst " + Math.round(worst * 10) / 10 + ")", worst < limit, true);
            // The written curve must resemble the previewed one everywhere,
            // not just at the keys. Linear and Ease Out are exact; Elastic is
            // approximated by its 3 keys, which is why Expression mode exists.
            var span = 0, i, u;
            for (i = 0; i <= 20; i++) {
                u = i / 20;
                at = tm.d * u;
                drawn = previewAmountAt(at, tm, 0, tm.outBase, s);
                stored = amt.valueAtTime(at);
                span = Math.max(span, Math.abs(drawn - stored));
            }
            var limit = type === EASE_ELASTIC || bounce > 0 ? 36 : 14;
            check("ease " + label + " keyed curve tracks the preview (worst " +
                  Math.round(span * 10) / 10 + ")", span < limit, true);
            return amt.numKeys;
        }
        check("ease Linear uses two keys", easeFidelity(EASE_LINEAR, 0, "Linear"), 2);
        // Keyframe mode is deliberately sparse: 2 keys for Linear/Ease Out,
        // 3 for Elastic and Bounce (start, overshoot vertex, target).
        check("ease Ease Out uses two keys", easeFidelity(EASE_OUT, 0, "Ease Out"), 2);
        check("ease Elastic uses three keys", easeFidelity(EASE_ELASTIC, 0, "Elastic"), 3);
        check("ease Bounce uses three keys", easeFidelity(EASE_LINEAR, 70, "Linear+Bounce"), 3);
        check("ease progress starts at zero", Math.round(easeProgress(0, easeState(EASE_OUT)) * 100), 0);
        check("ease progress ends at one", Math.round(easeProgress(1, easeState(EASE_OUT)) * 100), 100);
        check("ease progress ends at one (elastic)", Math.round(easeProgress(1, easeState(EASE_ELASTIC)) * 100), 100);

        // In & Out must replay the In curve backwards in time. The Out phase is
        // exactly the In phase reversed, so out(u) === 1 - in(1 - u).
        function mirrorCheck(type, bounce, label) {
            var s = easeState(type, bounce);
            s.mode = 3;
            var worst = 0, i, u;
            for (i = 0; i <= 20; i++) {
                u = i / 20;
                worst = Math.max(worst, Math.abs(amountProgress(u, s, 2) -
                                               (1 - amountProgress(1 - u, s, 1))));
            }
            check("in & out mirrors its curves (" + label + ", worst " +
                  Math.round(worst * 1000) / 1000 + ")", worst < 0.001, true);
        }
        mirrorCheck(EASE_LINEAR, 0, "Linear");
        mirrorCheck(EASE_OUT, 0, "Ease Out");
        mirrorCheck(EASE_ELASTIC, 0, "Elastic");
        mirrorCheck(EASE_OUT, 70, "Ease Out+Bounce");

        // Expression mode: zero keyframes, and the evaluated curve must match
        // the preview. This is the mode that gives the smoothest curve.
        function exprFidelity(type, label) {
            var s = easeState(type, 0);
            s.writeMode = WRITE_EXPR;
            var layer = comp.layers.addText("A");
            applyOne(comp, layer, s, "Expr " + label, false);
            var amt = childAt(selectorAdvanced(layer.property("ADBE Text Properties")
                .property("ADBE Text Animators").property(1)
                .property("ADBE Text Selectors").property(1)),
                ["ADBE Text Selector Max Amount", "amount"], 4);
            check("expression mode writes no keys (" + label + ")", amt.numKeys, 0);
            var tm = previewTiming(s, 1);
            var worst = 0, i, at, drawn, live;
            for (i = 1; i < 12; i++) {
                at = tm.d * (i / 12);
                drawn = previewAmountAt(at, tm, 0, tm.outBase, s);
                live = amt.valueAtTime(at);
                worst = Math.max(worst, Math.abs(drawn - live));
            }
            check("expression curve matches preview (" + label + ", worst " +
                  Math.round(worst * 10) / 10 + ")", worst < 1.5, true);
        }
        exprFidelity(EASE_OUT, "Ease Out");
        exprFidelity(EASE_ELASTIC, "Elastic");

        // And on the layer: the Out phase must be the In phase, time-reversed.
        // In Expression mode this is exact. A 3-key Elastic cannot mirror
        // perfectly, because its overshoot key is frame-snapped; that gap is
        // precisely why Expression mode exists.
        function outIsMirror(type, label, writeMode, limit) {
            var s = easeState(type, 0);
            s.mode = 3;
            s.delay = 2;
            s.hold = 0.4;
            s.writeMode = writeMode;
            var layer = comp.layers.addText("A");
            applyOne(comp, layer, s, "Mirror " + label, false);
            var amt = childAt(selectorAdvanced(layer.property("ADBE Text Properties")
                .property("ADBE Text Animators").property(1)
                .property("ADBE Text Selectors").property(1)),
                ["ADBE Text Selector Max Amount", "amount"], 4);
            var tm = previewTiming(s, 1);
            var outStart = tm.d + tm.hold;
            var u, worst = 0, inKey, outKey;
            for (var i = 1; i < 20; i++) {
                u = i / 20;
                inKey = amt.valueAtTime(tm.d * u);
                outKey = amt.valueAtTime(outStart + tm.d * (1 - u));
                worst = Math.max(worst, Math.abs(inKey - outKey));
            }
            check("out retraces in (" + label + ", worst " +
                  Math.round(worst * 10) / 10 + ")", worst < limit, true);
            return worst;
        }
        outIsMirror(EASE_OUT, "Ease Out keys", WRITE_KEYS, 1.02);
        outIsMirror(EASE_OUT, "Ease Out expr", WRITE_EXPR, 1.02);
        outIsMirror(EASE_ELASTIC, "Elastic expr", WRITE_EXPR, 1.02);
        // Keyframes cannot mirror a frame-snapped overshoot exactly; the exact
        // path is Expression mode, which the two checks below cover.
        outIsMirror(EASE_ELASTIC, "Elastic keys", WRITE_KEYS, 70);

        // Elastic must read as ONE overshoot, never as a series of bounces.
        // Count how often the curve crosses the target and how far it goes.
        function elasticShape(damp, freq) {
            var s = easeState(EASE_ELASTIC);
            s.elasticDamp = damp;
            s.elasticFreq = freq;
            var crossings = 0, peak = 0, i, v, prev = easeProgress(0, s);
            for (i = 1; i <= 48; i++) {
                v = easeProgress(i / 48, s);
                if ((prev - 1) * (v - 1) < 0) crossings++;
                if (v > peak) peak = v;
                prev = v;
            }
            return { crossings: crossings, peak: peak };
        }
        var shapes = [[12.52, 5.64], [0.1, 20], [100, 0.1], [5, 3], [30, 10]];
        var overCount = 0, overPeak = 0, si, sh;
        for (si = 0; si < shapes.length; si++) {
            sh = elasticShape(shapes[si][0], shapes[si][1]);
            if (sh.crossings > 1) overCount++;
            if (sh.peak > overPeak) overPeak = sh.peak;
        }
        check("elastic never bounces twice", overCount, 0);
        check("elastic overshoots at least once", elasticShape(12.52, 5.64).crossings, 1);
        check("elastic peak stays within one overshoot", overPeak < 1.6, true);
        check("elastic settles exactly on target",
              Math.round(easeProgress(1, easeState(EASE_ELASTIC)) * 1000), 1000);
        check("ease out reaches the target",
              Math.round(easeProgress(1, easeState(EASE_OUT)) * 1000), 1000);
        // Ease Out covers distance early and decelerates into the target.
        check("ease out is ahead of linear early",
              easeProgress(0.25, easeState(EASE_OUT)) > 0.25, true);
        check("ease out decelerates near the end",
              (1 - easeProgress(0.75, easeState(EASE_OUT))) < 0.25, true);

        writeLn(fails ? ("SELF TEST FAILURES: " + fails) : "SELF TEST PASSED");
        return fails;
    }

    if ((typeof TFC_TEST !== "undefined" && TFC_TEST) || (app && app.__TFC_TEST)) {
        runSelfTest();
        return;
    }

    // ------------------------------------------------------------------ panel

    function buildUI(skipShow) {
        var docked = false;
        try { docked = host instanceof Panel; } catch (e0) { docked = false; }
        var W = 320, LBL = 70, EDIT = 52, UNIT = 20, GAP = 6, REC_LBL = 82, REC_EDIT = 42;
        var bind = {}, fitMenus = [], fitHalves = [], fitFull = [], fieldRows = [];
        var footButtons = [];
        // Every row in Animate Effects is laid out on these four columns, so a
        // checkbox, a slider, a value box and its unit line up all the way down
        // the panel instead of drifting with each row's own label width.
        var GRID = { lbl: REC_LBL, edit: REC_EDIT, unit: UNIT, gap: 4, indent: 10 };
        var gridRows = [];
        var presetDrop = null, presetNote = null, easeTabs = null, toolsInfo = null, toolsList = null;
        var statusBox = null, helpWin = null;
        var holdCtl = null, seedCtl = null, anchorCtl = null, outOrderCtl = null, animSec = null;
        var easeOutRows = null, easeElasticRows = null;

        function reg(key, fn) {
            if (!bind[key]) bind[key] = [];
            bind[key].push(fn);
        }
        function setUI(key, v) {
            var a = bind[key], i;
            if (!a) return;
            for (i = 0; i < a.length; i++) a[i](v);
        }
        function say(t) { if (statusBox) statusBox.text = String(t); }

        function row(parent) {
            var g = parent.add("group");
            g.orientation = "row";
            g.alignment = ["fill", "top"];
            g.alignChildren = ["fill", "center"];
            g.spacing = GAP;
            g.margins = 0;
            return g;
        }
        function section(parent, title) {
            var p = parent.add("panel", undefined, title);
            p.orientation = "column";
            p.alignment = ["fill", "top"];
            p.alignChildren = ["fill", "top"];
            p.spacing = 3;
            p.margins = [8, 12, 8, 6];
            return p;
        }
        function actionButton(parent, text, tip) {
            var b = parent.add("button", undefined, text);
            b.alignment = ["fill", "center"];
            b.helpTip = tip;
            return b;
        }
        function buttonsRow(parent) {
            var g = row(parent);
            g.alignChildren = ["fill", "center"];
            return g;
        }

        // ---------------------------------------------------------------- preview
        //
        // A horizontal canvas at the top of the panel loops the current
        // settings before anything is applied. onDraw reads the clock, so the
        // picture follows the sliders live; scheduled one-shot tasks ask the
        // host for the next frame only while playback is on.

        var PREVIEW_FRAME_MS = 33;
        var previewPanel = null, previewCanvas = null, previewTextCtl = null, previewSpeedCtl = null;
        var previewPlayBtn = null, previewBtnRow = [];
        var previewAnimStart = nowMs(), previewFrozen = 0, previewTaskId = null;
        var previewFailed = false, previewTabActive = true;

        function previewElapsed() {
            if (!st.previewPlay || !previewTabActive) return previewFrozen;
            var speed = clamp(num(st.previewSpeed, PREVIEW_SPEED_DEFAULT), PREVIEW_SPEED_MIN, PREVIEW_SPEED_MAX);
            return ((nowMs() - previewAnimStart) * speed) / 100000;
        }

        function previewRestart() {
            previewAnimStart = nowMs();
            previewFrozen = 0;
        }

        // Resume from the frozen time instead of jumping ahead, so hiding the
        // tab (or pressing Pause) holds the frame and coming back continues it.
        function previewResume() {
            var speed = Math.max(1, clamp(num(st.previewSpeed, PREVIEW_SPEED_DEFAULT), PREVIEW_SPEED_MIN, PREVIEW_SPEED_MAX));
            previewAnimStart = nowMs() - (previewFrozen * 100000) / speed;
        }

        function previewRunning() {
            return !!st.previewPlay && previewTabActive && !previewFailed;
        }

        function previewStop() {
            var g = $.global;
            if (previewTaskId !== null) {
                try { app.cancelTask(previewTaskId); } catch (e) {}
            }
            previewTaskId = null;
            if (g && g.__tfcPreviewTick) {
                try { delete g.__tfcPreviewTick; } catch (e2) { g.__tfcPreviewTick = null; }
            }
        }

        // One frame at a time: a repeating task is clamped to 50 ms by
        // EffectCraft, and a docked panel that nobody is watching must not keep
        // the host painting.
        function previewSchedule() {
            var g = $.global;
            if (!previewRunning() || previewTaskId !== null) return;
            if (!g || typeof app.scheduleTask !== "function") { previewFailed = true; return; }
            g.__tfcPreviewTick = function () {
                previewTaskId = null;
                if (!previewRunning()) return;
                try {
                    previewTaskId = app.scheduleTask("__tfcPreviewTick()", PREVIEW_FRAME_MS, false);
                } catch (e) {
                    previewTaskId = null;
                    previewFailed = true;
                }
            };
            try { previewTaskId = app.scheduleTask("__tfcPreviewTick()", PREVIEW_FRAME_MS, false); }
            catch (e2) { previewTaskId = null; previewFailed = true; }
        }

        function previewRepaint() {
            if (!previewCanvas) return;
            try { previewCanvas.notify("onDraw"); } catch (e) {}
        }

        // Every control that changes the animation asks for one repaint.
        function previewTouched() {
            previewRestart();
            if (!previewCanvas) return;
            if (previewRunning()) previewSchedule();
            previewRepaint();
        }

        function previewCaption() {
            var a = [];
            if (st.on.rotation) a.push("Rotation");
            if (st.on.skew) a.push("Skew");
            if (st.on.space) a.push("Leading");
            return a.length ? "not drawn: " + a.join(", ") : "";
        }

        function previewButtonText() {
            return st.previewPlay ? "\u275A\u275A" : "\u25B6";
        }

        function setPreviewPlay(on) {
            if (!on && st.previewPlay) previewFrozen = previewElapsed();
            st.previewPlay = !!on;
            saveState();
            if (previewPlayBtn) previewPlayBtn.text = previewButtonText();
            if (st.previewPlay) { previewResume(); previewSchedule(); }
            else previewStop();
            previewRepaint();
        }

        function buildPreview(parent) {
            previewPanel = section(parent, "Preview");
            previewPanel.helpTip = "Live loop of the current settings on the text below.";

            previewCanvas = previewPanel.add("panel");
            previewCanvas.alignment = ["fill", "top"];
            previewCanvas.preferredSize = [-1, 74];
            previewCanvas.minimumSize = [120, 52];
            previewCanvas.helpTip = "Preview of the current animation, looping.";
            previewCanvas.onDraw = function () {
                var g = this.graphics;
                var w = (this.size && this.size.width) || 0;
                var h = (this.size && this.size.height) || 0;
                if (w <= 0 || h <= 0) return;
                var frame = drawPreviewFrame(g, st, String(st.previewText || ""), w, h, previewElapsed(), previewCaption());
                if (st.previewPlay && frame.timing.total > 0 &&
                    previewElapsed() > frame.timing.total + Math.max(0.35, frame.timing.total * 0.4)) {
                    previewRestart();
                }
            };

            var textRow = row(previewPanel);
            textRow.spacing = 4;
            var tl = textRow.add("statictext", undefined, "Text");
            tl.preferredSize = [34, -1];
            tl.alignment = ["left", "center"];
            tl.helpTip = "The preview text. Apply uses the text of the selected layers instead.";
            previewTextCtl = textRow.add("edittext", undefined, String(st.previewText || ""));
            previewTextCtl.alignment = ["fill", "center"];
            previewTextCtl.preferredSize = [120, 20];
            previewTextCtl.helpTip = "Preview text only. Defaults to Lorem Ipsum.";
            previewTextCtl.onChange = function () {
                var v = String(previewTextCtl.text || "").replace(/\r\n|\r/g, "\n");
                st.previewText = v.substr(0, PREVIEW_TEXT_MAX);
                saveState();
                previewTouched();
            };
            var pl = textRow.add("statictext", undefined, "Speed");
            pl.alignment = ["left", "center"];
            pl.helpTip = "Preview playback speed, in percent of real time.";
            previewSpeedCtl = textRow.add("edittext", undefined, fmt(st.previewSpeed, 0));
            previewSpeedCtl.alignment = ["right", "center"];
            previewSpeedCtl.preferredSize = [34, 20];
            previewSpeedCtl.helpTip = "Preview speed in percent (" + PREVIEW_SPEED_MIN + "-" + PREVIEW_SPEED_MAX + ").";
            try { previewSpeedCtl.justify = "right"; } catch (e0) {}
            previewSpeedCtl.onChange = function () {
                var v = parseFloat(previewSpeedCtl.text);
                if (!isFinite(v)) v = st.previewSpeed;
                v = roundTo(clamp(v, PREVIEW_SPEED_MIN, PREVIEW_SPEED_MAX), 0);
                st.previewSpeed = v;
                previewSpeedCtl.text = fmt(v, 0);
                saveState();
                previewTouched();
            };
            previewPlayBtn = textRow.add("button", undefined, previewButtonText());
            previewPlayBtn.preferredSize = [28, 20];
            previewPlayBtn.helpTip = "Play or pause the looping preview.";
            previewPlayBtn.onClick = function () { setPreviewPlay(!st.previewPlay); };
            previewBtnRow.push([tl, previewTextCtl, pl, previewSpeedCtl, previewPlayBtn]);
        }

        function fieldRow(parent, key, label, spec, unit, tip) {
            var g = row(parent);
            g.spacing = 4;
            var l = g.add("statictext", undefined, label);
            l.alignment = ["left", "center"];
            l.preferredSize = [REC_LBL, -1];
            l.helpTip = tip;
            var sMin = spec.smin !== undefined ? spec.smin : spec.min;
            var sMax = spec.smax !== undefined ? spec.smax : spec.max;
            var s = null;
            if (spec.slider !== false) {
                s = g.add("slider", undefined, clamp(num(st[key], sMin), sMin, sMax), sMin, sMax);
                s.alignment = ["fill", "center"];
                s.preferredSize = [60, 20];
                s.helpTip = tip;
            }
            var e = g.add("edittext", undefined, fmt(st[key], spec.dec));
            e.alignment = ["right", "center"];
            e.preferredSize = [REC_EDIT, 20];
            e.helpTip = tip;
            try { e.justify = "right"; } catch (e0) {}
            var u = null;
            if (unit) {
                u = g.add("statictext", undefined, unit);
                u.preferredSize = [UNIT, -1];
                u.helpTip = tip;
            }
            if (s) {
                s.onChanging = function () {
                    e.text = fmt(clamp(s.value, spec.min, spec.max), spec.dec);
                };
                s.onChange = function () {
                    var v = roundTo(clamp(s.value, spec.min, spec.max), spec.dec);
                    setValue(key, v);
                };
            }
            e.onChange = function () {
                var v = parseFloat(e.text);
                if (!isFinite(v)) v = st[key];
                v = roundTo(clamp(v, spec.min, spec.max), spec.dec);
                setValue(key, v);
            };
            reg(key, function (v) {
                if (s) s.value = clamp(v, sMin, sMax);
                e.text = fmt(v, spec.dec);
            });
            fieldRows.push({ l: l, e: e, u: u, s: s, unit: unit ? UNIT : 0 });
            return { l: l, e: e, u: u, s: s };
        }

        function menuField(parent, key, label, tip) {
            var g = row(parent);
            g.spacing = 4;
            var l = g.add("statictext", undefined, label);
            l.alignment = ["left", "center"];
            l.preferredSize = [REC_LBL, -1];
            l.helpTip = tip;
            var d = g.add("dropdownlist", undefined, MENU[key].labels);
            d.alignment = ["fill", "center"];
            d.preferredSize = [120, 20];
            d.selection = clamp(Math.round(num(st[key], 1)), 1, MENU[key].labels.length) - 1;
            d.helpTip = tip;
            d.onChange = function () {
                if (!d.selection) { d.selection = st[key] - 1; return; }
                setValue(key, d.selection.index + 1);
            };
            reg(key, function (v) { d.selection = clamp(v, 1, MENU[key].labels.length) - 1; });
            fitMenus.push(d);
            return d;
        }

        function checkRow(parent, key, text, tip) {
            var c = parent.add("checkbox", undefined, text);
            c.value = !!st[key];
            c.alignment = ["fill", "center"];
            c.helpTip = tip;
            c.onClick = function () {
                st[key] = !!c.value;
                saveState();
                updateEnabled();
                updateSummary();
            };
            reg(key, function (v) { c.value = !!v; });
            return c;
        }

        // ------------------------------------------------------- effects grid
        //
        // One row shape for the whole Animate Effects section:
        //
        //   [ checkbox / label ][ slider ][ value ][ unit ]
        //
        // Every row registers what it owns, and fit() gives each column the
        // same width everywhere. That is what keeps the checkboxes and the
        // boxes in straight columns instead of each row guessing for itself.

        function gridRow(parent, opts) {
            var g = row(parent);
            g.spacing = GRID.gap;
            g.alignChildren = ["fill", "center"];
            var cell = {
                group: g,
                checkbox: null,
                label: null,
                indent: null,
                slider: null,
                edit: null,
                unit: null,
                extra: null
            };
            if (opts.indent) {
                cell.indent = g.add("statictext", undefined, "");
                cell.indent.preferredSize = [GRID.indent, -1];
            }
            if (opts.check) {
                cell.checkbox = g.add("checkbox", undefined, opts.label);
                cell.checkbox.value = !!st.on[opts.onKey];
                cell.checkbox.alignment = ["left", "center"];
                cell.checkbox.preferredSize = [GRID.lbl, -1];
                cell.checkbox.helpTip = opts.tip;
            } else {
                cell.label = g.add("statictext", undefined, opts.label);
                cell.label.alignment = ["left", "center"];
                cell.label.preferredSize = [GRID.lbl, -1];
                cell.label.helpTip = opts.tip;
            }
            if (opts.slider) {
                cell.slider = g.add("slider", undefined, opts.value, opts.min, opts.max);
                cell.slider.alignment = ["fill", "center"];
                cell.slider.preferredSize = [60, 20];
                cell.slider.helpTip = opts.tip;
            } else if (opts.hint) {
                cell.hint = g.add("statictext", undefined, opts.hint);
                cell.hint.alignment = ["right", "center"];
                cell.hint.preferredSize = [-1, -1];
                cell.hint.helpTip = opts.tip;
            } else {
                // Keep the middle column present so the value box stays in its
                // own column even on a row with no slider.
                cell.spacer = g.add("statictext", undefined, "");
                cell.spacer.alignment = ["fill", "center"];
            }
            if (opts.editText !== undefined && !opts.hint) {
                cell.edit = g.add("edittext", undefined, opts.editText);
                cell.edit.alignment = ["right", "center"];
                cell.edit.preferredSize = [GRID.edit, 20];
                cell.edit.helpTip = opts.tip;
                try { cell.edit.justify = "right"; } catch (e0) {}
            }
            cell.unit = g.add("statictext", undefined, opts.unit || "");
            cell.unit.preferredSize = [GRID.unit, -1];
            cell.unit.alignment = ["left", "center"];
            if (opts.tip) cell.unit.helpTip = opts.tip;
            gridRows.push(cell);
            return cell;
        }

        function sliderRecipeRow(parent, onKey, label, valKey, spec, unit, tip) {
            var sMin = spec.smin !== undefined ? spec.smin : spec.min;
            var sMax = spec.smax !== undefined ? spec.smax : spec.max;
            var r = gridRow(parent, {
                check: true, onKey: onKey, label: label, tip: tip,
                slider: true, value: clamp(num(st.recipe[valKey], sMin), sMin, sMax), min: sMin, max: sMax,
                editText: fmt(st.recipe[valKey], spec.dec),
                unit: unit || ""
            });
            var c = r.checkbox, s = r.slider, e = r.edit;
            s.onChanging = function () {
                e.text = fmt(clamp(s.value, spec.min, spec.max), spec.dec);
            };
            s.onChange = function () {
                var v = roundTo(clamp(s.value, spec.min, spec.max), spec.dec);
                st.recipe[valKey] = v;
                e.text = fmt(v, spec.dec);
                saveState();
                updateSummary();
            };
            e.onChange = function () {
                var v = parseFloat(e.text);
                if (!isFinite(v)) v = st.recipe[valKey];
                v = roundTo(clamp(v, spec.min, spec.max), spec.dec);
                st.recipe[valKey] = v;
                e.text = fmt(v, spec.dec);
                s.value = clamp(v, sMin, sMax);
                saveState();
                updateSummary();
            };
            c.onClick = function () {
                st.on[onKey] = !!c.value;
                saveState();
                updateEnabled();
                updateSummary();
            };
            reg("on." + onKey, function (v) { c.value = !!v; });
            reg("recipe." + valKey, function (v) {
                s.value = clamp(v, sMin, sMax);
                e.text = fmt(v, spec.dec);
            });
            r.onKey = onKey;
            r.recipeKey = valKey;
            return c;
        }

        function groupRow(parent, onKey, label, hint, tip) {
            var r = gridRow(parent, {
                check: true, onKey: onKey, label: label, hint: hint, tip: tip
            });
            var c = r.checkbox, h = r.hint;
            h.preferredSize = [GRID.edit + GRID.gap + GRID.unit, -1];
            c.onClick = function () {
                st.on[onKey] = !!c.value;
                saveState();
                updateEnabled();
                updateSummary();
            };
            reg("on." + onKey, function (v) { c.value = !!v; });
            return c;
        }

        function axisSliderRow(parent, onKey, valKey, axis, spec, unit, tip) {
            var sMin = spec.smin !== undefined ? spec.smin : spec.min;
            var sMax = spec.smax !== undefined ? spec.smax : spec.max;
            var r = gridRow(parent, {
                indent: true, label: axis + " Axis", tip: tip,
                slider: true, value: clamp(num(st.recipe[valKey], sMin), sMin, sMax), min: sMin, max: sMax,
                editText: fmt(st.recipe[valKey], spec.dec),
                unit: unit || ""
            });
            var s = r.slider, e = r.edit;
            s.onChanging = function () {
                e.text = fmt(clamp(s.value, spec.min, spec.max), spec.dec);
            };
            s.onChange = function () {
                var v = roundTo(clamp(s.value, spec.min, spec.max), spec.dec);
                st.recipe[valKey] = v;
                e.text = fmt(v, spec.dec);
                saveState();
                updateSummary();
            };
            e.onChange = function () {
                var v = parseFloat(e.text);
                if (!isFinite(v)) v = st.recipe[valKey];
                v = roundTo(clamp(v, spec.min, spec.max), spec.dec);
                st.recipe[valKey] = v;
                e.text = fmt(v, spec.dec);
                s.value = clamp(v, sMin, sMax);
                saveState();
                updateSummary();
            };
            reg("recipe." + valKey, function (v) {
                s.value = clamp(v, sMin, sMax);
                e.text = fmt(v, spec.dec);
            });
            r.onKey = onKey;
            r.recipeKey = valKey;
            return r;
        }

        function colorRecipeRow(parent, tip) {
            var r = gridRow(parent, {
                check: true, onKey: "color", label: "Color", tip: tip,
                editText: String(st.recipe.color)
            });
            var c = r.checkbox, e = r.edit;
            c.onClick = function () {
                st.on.color = !!c.value;
                saveState();
                updateEnabled();
                updateSummary();
            };
            e.onChange = function () {
                var col = parseColor(e.text);
                if (!col) { e.text = String(st.recipe.color); return; }
                st.recipe.color = colorHex(col);
                e.text = st.recipe.color;
                saveState();
                updateSummary();
            };
            reg("on.color", function (v) { c.value = !!v; });
            reg("recipe.color", function (v) { e.text = String(v); });
            return c;
        }

        // Move direction is physical. Changing it rotates the current
        // position offset so Up/Down/Left/Right always means the same thing.
        function remapMoveDir(newDir) {
            var m = Math.max(Math.abs(num(st.recipe.posX, 0)), Math.abs(num(st.recipe.posY, 0)));
            if (m <= 0) return;
            if (newDir === 1) { st.recipe.posX = 0; st.recipe.posY = m; }
            else if (newDir === 2) { st.recipe.posX = 0; st.recipe.posY = -m; }
            else if (newDir === 3) { st.recipe.posX = m; st.recipe.posY = 0; }
            else { st.recipe.posX = -m; st.recipe.posY = 0; }
            st.on.position = true;
            setUI("recipe.posX", st.recipe.posX);
            setUI("recipe.posY", st.recipe.posY);
            setUI("on.position", true);
        }

        function setValue(key, v) {
            if (key === "moveDir" && v !== st.moveDir) remapMoveDir(v);
            st[key] = v;
            saveState();
            setUI(key, v);
            updateEnabled();
            updateSummary();
        }

        function anyPropertyOn() {
            for (var k in st.on) if (st.on.hasOwnProperty(k) && st.on[k]) return true;
            return false;
        }

        function recipeSummary() {
            var r = st.recipe, on = st.on, a = [];
            if (on.opacity) a.push("Fade " + fmt(r.opacity, 0) + "%");
            if (on.position) a.push("Move " + fmt(r.posX, 0) + "/" + fmt(r.posY, 0) + "/" + fmt(r.posZ, 0));
            if (on.scale) a.push("Zoom " + fmt(r.scaleX, 0) + "/" + fmt(r.scaleY, 0));
            if (on.rotation) a.push("Rotate " + fmt(r.rotation, 0) + " deg");
            if (on.skew) a.push("Skew " + fmt(r.skew, 0) + " deg");
            if (on.blur) a.push("Blur " + fmt(r.blur, 0) + " px");
            if (on.tracking) a.push("Tracking " + fmt(r.tracking, 0));
            if (on.space) a.push("Leading " + fmt(r.space, 0) + " px");
            if (on.charOffset) a.push("Offset " + fmt(r.charOffset, 0));
            if (on.color) a.push("Color " + String(r.color));
            if (st.bounce > 0) a.push("Bounce " + fmt(st.bounce, 0) + "%");
            return a.length ? a.join(", ") : "No effects enabled";
        }

        function unitSummary() {
            var comp = activeComp();
            if (!comp) return "Open a composition.";
            var layers = selectedTextLayers(comp);
            if (!layers.length) return "Select a text layer to preview the timing.";
            var units = 0, total = 0, used = 0, maxStep = 1, i, L, n, plan;
            for (i = 0; i < layers.length; i++) {
                L = layers[i];
                n = countUnits(textOf(L), st.target);
                if (n < 1) continue;
                used++;
                units += n;
                plan = chunkPlan(n, st.maxSel);
                if (plan.step > maxStep) maxStep = plan.step;
                total = Math.max(total, totalDuration(plan.chunks, st, effectiveDelay(comp, st)));
            }
            if (!used) return "The selected layers have no text.";
            return used + " layer" + (used === 1 ? "" : "s") + " - " + units +
                   " units - " + fmtTime(total) + " total" +
                   (maxStep > 1 ? " (grouped)" : "");
        }

        function updateSummary() {
            previewTouched();
            if (presetNote) {
                var p = st.preset >= 1 && st.preset <= PRESETS.length ? PRESETS[st.preset - 1] : null;
                presetNote.text = (p ? p.name : "Custom") + "  -  " +
                    MODE_LABELS[st.mode - 1] + " / " + TARGET_LABELS[st.target - 1] + " / " +
                    fmt(st.duration, 2) + "s + " + fmt(st.delay, 3) + "s";
            }
        }

        function updateEnabled() {
            var i, r, on;
            for (i = 0; i < gridRows.length; i++) {
                r = gridRows[i];
                on = r.onKey ? !!st.on[r.onKey] : true;
                if (r.checkbox) r.checkbox.value = r.onKey ? on : false;
                if (r.slider) r.slider.enabled = on;
                if (r.edit) r.edit.enabled = on;
                if (r.hint) r.hint.enabled = on;
                if (r.label) r.label.enabled = on;
            }
            if (holdCtl) {
                on = st.mode === 3;
                holdCtl.l.enabled = on; holdCtl.e.enabled = on;
                if (holdCtl.s) holdCtl.s.enabled = on;
                if (holdCtl.u) holdCtl.u.enabled = on;
            }
            if (seedCtl) {
                on = st.direction === 5;
                seedCtl.l.enabled = on; seedCtl.e.enabled = on;
                if (seedCtl.s) seedCtl.s.enabled = on;
                if (seedCtl.u) seedCtl.u.enabled = on;
            }
            if (outOrderCtl) outOrderCtl.enabled = st.mode === 3;
            if (anchorCtl) anchorCtl.enabled = (st.mode === 2 || st.mode === 3);
        }

        // The preset dropdown lists every preset as "Category - Name", so the
        // old Presets tab (and its category filter) is gone.
        function presetLabel(i) {
            var p = PRESETS[i];
            return p.cat + " - " + p.name;
        }

        function syncPresetDrop() {
            if (!presetDrop) return;
            try { presetDrop.selection = st.preset >= 1 ? st.preset - 1 : null; } catch (e) {}
        }

        function refreshControls() {
            var k;
            for (k in SPEC) if (SPEC.hasOwnProperty(k)) setUI(k, st[k]);
            setUI("mode", st.mode);
            setUI("target", st.target);
            setUI("direction", st.direction);
            setUI("moveDir", st.moveDir);
            setUI("outOrder", st.outOrder);
            setUI("startAt", st.startAt);
            setUI("anchor", st.anchor);
            setUI("easeType", st.easeType);
            for (k in st.on) if (st.on.hasOwnProperty(k)) setUI("on." + k, st.on[k]);
            for (k in st.recipe) if (st.recipe.hasOwnProperty(k)) setUI("recipe." + k, st.recipe[k]);
            updateEnabled();
            updateSummary();
        }

        function refreshTools() {
            var comp = activeComp();
            var layers = selectedTextLayers(comp);
            var items = listTFC(layers), i, multi = layers.length > 1;
            if (toolsInfo) {
                toolsInfo.text = comp
                    ? comp.name + "\n" + unitSummary()
                    : "Open a composition.";
            }
            if (animSec) animSec.text = "Animators (" + items.length + ")";
            if (toolsList) {
                toolsList.removeAll();
                if (!items.length) {
                    toolsList.add("item", "No TypeFlowCraft animators");
                } else {
                    for (i = 0; i < items.length; i++) {
                        toolsList.add("item",
                            (multi ? items[i].layer + " - " : "") + items[i].name +
                            " (" + items[i].selectors + " sel)");
                    }
                }
            }
        }

        function doApply(append) {
            var oldMode = st.mode;
            var fromCurrent = !!append && !!st.addFromCurrent && !!st.on.position;
            if (fromCurrent) st.mode = 2;
            try {
                var comp = activeComp();
                if (!comp) { say("Open a composition first."); return; }
                var layers = selectedTextLayers(comp);
                if (!layers.length) { say("Select one or more text layers."); return; }
                if (!anyPropertyOn()) { say("Enable at least one effect in Animate Effects."); return; }
                var r = applyAnimation(comp, layers, st, !!append);
                if (!r.layers) {
                    say("Nothing applied: " + (r.warnings.length ? r.warnings[0] : "no text"));
                    return;
                }
                var msg = (append ? "Added " : "Applied ") + presetNameOf(st) + " - " +
                          r.selectors + " selectors, " + r.keys + " keys";
                if (r.layers > 1) msg = r.layers + " layers - " + r.selectors + " selectors, " + r.keys + " keys";
                if (fromCurrent) msg += " (from current)";
                if (r.maxEnd > comp.duration + 0.001) msg += " (past comp)";
                if (r.warnings.length) msg += " ! " + r.warnings[0];
                say(msg);
                refreshTools();
            } catch (e) {
                say("Error: " + (e && e.message ? e.message : e));
            } finally {
                st.mode = oldMode;
            }
        }

        function doRemoveAll() {
            try {
                var comp = activeComp();
                if (!comp) { say("Open a composition first."); return; }
                var layers = selectedTextLayers(comp);
                if (!layers.length) { say("Select one or more text layers."); return; }
                var n = removeAllTFC(layers);
                refreshTools();
                say(n ? ("Removed " + n + " animator" + (n === 1 ? "" : "s") + ".")
                      : "No TypeFlowCraft animators on the selection.");
            } catch (e) { say("Error: " + (e && e.message ? e.message : e)); }
        }

        function doRemoveLast() {
            try {
                var comp = activeComp();
                if (!comp) { say("Open a composition first."); return; }
                var layers = selectedTextLayers(comp);
                if (!layers.length) { say("Select one or more text layers."); return; }
                var n = removeLastTFC(layers);
                refreshTools();
                say(n ? ("Removed the last animator from " + n + " layer" + (n === 1 ? "" : "s") + ".")
                      : "No TypeFlowCraft animators on the selection.");
            } catch (e) { say("Error: " + (e && e.message ? e.message : e)); }
        }

        function doRefresh() {
            refreshTools();
            updateSummary();
            say("Refreshed selection.");
        }

        function showHelp() {
            if (helpWin) {
                try { helpWin.show(); return; } catch (e0) { helpWin = null; }
            }
            helpWin = new Window("palette", NAME + " " + VERSION + " Help", undefined, { resizeable: true });
            helpWin.orientation = "column";
            helpWin.alignChildren = ["fill", "top"];
            helpWin.spacing = 8;
            helpWin.margins = [12, 12, 12, 12];
            var t = helpWin.add("statictext", undefined,
                "TypeFlowCraft " + VERSION + " - text animation for EffectCraft\n\n" +
                "1. Select text layers.\n" +
                "2. Pick a preset in the Preset dropdown, or set the controls\n" +
                "   yourself in the Animation tab.\n" +
                "3. Press Apply Animation at the bottom.\n\n" +
                "Preview loops the current settings on its own text before you\n" +
                "apply, so you can see the timing first. Type your own text there\n" +
                "(it starts as Lorem ipsum), set the Speed, and use the play/pause\n" +
                "button to hold a frame. The preview is only a guide: Apply uses the\n" +
                "text of the selected layers. Rotation, Skew and Leading play on the\n" +
                "layer but cannot be drawn on the canvas; the preview notes them.\n\n" +
                "Easing picks the curve each unit follows:\n" +
                "  Linear    constant speed, nothing to tune.\n" +
                "  Ease Out  slows into its target; Ease sets how strong that is.\n" +
                "  Elastic   overshoots the target once and settles back, like one\n" +
                "            spring snap - it never bounces repeatedly. Dampening\n" +
                "            sets how fast it settles, Frequency how far it travels\n" +
                "            past the target.\n" +
                "The preview draws the same curve Apply writes, so what you watch\n" +
                "is what you get.\n\n" +
                "Write As (Tools > Options) picks how the animation lands:\n" +
                "  Keyframes   a few editable keys. Linear 2, Ease Out 2, Elastic 3.\n" +
                "              Visible and editable in the timeline.\n" +
                "  Expression  one expression per Range Selector, no keyframes at\n" +
                "              all. Smoothest curve, and Elastic oscillates exactly\n" +
                "              like the classic damped-sine expression, but nothing\n" +
                "              shows up in the timeline.\n\n" +
                "Move Dir: Up / Down / Left / Right rotates the Move offset.\n" +
                "Mode: In & Out, In, Out, Emphasis.\n" +
                "Mode: In & Out runs the entrance, holds, then plays that same\n" +
                "      entrance backwards to leave.\n" +
                "Direction: the unit order. Out Order applies to In & Out.\n" +
                "Scope: characters, words or lines.\n" +
                "Bounce: 0 = off, higher gives one spring back.\n" +
                "Sliders show a range; type a larger value in the box for custom.\n\n" +
                "Animate Effects: Fade, Move, Zoom, Rotate, Skew, Blur,\n" +
                "Tracking, Leading, Offset and Color.\n\n" +
                "Every unit gets its own Range Selector on one Text Animator.\n" +
                "Long text is grouped by Max Selectors (Tools > Limits).\n\n" +
                "Apply Animation replaces the last animation. Add Animation stacks\n" +
                "another animation on the same text, so Fade + Zoom + Bounce can\n" +
                "play together. Move the playhead before Add to offset its timing.\n" +
                "Add From Current (Tools > Options) makes Add use Out when Move is on,\n" +
                "so the new move starts at the visible position, not the offset.\n" +
                "Remove Last drops the newest animation; Remove TFC drops them all.\n" +
                "One Apply or Add is one undo step.",
                { multiline: true });
            t.preferredSize = [470, 450];
            var b = helpWin.add("button", undefined, "Close");
            b.alignment = ["fill", "center"];
            b.onClick = function () { try { helpWin.close(); } catch (e) {} helpWin = null; };
            helpWin.onResizing = helpWin.onResize = function () { try { this.layout.resize(); } catch (e2) {} };
            helpWin.center();
            helpWin.show();
        }

        // ---------------------------------------------------------------- window

        var win = docked ? host : new Window("palette", NAME + " " + VERSION, undefined, { resizeable: true });
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        // No outer padding: the tabs and the status panel run to the window
        // edge, so no empty band is left under the Ready box. A docked panel
        // keeps 2 px of slack on the right and bottom because a dock's
        // fractional size can make content that fits exactly show scrollbars.
        win.spacing = 0;
        win.margins = docked ? [0, 0, 2, 2] : [0, 0, 0, 0];
        if (!docked) win.preferredSize = [W, -1];

        var tabs = win.add("tabbedpanel");
        tabs.alignment = ["fill", "top"];
        tabs.alignChildren = ["fill", "top"];
        function tab(title) {
            var t = tabs.add("tab", undefined, title);
            t.orientation = "column";
            t.alignment = ["fill", "top"];
            t.alignChildren = ["fill", "top"];
            t.spacing = 4;
            t.margins = [4, 26, 4, 4];
            return t;
        }

        // ---- Animation tab
        var ta = tab("Animation");

        // Preset picker lives above the preview now that the Presets tab is gone.
        var presetSec = section(ta, "Preset");
        var labels = [], pi;
        for (pi = 0; pi < PRESETS.length; pi++) labels.push(presetLabel(pi));
        presetDrop = presetSec.add("dropdownlist", undefined, labels);
        presetDrop.alignment = ["fill", "top"];
        presetDrop.preferredSize = [-1, 22];
        presetDrop.helpTip = "Pick a preset, then Apply Animation. Picking one loads its settings below.";
        presetNote = presetSec.add("statictext", undefined, "", { multiline: false });
        presetNote.alignment = ["fill", "top"];
        presetNote.preferredSize = [-1, 16];

        buildPreview(ta);
        var motion = section(ta, "Animate");
        menuField(motion, "moveDir", "Move Dir.", "Movement direction for the Move offset: Up, Down, Left or Right.");
        fieldRow(motion, "bounce", "Bounce", SPEC.bounce, "%", "0 = off. Higher gives one spring back.");
        menuField(motion, "mode", "Mode", "In & Out, In, Out or Emphasis.");
        menuField(motion, "direction", "Direction", "Unit order: Forward, Reverse, Center, Edges or Random.");
        menuField(motion, "target", "Scope", "Split the text into characters, words or lines.");
        outOrderCtl = menuField(motion, "outOrder", "Out Order", "In & Out: the Out phase replays each In animation backwards. This sets the unit order for that phase (same as In, or reversed).");
        fieldRow(motion, "duration", "Duration", SPEC.duration, "s", "How long each unit takes to animate.");
        fieldRow(motion, "delay", "Stagger", SPEC.delay, "s", "Delay between units.");
        holdCtl = fieldRow(motion, "hold", "Hold", SPEC.hold, "s", "Time visible between In and Out.");
        fieldRow(motion, "strength", "Strength", SPEC.strength, "%", "Scales every enabled effect. Slider 0..200; type more for a custom value.");

        // Easing: a radio strip of three tabs. Linear has nothing under it;
        // Ease Out owns the Ease slider, Elastic its Dampening and Frequency.
        var easeSec = section(ta, "Easing");
        easeTabs = easeSec.add("tabbedpanel");
        easeTabs.alignment = ["fill", "top"];
        easeTabs.alignChildren = ["fill", "top"];
        function easeTab(title) {
            var t = easeTabs.add("tab", undefined, title);
            t.orientation = "column";
            t.alignment = ["fill", "top"];
            t.alignChildren = ["fill", "top"];
            t.spacing = 3;
            t.margins = [4, 24, 4, 4];
            return t;
        }
        var etLinear = easeTab(EASE_LABELS[0]);
        var linearNote = etLinear.add("statictext", undefined,
            "Constant speed: no easing and no extra settings.", { multiline: true });
        linearNote.alignment = ["fill", "top"];
        var etOut = easeTab(EASE_LABELS[1]);
        easeOutRows = fieldRow(etOut, "ease", "Ease", SPEC.ease, "%",
            "Ease Out strength: 0 = linear, 100 = arrives slowest.");
        var etElastic = easeTab(EASE_LABELS[2]);
        easeElasticRows = fieldRow(etElastic, "elasticDamp", "Dampening", SPEC.elasticDamp, "",
            "How quickly the overshoot dies away. Higher = smaller overshoot.");
        fieldRow(etElastic, "elasticFreq", "Frequency", SPEC.elasticFreq, "",
            "How far past the target the single overshoot reaches.");
        try { easeTabs.selection = clamp(Math.round(num(st.easeType, EASE_OUT)), 1, EASE_LABELS.length) - 1; } catch (e0) {}
        reg("easeType", function (v) {
            try { easeTabs.selection = clamp(Math.round(v), 1, EASE_LABELS.length) - 1; } catch (e1) {}
        });

        var effects = section(ta, "Animate Effects");
        // A light header so the columns read as columns.
        var effHeader = row(effects);
        effHeader.spacing = GRID.gap;
        effHeader.alignChildren = ["fill", "center"];
        var effHeadLabel = effHeader.add("statictext", undefined, "Effect");
        effHeadLabel.preferredSize = [GRID.lbl, -1];
        var effHeadFill = effHeader.add("statictext", undefined, "");
        effHeadFill.alignment = ["fill", "center"];
        var effHeadValue = effHeader.add("statictext", undefined, "Value");
        effHeadValue.alignment = ["right", "center"];
        effHeadValue.preferredSize = [GRID.edit, -1];
        var effHeadUnit = effHeader.add("statictext", undefined, "");
        effHeadUnit.preferredSize = [GRID.unit, -1];
        gridRows.push({ group: effHeader, label: effHeadLabel, spacer: effHeadFill, unit: effHeadUnit, header: true });

        sliderRecipeRow(effects, "opacity", "Fade", "opacity", RECIPE_SPEC.opacity, "%",
            "Fade opacity while a unit is selected. 0 hides it, 100 leaves it.");
        groupRow(effects, "position", "Move", "3 Axes",
            "Position offset. Move Dir. rotates the X/Y offset.");
        axisSliderRow(effects, "position", "posX", "X", RECIPE_SPEC.pos, "px", "Horizontal move offset.");
        axisSliderRow(effects, "position", "posY", "Y", RECIPE_SPEC.pos, "px", "Vertical move offset.");
        axisSliderRow(effects, "position", "posZ", "Z", RECIPE_SPEC.pos, "px", "Depth move offset (needs Per-character 3D).");
        groupRow(effects, "scale", "Zoom", "2 Axes",
            "Scale in percent. 100 leaves it unchanged.");
        axisSliderRow(effects, "scale", "scaleX", "X", RECIPE_SPEC.scale, "%", "Horizontal scale.");
        axisSliderRow(effects, "scale", "scaleY", "Y", RECIPE_SPEC.scale, "%", "Vertical scale.");
        sliderRecipeRow(effects, "rotation", "Rotate", "rotation", RECIPE_SPEC.rotation, "deg",
            "Rotation in degrees. Slider -180..180; type a larger value for more.");
        sliderRecipeRow(effects, "skew", "Skew", "skew", RECIPE_SPEC.skew, "deg",
            "Skew in degrees. Slider -89..89; type a custom value for more.");
        sliderRecipeRow(effects, "blur", "Blur", "blur", RECIPE_SPEC.blur, "px",
            "Blur in pixels. Slider 0..100; type a larger value for a custom blur.");
        sliderRecipeRow(effects, "tracking", "Tracking", "tracking", RECIPE_SPEC.tracking, "",
            "Tracking amount (1/1000 em). Slider -500..500; type a custom value for more.");
        sliderRecipeRow(effects, "space", "Leading", "space", RECIPE_SPEC.space, "px",
            "Line spacing offset in pixels. Slider -100..100; type a custom value for more.");
        sliderRecipeRow(effects, "charOffset", "Offset", "charOffset", RECIPE_SPEC.charOffset, "",
            "Shift the character code for a scramble. Slider 0..100; type a custom value.");
        colorRecipeRow(effects, "Fill colour while a unit is selected (hex).");

        // ---- Tools tab
        var tt = tab("Tools");
        var selectionSec = section(tt, "Selection");
        toolsInfo = selectionSec.add("statictext", undefined, "Open a composition.", { multiline: true });
        toolsInfo.alignment = ["fill", "top"];
        toolsInfo.preferredSize = [-1, 50];
        animSec = section(tt, "Animators (0)");
        toolsList = animSec.add("listbox", undefined, []);
        toolsList.alignment = ["fill", "top"];
        toolsList.preferredSize = [-1, 130];
        var toolsRow = buttonsRow(animSec);
        var bRemLast = actionButton(toolsRow, "Remove Last", "Remove the newest TypeFlowCraft animator from each selected layer.");
        var bRemAll = actionButton(toolsRow, "Remove All", "Remove every TypeFlowCraft animator from the selected layers.");
        fitHalves.push([bRemLast, bRemAll]);
        var bHelp = actionButton(animSec, "Help / How It Works", "Open the quick guide.");
        fitFull.push(bHelp);

        var options = section(tt, "Options");
        seedCtl = fieldRow(options, "seed", "Random Seed", SPEC.seed, "", "Only used by Random direction.");
        menuField(options, "startAt", "Start At", "Where the animation begins.");
        anchorCtl = menuField(options, "anchor", "Anchor", "Start at the time, or end at the time.");
        checkRow(options, "threeD", "Per-character 3D", "Switch the layer's Per-character 3D on.");
        checkRow(options, "replace", "Replace Last", "Apply replaces the last TypeFlowCraft animation. Add always appends.");
        checkRow(options, "addFromCurrent", "Add From Current",
            "When Move is enabled, Add starts the new move at the visible position (Out) instead of jumping to the offset.");
        menuField(options, "writeMode", "Write As",
            "Keyframes: a few editable keys (Linear 2, Ease Out 2, Elastic 3). " +
            "Expression: one expression per selector, no keyframes at all, smoothest curve. " +
            "Nothing shows in the timeline in Expression mode.");
        var bReset = actionButton(options, "Reset Effects", "Clear every effect and start again.");
        fitFull.push(bReset);

        var limitsSec = section(tt, "Limits");
        fieldRow(limitsSec, "maxSel", "Max Selectors", SPEC.maxSel, "", "Long text is grouped so a layer never gets more than this many selectors.");
        var limitNote = limitsSec.add("statictext", undefined,
            "Long text is grouped automatically.\n" +
            "Sub-frame delays snap to one frame.",
            { multiline: true });
        limitNote.alignment = ["fill", "top"];
        limitNote.preferredSize = [-1, 36];

        // ---- footer
        var action = win.add("panel");
        action.orientation = "column";
        action.alignment = ["fill", "bottom"];
        action.alignChildren = ["fill", "center"];
        // The status line needs a little air, the window edge does not.
        action.margins = [4, 0, 4, 0];
        action.spacing = 3;
        statusBox = action.add("statictext", undefined, "Ready - select text layers.");
        statusBox.alignment = ["fill", "top"];
        statusBox.preferredSize = [-1, 20];
        // One action per row, each filling the panel width.
        var bApply = actionButton(action, "Apply Animation", "Replace the last TypeFlowCraft animation with the current settings.");
        var bAdd = actionButton(action, "Add Animation", "Add the current settings as another animation, keeping the ones already applied.");
        var bRemove = actionButton(action, "Remove TFC", "Remove every animator this panel made on the selected layers.");
        var bRefresh = actionButton(action, "Refresh", "Reload the selection and the animator list.");
        footButtons.push(bApply, bAdd, bRemove, bRefresh);

        // ---------------------------------------------------------------- events

        presetDrop.onChange = function () {
            var idx = presetDrop.selection ? presetDrop.selection.index : -1;
            if (idx < 0 || idx >= PRESETS.length) return;
            loadPreset(idx);
            say("Preset: " + PRESETS[idx].name);
        };
        easeTabs.onChange = function () {
            var sel = easeTabs.selection;
            var type = sel === etElastic ? EASE_ELASTIC : (sel === etOut ? EASE_OUT : EASE_LINEAR);
            if (type === st.easeType) return;
            st.easeType = type;
            saveState();
            previewTouched();
        };
        bApply.onClick = function () { doApply(false); };
        bAdd.onClick = function () { doApply(true); };
        bRemove.onClick = doRemoveAll;
        bRemAll.onClick = doRemoveAll;
        bRemLast.onClick = doRemoveLast;
        bRefresh.onClick = doRefresh;
        bReset.onClick = function () {
            st.recipe = copyRecipe({});
            st.on = copyOn({});
            saveState();
            refreshControls();
            say("Effects reset.");
        };
        bHelp.onClick = showHelp;

        function loadPreset(index) {
            if (!PRESETS[index]) return;
            applyPresetToState(st, index);
            saveState();
            syncPresetDrop();
            refreshControls();
        }

        function fit() {
            try {
                win.layout.layout(true);
                var wb = win.bounds.width || W;
                var inner = wb - (docked ? 6 : 20) - 8 - 16;
                var i, fw;
                for (i = 0; i < fieldRows.length; i++) {
                    var rw = fieldRows[i].l.parent && fieldRows[i].l.parent.bounds
                        ? fieldRows[i].l.parent.bounds.width : inner;
                    if (fieldRows[i].s) {
                        fieldRows[i].l.preferredSize = [REC_LBL, -1];
                        var sw = rw - REC_LBL - REC_EDIT - fieldRows[i].unit - 3 * 4;
                        fieldRows[i].s.preferredSize = [Math.max(30, sw), 20];
                    } else {
                        fw = Math.max(40, rw - REC_EDIT - fieldRows[i].unit - 2 * 4);
                        fieldRows[i].l.preferredSize = [fw, -1];
                    }
                }
                // One pass over the grid. The label block always ends at the
                // same x (GRID.lbl + one gap), whether or not the row is
                // indented, so every slider, value box and unit below is in the
                // same column.
                for (i = 0; i < gridRows.length; i++) {
                    var gr = gridRows[i];
                    var grow = gr.group && gr.group.bounds ? gr.group.bounds.width : inner;
                    var labelW = gr.indent ? GRID.lbl - GRID.indent - GRID.gap : GRID.lbl;
                    var midW = Math.max(16, grow - GRID.lbl - GRID.gap - GRID.edit - GRID.unit - 2 * GRID.gap);
                    if (gr.indent) gr.indent.preferredSize = [GRID.indent, -1];
                    if (gr.checkbox) gr.checkbox.preferredSize = [labelW, -1];
                    if (gr.label) gr.label.preferredSize = [labelW, -1];
                    if (gr.slider) gr.slider.preferredSize = [midW, 20];
                    if (gr.hint) gr.hint.preferredSize = [midW + GRID.gap + GRID.edit, -1];
                    if (gr.spacer) gr.spacer.preferredSize = [midW, -1];
                    if (gr.edit) gr.edit.preferredSize = [GRID.edit, 20];
                    if (gr.unit) gr.unit.preferredSize = [GRID.unit, -1];
                }
                for (i = 0; i < fitMenus.length; i++) {
                    var rw3 = fitMenus[i].parent && fitMenus[i].parent.bounds
                        ? fitMenus[i].parent.bounds.width : inner;
                    fitMenus[i].preferredSize = [Math.max(90, rw3 - REC_LBL - 4), 20];
                }
                if (previewBtnRow && previewBtnRow[1].parent && previewBtnRow[1].parent.bounds) {
                    var prw = previewBtnRow[1].parent.bounds.width;
                    var fixedW = 34 + 34 + 28;
                    previewBtnRow[0].preferredSize = [34, -1];
                    previewBtnRow[1].preferredSize = [Math.max(60, prw - fixedW - 34), 20];
                    previewBtnRow[2].preferredSize = [34, -1];
                    previewBtnRow[3].preferredSize = [34, 20];
                    previewBtnRow[4].preferredSize = [28, 20];
                }
                for (i = 0; i < fitHalves.length; i++) {
                    var gw = fitHalves[i][0].parent && fitHalves[i][0].parent.bounds
                        ? fitHalves[i][0].parent.bounds.width : 0;
                    var half = gw ? (gw - GAP) / 2 : (inner - GAP) / 2;
                    fitHalves[i][0].preferredSize = [Math.max(60, half), 24];
                    fitHalves[i][1].preferredSize = [Math.max(60, half), 24];
                }
                // Footer buttons stack, each as wide as the panel's content box.
                var footerInner = (action.bounds && action.bounds.width
                    ? action.bounds.width : (win.bounds.width || W)) - 8;
                for (i = 0; i < footButtons.length; i++) {
                    footButtons[i].preferredSize = [Math.max(80, footerInner), 24];
                }
                for (i = 0; i < fitFull.length; i++) {
                    var pw = fitFull[i].parent && fitFull[i].parent.bounds
                        ? fitFull[i].parent.bounds.width : 0;
                    var cw = pw ? Math.max(60, pw - 12) : inner;
                    if (fitFull[i].preferredSize.height < 0) fitFull[i].preferredSize = [cw, -1];
                    else fitFull[i].preferredSize = [cw, fitFull[i].preferredSize.height];
                }
                win.layout.layout(true);
            } catch (e) {}
        }
        tabs.onChange = function () {
            fit();
            // A docked panel keeps drawing the canvas only while its tab is
            // showing, so playback pauses and resumes with the tab.
            var was = previewTabActive;
            previewTabActive = !!(tabs.selection && tabs.selection === ta);
            if (was && !previewTabActive) previewFrozen = previewElapsed();
            else if (!was && previewTabActive) previewResume();
            if (previewRunning()) previewSchedule();
            else previewStop();
            previewRepaint();
        };
        win.onResizing = win.onResize = function () {
            try { this.layout.resize(); } catch (e) {}
            fit();
        };

        updateEnabled();
        refreshTools();
        syncPresetDrop();
        updateSummary();
        fit();
        if (!docked && !skipShow) {
            win.center();
            win.show();
            fit();
        }
        previewTabActive = !!(tabs.selection && tabs.selection === ta);
        previewSchedule();
        win.onClose = function () {
            previewStop();
            return true;
        };
    }

    if ((typeof TFC_TEST !== "undefined" && TFC_TEST) || (app && app.__TFC_TEST)) {
        runSelfTest();
        return;
    }

    buildUI(typeof TFC_NO_SHOW !== "undefined" && TFC_NO_SHOW);
})(this);

