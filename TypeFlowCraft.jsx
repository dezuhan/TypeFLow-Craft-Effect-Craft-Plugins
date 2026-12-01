// SPDX-License-Identifier: MIT
// Copyright (c) 2026 dezuhan (https://github.com/dezuhan)

/*
    TypeFlowCraft 1.6.1 for EffectCraft (and Adobe After Effects)

    A TypeFlow-style text animation panel with 69 presets. Pick a preset (or
    build a custom animation), choose how the text is split (characters,
    characters without spaces, words or lines), direction, per-unit duration,
    stagger, easing and bounce, then APPLY. Every unit gets its own Range
    Selector on one Text Animator and the selector Amount is keyed, so
    characters really animate one after another instead of a single wipe.
    Add Animation stacks another animation on the same text, so one layer can
    have Fade + Zoom + Bounce at once.

    Animators made by this panel are named "TypeFlowCraft - ...". Apply, Add
    and Remove only touch those.

    Install: copy TypeFlowCraft.jsx to EffectCraft's ScriptUI Panels folder
    (File > Scripts > Install ScriptUI Panel...), then open
    Window > TypeFlowCraft.jsx. It also runs as a floating window through
    File > Scripts > Run Script File...

    One Apply or Add is one undo step.
*/

(function TypeFlowCraft(host) {
    var NAME = "TypeFlowCraft", VERSION = "1.6.1", SECTION = "TypeFlowCraft";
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

    var MENU = {
        mode: { labels: MODE_LABELS },
        target: { labels: TARGET_LABELS },
        direction: { labels: DIR_LABELS },
        moveDir: { labels: ["Up", "Down", "Left", "Right"] },
        outOrder: { labels: ["Same As In", "Reverse In"] },
        startAt: { labels: START_LABELS },
        anchor: { labels: ANCHOR_LABELS },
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
        maxSel: { min: 10, max: MAX_SELECTORS_HARD, dec: 0, slider: false }
    };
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
            replace: true, threeD: false, addFromCurrent: true,
            cat: 1, preset: 2,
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

    function setEase(prop, index, easePct) {
        if (!prop) return;
        try {
            if (easePct <= 0) {
                prop.setInterpolationTypeAtKey(index, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
            } else {
                var infl = 10 + (clamp(easePct, 0, 100) / 100) * 56.67;
                var e = new KeyframeEase(0, infl);
                prop.setTemporalEaseAtKey(index, [e], [e]);
            }
        } catch (err) {}
    }

    // One transition from `from` to `to` over d seconds. With bounce > 0 the
    // value reaches the target early, springs back a little, then settles.
    // Selector Amount is 0..100, so the rebound is done by going part-way back.
    function bounceTransition(amt, start, d, from, to, state) {
        if (!amt) return 0;
        var b = clamp(num(state.bounce, 0), 0, 100) / 100;
        var i, keys;
        if (b <= 0) {
            amt.setValueAtTime(start, from);
            amt.setValueAtTime(start + d, to);
            setEase(amt, 1, state.ease);
            setEase(amt, 2, state.ease);
            return 2;
        }
        var span = from - to;
        var s1 = to + span * 0.42 * b;
        var frac = [0, 0.58, 0.80, 1.0];
        var vals = [from, to, s1, to];
        for (i = 0; i < 4; i++) amt.setValueAtTime(start + d * frac[i], vals[i]);
        for (i = 1; i <= 4; i++) setEase(amt, i, state.ease);
        return 4;
    }

    function animateAmount(amt, t0, outStart, state) {
        if (!amt) return 0;
        var d = Math.max(0.001, state.duration), keys = 0;
        if (state.mode === 2) {
            keys = bounceTransition(amt, t0, d, 0, 100, state);
        } else if (state.mode === 3) {
            keys += bounceTransition(amt, t0, d, 100, 0, state);
            keys += bounceTransition(amt, outStart, d, 0, 100, state);
        } else if (state.mode === 4) {
            keys += bounceTransition(amt, t0, d * 0.45, 0, 100, state);
            amt.setValueAtTime(t0 + d, 0);
            setEase(amt, keys + 1, state.ease);
            keys += 1;
        } else {
            keys = bounceTransition(amt, t0, d, 100, 0, state);
        }
        return keys;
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
            keyTotal += animateAmount(amt, t0, outBase + outPos * delay, state);
        }
        return {
            ok: true, count: count, chunks: need, step: plan.step,
            keys: keyTotal, end: base + total, animator: a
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
            check("amount keyed", amt.numKeys, 2);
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
            check("bounce keys", bamt.numKeys, 4);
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
        var bind = {}, fitMenus = [], fitHalves = [], fitFull = [], fitFooter = [], fieldRows = [], fitSpacers = [];
        var recipeRows = [], axisRows = [], visiblePresets = [];
        var presetList = null, presetInfo = null, presetTab = null, toolsInfo = null, toolsList = null;
        var statusBox = null, helpWin = null;
        var holdCtl = null, seedCtl = null, anchorCtl = null, outOrderCtl = null, animSec = null;
        var suppressList = false;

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

        function recipeRow(parent, onKey, label, vals, tip) {
            var g = row(parent), i, v, e, tag, unit = "";
            g.alignChildren = ["left", "center"];
            g.spacing = 4;
            if (onKey === "opacity") unit = "%";
            else if (onKey === "rotation" || onKey === "skew") unit = "deg";
            else if (onKey === "blur" || onKey === "space") unit = "px";
            var c = g.add("checkbox", undefined, label);
            c.value = !!st.on[onKey];
            c.preferredSize = [REC_LBL, -1];
            c.helpTip = tip;
            var edits = [], tags = [], valuesWidth = 0, valueCount = 0;
            for (i = 0; i < vals.length; i++) {
                v = vals[i];
                if (vals.length > 1) {
                    tag = g.add("statictext", undefined, v.tag || "");
                    tag.preferredSize = [8, -1];
                    tag.helpTip = tip;
                    tags.push(tag);
                    valuesWidth += 8;
                    valueCount++;
                }
                if (v.color) {
                    e = g.add("edittext", undefined, String(st.recipe[v.key]));
                    e.preferredSize = [60, 20];
                    valuesWidth += 60;
                } else {
                    e = g.add("edittext", undefined, fmt(st.recipe[v.key], v.spec.dec));
                    e.preferredSize = [vals.length > 1 ? 30 : 50, 20];
                    valuesWidth += vals.length > 1 ? 30 : 50;
                }
                valueCount++;
                e.helpTip = tip;
                try { e.justify = "right"; } catch (e0) {}
                (function (vv, ee) {
                    ee.onChange = function () {
                        if (vv.color) {
                            var col = parseColor(ee.text);
                            if (!col) { ee.text = String(st.recipe.color); return; }
                            st.recipe.color = colorHex(col);
                            ee.text = st.recipe.color;
                        } else {
                            var x = parseFloat(ee.text);
                            if (!isFinite(x)) x = st.recipe[vv.key];
                            x = roundTo(clamp(x, vv.spec.min, vv.spec.max), vv.spec.dec);
                            st.recipe[vv.key] = x;
                            ee.text = fmt(x, vv.spec.dec);
                        }
                        saveState();
                        updateSummary();
                    };
                })(v, e);
                (function (vv, ee) {
                    if (vv.color) reg("recipe." + vv.key, function (val) { ee.text = String(val); });
                    else reg("recipe." + vv.key, function (val) { ee.text = fmt(val, vv.spec.dec); });
                })(v, e);
                edits.push(e);
            }
            if (vals.length === 1 && !vals[0].color && unit) {
                var u = g.add("statictext", undefined, unit);
                u.preferredSize = [UNIT, -1];
                u.helpTip = tip;
                valuesWidth += UNIT;
                valueCount++;
            }
            if (vals.length === 1 && vals[0].color) {
                var uc = g.add("statictext", undefined, "");
                uc.preferredSize = [UNIT, -1];
                valuesWidth += UNIT;
                valueCount++;
            }
            if (valueCount > 1) valuesWidth += (valueCount - 1) * 4;
            c.onClick = function () {
                st.on[onKey] = !!c.value;
                saveState();
                updateEnabled();
                updateSummary();
            };
            reg("on." + onKey, function (v2) { c.value = !!v2; });
            recipeRows.push({ onKey: onKey, c: c, edits: edits, tags: tags, valuesWidth: valuesWidth });
            return c;
        }

        function sliderRecipeRow(parent, onKey, label, valKey, spec, unit, tip) {
            var g = row(parent), u = null;
            g.alignChildren = ["left", "center"];
            g.spacing = 4;
            var c = g.add("checkbox", undefined, label);
            c.value = !!st.on[onKey];
            c.preferredSize = [REC_LBL, -1];
            c.helpTip = tip;
            var sMin = spec.smin !== undefined ? spec.smin : spec.min;
            var sMax = spec.smax !== undefined ? spec.smax : spec.max;
            var s = g.add("slider", undefined, clamp(num(st.recipe[valKey], sMin), sMin, sMax), sMin, sMax);
            s.alignment = ["fill", "center"];
            s.preferredSize = [60, 20];
            s.helpTip = tip;
            var e = g.add("edittext", undefined, fmt(st.recipe[valKey], spec.dec));
            e.alignment = ["right", "center"];
            e.preferredSize = [REC_EDIT, 20];
            e.helpTip = tip;
            try { e.justify = "right"; } catch (e0) {}
            if (unit) {
                u = g.add("statictext", undefined, unit);
                u.preferredSize = [UNIT, -1];
                u.helpTip = tip;
            } else {
                u = g.add("statictext", undefined, "");
                u.preferredSize = [UNIT, -1];
            }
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
            recipeRows.push({ onKey: onKey, c: c, edits: [e], tags: [], s: s, isSlider: true, unitW: UNIT });
            return c;
        }

        function groupRow(parent, onKey, label, hint, tip) {
            var g = row(parent);
            g.spacing = 4;
            g.alignChildren = ["fill", "center"];
            var c = g.add("checkbox", undefined, label);
            c.value = !!st.on[onKey];
            c.preferredSize = [REC_LBL, -1];
            c.alignment = ["left", "center"];
            c.helpTip = tip;
            var pad = g.add("statictext", undefined, "");
            pad.alignment = ["fill", "center"];
            var hw = REC_EDIT + UNIT + 4;
            var h = g.add("statictext", undefined, hint);
            h.alignment = ["right", "center"];
            h.preferredSize = [hw, -1];
            h.helpTip = tip;
            fitSpacers.push({ pad: pad, fixed: REC_LBL + hw, gaps: 2 * 4 });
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
            var g = row(parent), u = null;
            g.alignChildren = ["fill", "center"];
            g.spacing = 4;
            var ind = g.add("statictext", undefined, "");
            ind.preferredSize = [12, -1];
            var l = g.add("statictext", undefined, axis + " Axis");
            l.alignment = ["left", "center"];
            l.preferredSize = [REC_LBL - 16, -1];
            l.helpTip = tip;
            var sMin = spec.smin !== undefined ? spec.smin : spec.min;
            var sMax = spec.smax !== undefined ? spec.smax : spec.max;
            var s = g.add("slider", undefined, clamp(num(st.recipe[valKey], sMin), sMin, sMax), sMin, sMax);
            s.alignment = ["fill", "center"];
            s.preferredSize = [60, 20];
            s.helpTip = tip;
            var e = g.add("edittext", undefined, fmt(st.recipe[valKey], spec.dec));
            e.alignment = ["right", "center"];
            e.preferredSize = [REC_EDIT, 20];
            e.helpTip = tip;
            try { e.justify = "right"; } catch (e0) {}
            if (unit) {
                u = g.add("statictext", undefined, unit);
                u.preferredSize = [UNIT, -1];
                u.helpTip = tip;
            }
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
            axisRows.push({ onKey: onKey, l: l, s: s, e: e, u: u, unitW: unit ? UNIT : 0 });
            return { l: l, s: s, e: e, u: u };
        }

        function colorRecipeRow(parent, tip) {
            var g = row(parent), u = null;
            g.alignChildren = ["fill", "center"];
            g.spacing = 4;
            var c = g.add("checkbox", undefined, "Color");
            c.value = !!st.on.color;
            c.preferredSize = [REC_LBL, -1];
            c.helpTip = tip;
            var pad = g.add("statictext", undefined, "");
            pad.alignment = ["fill", "center"];
            var e = g.add("edittext", undefined, String(st.recipe.color));
            e.alignment = ["right", "center"];
            e.preferredSize = [REC_EDIT, 20];
            e.helpTip = tip;
            try { e.justify = "right"; } catch (e0) {}
            u = g.add("statictext", undefined, "");
            u.preferredSize = [UNIT, -1];
            fitSpacers.push({ pad: pad, fixed: REC_LBL + REC_EDIT + UNIT, gaps: 3 * 4 });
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
            recipeRows.push({ onKey: "color", c: c, edits: [e], tags: [], isColor: true });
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
            if (key === "cat") rebuildPresetList();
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
            if (!presetInfo) return;
            var p = st.preset >= 1 && st.preset <= PRESETS.length ? PRESETS[st.preset - 1] : null;
            presetInfo.text =
                (p ? p.name + " - " + p.cat : "Custom") + "\n" +
                recipeSummary() + "\n" +
                MODE_LABELS[st.mode - 1] + " - " + TARGET_LABELS[st.target - 1] + " - " +
                DIR_LABELS[st.direction - 1] + " - Move " + MENU.moveDir.labels[st.moveDir - 1] + "\n" +
                fmt(st.duration, 2) + " s/unit + " + fmt(st.delay, 3) + " s stagger\n" +
                unitSummary();
        }

        function updateEnabled() {
            var i, j, r, on;
            for (i = 0; i < recipeRows.length; i++) {
                r = recipeRows[i];
                on = !!st.on[r.onKey];
                r.c.value = on;
                for (j = 0; j < r.edits.length; j++) r.edits[j].enabled = on;
                for (j = 0; j < r.tags.length; j++) r.tags[j].enabled = on;
                if (r.s) r.s.enabled = on;
            }
            for (i = 0; i < axisRows.length; i++) {
                on = !!st.on[axisRows[i].onKey];
                axisRows[i].s.enabled = on;
                axisRows[i].e.enabled = on;
                axisRows[i].l.enabled = on;
                if (axisRows[i].u) axisRows[i].u.enabled = on;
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

        function rebuildPresetList() {
            if (!presetList) return;
            var cat = CATS[clamp(st.cat, 1, CATS.length) - 1];
            var i, j, sel = -1;
            visiblePresets = [];
            suppressList = true;
            presetList.removeAll();
            for (i = 0; i < PRESETS.length; i++) {
                if (cat === "All" || PRESETS[i].cat === cat) {
                    visiblePresets.push(i);
                    presetList.add("item", PRESETS[i].name);
                }
            }
            for (j = 0; j < visiblePresets.length; j++) {
                if (visiblePresets[j] === st.preset - 1) { sel = j; break; }
            }
            if (sel >= 0) {
                presetList.selection = sel;
            } else {
                try { presetList.selection = null; } catch (e) {}
            }
            suppressList = false;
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
            setUI("cat", st.cat);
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
                "2. Set the controls in the Animation tab, or load a preset.\n" +
                "3. Press Apply Animation at the bottom.\n\n" +
                "Move Dir: Up / Down / Left / Right rotates the Move offset.\n" +
                "Mode: In & Out, In, Out, Emphasis.\n" +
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
        win.spacing = 4;
        win.margins = docked ? [3, 3, 3, 3] : [8, 8, 8, 8];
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
        var motion = section(ta, "Animate");
        menuField(motion, "moveDir", "Move Dir.", "Movement direction for the Move offset: Up, Down, Left or Right.");
        fieldRow(motion, "bounce", "Bounce", SPEC.bounce, "%", "0 = off. Higher gives one spring back.");
        menuField(motion, "mode", "Mode", "In & Out, In, Out or Emphasis.");
        menuField(motion, "direction", "Direction", "Unit order: Forward, Reverse, Center, Edges or Random.");
        menuField(motion, "target", "Scope", "Split the text into characters, words or lines.");
        outOrderCtl = menuField(motion, "outOrder", "Out Order", "For In & Out: same order as In, or reverse.");
        fieldRow(motion, "duration", "Duration", SPEC.duration, "s", "How long each unit takes to animate.");
        fieldRow(motion, "delay", "Stagger", SPEC.delay, "s", "Delay between units.");
        fieldRow(motion, "ease", "Ease", SPEC.ease, "%", "0 = linear, 100 = strongest ease.");
        holdCtl = fieldRow(motion, "hold", "Hold", SPEC.hold, "s", "Time visible between In and Out.");
        fieldRow(motion, "strength", "Strength", SPEC.strength, "%", "Scales every enabled effect. Slider 0..200; type more for a custom value.");

        var effects = section(ta, "Animate Effects");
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

        // ---- Presets tab
        var tp = tab("Presets");
        presetTab = tp;
        var lib = section(tp, "Preset Library");
        menuField(lib, "cat", "Category", "Filter the preset list by category.");
        presetList = lib.add("listbox", undefined, []);
        presetList.alignment = ["fill", "top"];
        presetList.preferredSize = [-1, 160];
        presetList.helpTip = "Click a preset to load it. Double-click to apply it.";
        presetInfo = lib.add("statictext", undefined, "", { multiline: true });
        presetInfo.alignment = ["fill", "top"];
        presetInfo.preferredSize = [-1, 104];
        var bApplyPreset = actionButton(lib, "Apply Preset", "Apply the current settings to the selected text layers.");
        fitFull.push(bApplyPreset);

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
        action.margins = [8, 4, 8, 6];
        action.spacing = 3;
        statusBox = action.add("statictext", undefined, "Ready - select text layers.");
        statusBox.alignment = ["fill", "top"];
        statusBox.preferredSize = [-1, 20];
        var actionRow = buttonsRow(action);
        var bApply = actionButton(actionRow, "Apply Animation", "Replace the last TypeFlowCraft animation with the current settings.");
        var bAdd = actionButton(actionRow, "Add Animation", "Add the current settings as another animation, keeping the ones already applied.");
        fitFooter.push([bApply, bAdd]);
        var footRow = buttonsRow(action);
        var bRemove = actionButton(footRow, "Remove TFC", "Remove every animator this panel made on the selected layers.");
        var bRefresh = actionButton(footRow, "Refresh", "Reload the selection and the animator list.");
        fitFooter.push([bRemove, bRefresh]);

        // ---------------------------------------------------------------- events

        presetList.onChange = function () {
            if (suppressList) return;
            var idx = presetList.selection ? presetList.selection.index : -1;
            if (idx < 0 || idx >= visiblePresets.length) return;
            loadPreset(visiblePresets[idx]);
            say("Preset: " + PRESETS[visiblePresets[idx]].name);
        };
        presetList.onDoubleClick = function () {
            var idx = presetList.selection ? presetList.selection.index : -1;
            if (idx >= 0 && idx < visiblePresets.length) {
                loadPreset(visiblePresets[idx]);
                doApply(false);
            }
        };
        bApplyPreset.onClick = function () { doApply(false); };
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
                for (i = 0; i < recipeRows.length; i++) {
                    var rw2 = recipeRows[i].c.parent && recipeRows[i].c.parent.bounds
                        ? recipeRows[i].c.parent.bounds.width : inner;
                    if (recipeRows[i].isSlider || recipeRows[i].isColor) {
                        recipeRows[i].c.preferredSize = [REC_LBL, -1];
                        if (recipeRows[i].isSlider) {
                            var sw2 = rw2 - REC_LBL - REC_EDIT - recipeRows[i].unitW - 3 * 4;
                            recipeRows[i].s.preferredSize = [Math.max(30, sw2), 20];
                        }
                    } else {
                        recipeRows[i].c.preferredSize = [Math.max(70, rw2 - recipeRows[i].valuesWidth - GAP), -1];
                    }
                }
                for (i = 0; i < axisRows.length; i++) {
                    var rw3 = axisRows[i].l.parent && axisRows[i].l.parent.bounds
                        ? axisRows[i].l.parent.bounds.width : inner;
                    axisRows[i].l.preferredSize = [REC_LBL - 16, -1];
                    var sw3 = rw3 - REC_LBL - REC_EDIT - axisRows[i].unitW - 3 * 4;
                    axisRows[i].s.preferredSize = [Math.max(30, sw3), 20];
                }
                for (i = 0; i < fitSpacers.length; i++) {
                    var rw4 = fitSpacers[i].pad.parent && fitSpacers[i].pad.parent.bounds
                        ? fitSpacers[i].pad.parent.bounds.width : inner;
                    fitSpacers[i].pad.preferredSize =
                        [Math.max(0, rw4 - fitSpacers[i].fixed - fitSpacers[i].gaps), -1];
                }
                for (i = 0; i < fitMenus.length; i++) {
                    var rw3 = fitMenus[i].parent && fitMenus[i].parent.bounds
                        ? fitMenus[i].parent.bounds.width : inner;
                    fitMenus[i].preferredSize = [Math.max(90, rw3 - REC_LBL - 4), 20];
                }
                for (i = 0; i < fitHalves.length; i++) {
                    var gw = fitHalves[i][0].parent && fitHalves[i][0].parent.bounds
                        ? fitHalves[i][0].parent.bounds.width : 0;
                    var half = gw ? (gw - GAP) / 2 : (inner - GAP) / 2;
                    fitHalves[i][0].preferredSize = [Math.max(60, half), 24];
                    fitHalves[i][1].preferredSize = [Math.max(60, half), 24];
                }
                var footerInner = footRow.bounds && footRow.bounds.width
                    ? footRow.bounds.width : Math.max(120, (action.bounds.width || inner) - 16);
                for (i = 0; i < fitFooter.length; i++) {
                    fitFooter[i][0].preferredSize = [Math.max(60, (footerInner - GAP) / 2), 24];
                    fitFooter[i][1].preferredSize = [Math.max(60, (footerInner - GAP) / 2), 24];
                }
                for (i = 0; i < fitFull.length; i++) {
                    var pw = fitFull[i].parent && fitFull[i].parent.bounds
                        ? fitFull[i].parent.bounds.width : 0;
                    var cw = pw ? Math.max(60, pw - 12) : inner;
                    if (fitFull[i].preferredSize.height < 0) fitFull[i].preferredSize = [cw, -1];
                    else fitFull[i].preferredSize = [cw, fitFull[i].preferredSize.height];
                }
                if (presetTab && presetList && presetTab.bounds.height > 0 && presetList.bounds.height > 0) {
                    var targetTabs = tabs.bounds.height;
                    var otherH = presetTab.bounds.height - presetList.bounds.height;
                    var desired = targetTabs - otherH;
                    if (desired > 60) presetList.preferredSize = [-1, desired];
                }
                win.layout.layout(true);
            } catch (e) {}
        }
        tabs.onChange = function () { fit(); };
        win.onResizing = win.onResize = function () {
            try { this.layout.resize(); } catch (e) {}
            fit();
        };

        updateEnabled();
        refreshTools();
        rebuildPresetList();
        updateSummary();
        fit();
        if (!docked && !skipShow) {
            win.center();
            win.show();
            fit();
        }
    }

    if ((typeof TFC_TEST !== "undefined" && TFC_TEST) || (app && app.__TFC_TEST)) {
        runSelfTest();
        return;
    }

    buildUI(typeof TFC_NO_SHOW !== "undefined" && TFC_NO_SHOW);
})(this);

