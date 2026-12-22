    // =====================================================================================
    //  3. TRANSITIONS AND TITLES
    //  Transitions have no keys: p is computed from the layer's in to out point,
    //  so trimming the layer on the timeline changes the speed.
    // =====================================================================================

    var PDECL = "var p=Math.max(0,Math.min(1,(time-inPoint)/(outPoint-inPoint-thisComp.frameDuration)));";
    var QF = "function Q(p,a,b){var x=Math.max(0,Math.min(1,(p-a)/(b-a)));return x<0.5?8*x*x*x*x:1-Math.pow(2-2*x,4)/2;}";
    function transHead(n) {
        return MARK + RND + QF + PDECL + "var N=" + num(n) + ",W=thisComp.width,H=thisComp.height,q=Q(p,0,1),h=Math.sin(Math.PI*p),h2=Math.min(1,h*1.12);";
    }
    function col(c) { return hex(typeof c === "number" ? COLORS[c] : c); }
    function newSolid(c, color, name, w, h, t0, t1) {
        var s = c.layers.addSolid(color, name, Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c.pixelAspect || 1);
        s.name = name; s.inPoint = t0; s.outPoint = t1;
        return s;
    }

    // The cut: where the later of two selected layers starts, otherwise the playhead.
    function cutTime(c) {
        var s = c.selectedLayers;
        if (s.length === 2) {
            var a = s[0].inPoint < s[1].inPoint ? s[0] : s[1], b = a === s[0] ? s[1] : s[0];
            if (b.inPoint > a.inPoint) return b.inPoint;
        }
        return c.time;
    }
    function addTransition(c, pr, o) {
        var d = pr.d, dur = o.dur || 0.8, t = cutTime(c), f = c.frameDuration, H = transHead(o.n === undefined ? 1 : o.n), made = [], i, s;
        var t0 = Math.max(0, Math.round((t - dur / 2) / f) * f), t1 = Math.min(c.duration, t0 + Math.max(4 * f, Math.round(dur / f) * f)), nm = "TC \u25B8 " + pr.name;
        var sel = c.selectedLayers;
        if (d.adj) {
            s = newSolid(c, [1, 1, 1], nm, c.width, c.height, t0, t1); s.adjustmentLayer = true;
            for (i = 0; i < d.adj.length; i++) setParams(addFx(s, d.adj[i][0], "TC FX" + (i + 1)), d.adj[i][1], H);
            if (d.fade) tp(s, "op").expression = H + "100*Math.min(1,h*5)";
            made.push(s);
        }
        for (i = 0; d.sol && i < d.sol.length; i++) {
            var q = d.sol[i];
            s = newSolid(c, col(q.c), nm + (d.sol.length > 1 ? " " + (i + 1) : ""), c.width * (q.w ? Number(q.w) : 1), c.height * (q.h ? Number(q.h) : 1), t0, t1);
            if (q.x || q.y) tp(s, "pos").expression = H + "[W*(" + (q.x || "0.5") + "),H*(" + (q.y || "0.5") + ")]";
            if (q.rot) tp(s, "rot").setValue(q.rot);
            if (q.o) tp(s, "op").expression = H + "100*(" + q.o + ")";
            if (q.blur) addFx(s, "ADBE Gaussian Blur 2", "TC Blur").property("Blurriness").setValue(q.blur * c.height / 1080);
            if (q.add) s.blendingMode = BlendingMode.SCREEN;
            made.push(s);
        }
        for (i = 0; d.bars && i < d.bars; i++) {
            var hx = d.axis === "x", sz = (hx ? c.height : c.width) / d.bars, a = i * 0.025, sg = i % 2 ? -1 : 1;
            s = newSolid(c, col(i % 2 ? 1 : 0), nm + " " + (i + 1), hx ? c.width * 1.02 : sz + 2, hx ? sz + 2 : c.height * 1.02, t0, t1);
            var mv = "0.5+" + (sg * 1.05) + "*(1-Q(p," + num(a) + "," + num(a + 0.34) + "))*-1+" + (sg * 1.05) + "*Q(p," + num(0.54 + a) + "," + num(0.54 + a + 0.33) + ")", fx0 = num((i + 0.5) / d.bars);
            tp(s, "pos").expression = H + (hx ? "[W*(" + mv + "),H*" + fx0 + "]" : "[W*" + fx0 + ",H*(" + mv + ")]");
            made.push(s);
        }
        if (d.circ) {
            var diag = Math.sqrt(c.width * c.width + c.height * c.height) * 1.03;
            for (i = 1; i >= 0; i--) {
                s = c.layers.addShape(); s.name = nm + " " + (2 - i); s.inPoint = t0; s.outPoint = t1;
                var gr = shapeGroup(s, "Circle"), el = gr.addProperty("ADBE Vector Shape - Ellipse");
                el.property("ADBE Vector Ellipse Size").expression = H + "var x=" + num(diag) + "*(Q(p," + (i ? "0,0.42" : "0.08,0.48") + ")-Q(p," + (i ? "0.6,1" : "0.52,0.92") + "));[x,x]";
                gr.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(col(i ? 1 : 0).concat([1]));
                tp(s, "pos").setValue([c.width / 2, c.height / 2]);
                made.push(s);
            }
        }
        for (i = 0; i < made.length; i++) { made[i].label = 11; made[i].comment = APP + " transition: trim the layer to change its speed"; }
        for (i = 0; i < sel.length; i++) sel[i].selected = true;
        for (i = 0; i < made.length; i++) made[i].selected = false;
        return { t0: t0, t1: t1, n: made.length };
    }

    // --- shape helpers ---
    function shapeGroup(s, name) {
        var g = s.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name;
        return g.property("ADBE Vectors Group");
    }
    function rectIn(g, w, h, x, y, round) {
        var r = g.addProperty("ADBE Vector Shape - Rect");
        r.property("ADBE Vector Rect Size").setValue([w, h]); r.property("ADBE Vector Rect Position").setValue([x || 0, y || 0]);
        if (round) r.property("ADBE Vector Rect Roundness").setValue(round);
        return r;
    }
    function fillIn(g, color) { var f = g.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(color.concat([1])); return f; }
    function strokeIn(g, color, w) {
        var f = g.addProperty("ADBE Vector Graphic - Stroke"); f.property("ADBE Vector Stroke Color").setValue(color.concat([1]));
        f.property("ADBE Vector Stroke Width").setValue(w); f.property("ADBE Vector Stroke Line Cap").setValue(2); return f;
    }
    function box(c, name, w, h, x, y, color, round) {
        var s = c.layers.addShape(); s.name = name;
        var g = shapeGroup(s, name); rectIn(g, w, h, 0, 0, round); fillIn(g, color);
        tp(s, "pos").setValue([x, y]); return s;
    }
    function text(c, str, size, x, y, color, just, bold) {
        var l = c.layers.addText(str), p = l.property("ADBE Text Properties").property("ADBE Text Document"), v = p.value;
        v.fontSize = size; v.applyFill = true; v.fillColor = color;
        v.justification = just === "c" ? ParagraphJustification.CENTER_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
        if (bold) { try { v.fauxBold = true; } catch (e) {} }
        p.setValue(v); l.name = str.substr(0, 24);
        tp(l, "pos").setValue([x, y]); return l;
    }
    function sizeOf(l) { var r = l.sourceRectAtTime(0, false); return [r.width, r.height, r.left, r.top]; }
    // Entrance + exit with the built-in presets
    function anim(l, id, d0, dur, outId, o) {
        var c = l.containingComp, meta = getMeta(l), pr = BYID[id], k, oo = { dur: dur || pr.d.t, n: 1 };
        for (k in (o || {})) oo[k] = o[k];
        makeInst(l, meta, pr, "in", oo, d0);
        if (outId !== null) {
            var po = BYID[outId || id], od = Math.min(0.6, po.d.t);
            makeInst(l, meta, po, "out", { dur: od, n: 1, a: oo.a }, Math.max(0, 0.35 - d0 * 0.5));
        }
        finish(l, meta);
    }
    function folder() {
        var old = null;
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem) { if (it.name === APP) return it; if (!old && isOldName(it.name)) old = it; } }
        if (old) { old.name = APP; return old; }      // the folder made under the earlier name takes the new one
        return app.project.items.addFolder(APP);
    }

    // --- titles: each one is a precomp with real, editable text layers. Its settings live in the comment of the layer
    // in your comp, so a selected title can be changed later: texts, text animation, colors, fonts, size, place, length, style.
    // Changing them builds the precomp's layers again (edits made by hand inside the precomp are not kept).
    var TTAG = "\u27E6" + APP + " Title\u27E7", OLDTTAG = "\u27E6TiteCraft Title\u27E7", TEND = "\u27E6/Title\u27E7";
    function tcom(l) { return (l.comment || "").split(OLDTTAG).join(TTAG); }   // titles made under the earlier name read as new ones
    var TITLE_EL = [["Title", null, null], ["Subtitle", null, null], ["Accent", null, "w"], ["Box", null, null]];   // [part, -, has a width]
    function titleParts(pr, acc) {         // the style's own colors and fonts; acc: the accent colors when the title was made
        var n = pr.name, A = toHex(hex(acc ? acc[0] : COLORS[0])), C3 = toHex(hex(acc ? acc[1] : COLORS[2])), WH = "#ffffff", DK = "#12141c", G = "#b8bfd1";
        var T = function (c, b) { return { c: c, f: "Inter", st: b ? "Bold" : "Regular" }; }, out = { Title: T(n === "Neon Glow" ? A : WH, n !== "Quote") };
        if (n !== "Social Handle") out.Subtitle = T(n === "Lower Third Box" || n === "News Bar" ? DK : n === "Kinetic Slam" ? C3 : n === "Glitch Title" ? A : G, n === "Kinetic Slam" || n === "Glitch Title");
        if (n !== "Kinetic Slam" && n !== "Glitch Title") out.Accent = { c: A };
        var w = { "Lower Third Line": 8, "Lower Third Minimal": 4, "Clean Center": 5, "Framed": 6, "Name Tag": 10, "Corner Bracket": 5, "Split Line": 4, "Underline Pop": 16, "Type On": 12, "Neon Glow": 3 }[n]; if (w) out.Accent.w = w;
        if (n === "Lower Third Box" || n === "News Bar") out.Box = { c: WH }; if (n === "Social Handle" || n === "Name Tag" || n === "Split Lower") out.Box = { c: DK };
        return out;
    }
    function mergeParts(df, el) { var out = {}, k, q; for (k in df) { out[k] = {}; for (q in df[k]) out[k][q] = df[k][q]; if (el && el[k]) for (q in el[k]) if (el[k][q] !== undefined && (q !== "w" || df[k].w !== undefined)) out[k][q] = el[k][q]; } return out; }
    // A title inserted by an earlier version has no settings stored: its precomp ("TC <style>" in the panel's folder)
    // is read instead (texts, length, accent color, place), and the settings are written the first time it is changed.
    function legacyStyle(t) {
        try { if (!(t instanceof CompItem) || !t.parentFolder || (t.parentFolder.name !== APP && !isOldName(t.parentFolder.name))) return null; } catch (e) { return null; }
        var r = /^TC (.+?)(?: \d+)?$/.exec(t.name); return r && BYID["titles:" + r[1]] ? r[1] : null;
    }
    function legacyTitle(l) {
        var t = l.source, n = legacyStyle(t); if (!n) return null;
        var T = [], acc0 = null, acc1 = null, i, num = null;
        function shapeColor(x) { var out = null; (function w(p) { for (var k = 1; k <= p.numProperties && !out; k++) { var q = p.property(k); if (q.matchName === "ADBE Vector Fill Color" || q.matchName === "ADBE Vector Stroke Color") out = q.value; else if (q.numProperties) w(q); } })(x.property("ADBE Root Vectors Group")); return out; }
        for (i = 1; i <= t.numLayers; i++) {
            var x = t.layer(i);
            if (isText(x)) { var v = textDoc(x).value; T.push({ s: v.text, z: v.fontSize, y: tp(x, "pos").value[1], c: v.fillColor }); }
            else if (!acc0 && n !== "Social Handle" || n === "Social Handle" && x.name === "Circle") { try { var sc = shapeColor(x); if (sc) acc0 = sc; } catch (e) {} }
        }
        T = T.filter(function (q) {
            if (q.s === "@") return false;
            if (q.s === "\u201C") { acc0 = q.c; return false; }
            if (n === "Chapter" && /^\d+$/.test(q.s) && q.z === Math.max.apply(null, T.map(function (k) { return k.z; }))) { num = q.s; acc0 = q.c; return false; }
            return true;
        });
        T.sort(function (a, b) { return b.z - a.z; });
        var t1 = "", t2 = "", sub = null;
        if (n === "Big Stack") { if (T.length > 1) sub = T.pop(); var ws = T.slice().sort(function (a, b) { return a.y - b.y; }); t1 = ws.map(function (q) { return q.s; }).join(" "); if (ws[1]) acc0 = ws[1].c; }
        else { t1 = T[0] ? T[0].s : ""; sub = T[1] || null; }
        if (sub) t2 = n === "Quote" ? sub.s.replace(/^\u2014\s*/, "") : sub.s;
        if (n === "Glitch Title" && sub) acc0 = sub.c; if (n === "Kinetic Slam" && sub) acc1 = sub.c;
        var c = l.containingComp, TR_ = l.property(TR), an = TR_.property("ADBE Anchor Point").value, scl = TR_.property("ADBE Scale").value;
        var m = { name: n, t1: t1, t2: t2 || "Subtitle goes here", show2: !!sub || n === "Social Handle", tanim: "", dur: t.duration, n: Math.round(scl[0]) / 100 || 1, a: null, el: {},
            acc: [acc0 ? toHex(acc0) : toHex(hex(COLORS[0])), acc1 ? toHex(acc1) : toHex(hex(COLORS[2]))], pp: [an[0] - t.width / 2 + c.width / 2, an[1] - t.height / 2 + c.height / 2] };
        if (num) m.num = num;
        return m;
    }
    function titleOf(l) { try { return l && l.source instanceof CompItem && (tcom(l).indexOf(TTAG) >= 0 || legacyStyle(l.source)) ? l : null; } catch (e) { return null; } }
    function getTitle(l) { var c = tcom(l), i = c.indexOf(TTAG), j = c.indexOf(TEND); if (i < 0 || j < i) return legacyTitle(l); try { return JSON.parse(c.substring(i + TTAG.length, j)); } catch (e) { return null; } }
    // The title whose precomp is open in the viewer (you double-clicked it): its layer in the comp that uses it
    function openTitle() {
        var c = app.project.activeItem; if (!(c instanceof CompItem) || !/^TC /.test(c.name)) return null;
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (!(it instanceof CompItem) || it.id === c.id) continue; for (var j = 1; j <= it.numLayers; j++) { var l = it.layer(j), sr = l.source; if (sr && sr.id === c.id && titleOf(l) && getTitle(l)) return l; } }
        return null;
    }
    function putTitle(l, m) { var c = l.comment || "", ti = tagAt(c); l.comment = TTAG + JSON.stringify(m) + TEND + (ti >= 0 ? c.substr(ti) : ""); }
    // Only the parts the title really has: no subtitle (and no box under it) when it is off or empty, no second color in Big Stack with one word
    function presentParts(pr, m, P) {
        if (!(m.show2 !== false && (m.t2 || "") !== "")) { delete P.Subtitle; if (/^(Lower Third Box|News Bar|Split Lower)$/.test(pr.name)) delete P.Box; }     // their box sits under the subtitle
        if (pr.name === "Big Stack" && (m.t1 || "").replace(/^\s+|\s+$/g, "").split(/\s+/).length < 2) delete P.Accent;
        return P;
    }
    function readTitle(l) {               // the settings plus every part the style has, with its color, width and font
        var m = getTitle(l), pr = m && BYID["titles:" + m.name]; if (!pr) return null;
        return { name: m.name, t1: m.t1, t2: m.t2, show2: m.show2 !== false, tanim: m.tanim || "", dur: m.dur, n: m.n, a: m.a === undefined ? null : m.a, el: presentParts(pr, m, mergeParts(titleParts(pr, m.acc), m.el)),
            caps: !!m.caps, trk: m.trk || 0, out: m.out !== false, op: m.op === undefined ? 100 : m.op, mg: m.mg === undefined ? 6 : m.mg, side: m.side || null, vside: m.vside || null };
    }

    var ANIM = anim;
    function buildTitle(t, pr, m) {
        var anim = function (l, id, d0, dur, outId) { ANIM(l, id, d0, dur, m.out === false ? null : outId); };    // Animate Out off: everything stays to the end
        var W = t.width, H = t.height, u = Math.min(W, H) / 1080, n = pr.name, P = mergeParts(titleParts(pr, m.acc), m.el);
        var T1 = m.t1 || " ", T2 = m.t2 || "", sub = !!P.Subtitle && m.show2 !== false && T2 !== "", X = 110 * u + (W > H ? 20 * u : 0), Y = H - 200 * u, a, b, s, z, w, i, g, k;
        var wA = P.Accent && P.Accent.w !== undefined ? Math.max(0, P.Accent.w) * u : 0;
        function C(p) { return hex(P[p].c); }
        function TX(str, size, x, y, colorOf, fontOf, just, name) {     // a text in the color of one part and the font of another
            var l = text(t, str, size, x, y, C(colorOf), just); setFont(l, P[fontOf].f, P[fontOf].st); l.name = name;
            if (/^(Title|Subtitle)/.test(name)) textStyle(l, /^Title/.test(name) && m.caps ? true : undefined, m.trk || 0);    // ALL CAPS: the title; spacing: title and subtitle
            return l;
        }
        // the title and the subtitle: the style's own animation, or the Text preset chosen in the panel (in and out)
        function TA(l, id, d0, dur, outId) { if (m.tanim && BYID[m.tanim]) anim(l, m.tanim, d0); else anim(l, id, d0, dur, outId); }

        if (n === "Lower Third Line") {
            var lh = (sub ? 118 : 76) * u; b = box(t, "Line", Math.max(0.5, wA), lh, X, Y - 71 * u + lh / 2, C("Accent")); anim(b, "motion:Stretch Y", 0, 0.5);
            a = TX(T1, 64 * u, X + 34 * u, Y - 14 * u, "Title", "Title", "l", "Title"); TA(a, "motion:Slide from Mask", 0.2, 0.8);
            if (sub) { s = TX(T2, 32 * u, X + 36 * u, Y + 36 * u, "Subtitle", "Subtitle", "l", "Subtitle"); TA(s, "motion:Slide from Mask", 0.35, 0.8); }
        } else if (n === "Lower Third Box") {
            a = TX(T1, 58 * u, X + 30 * u, Y, "Title", "Title", "l", "Title"); z = sizeOf(a);
            if (sub) { s = TX(T2, 30 * u, X + 30 * u, Y + 72 * u, "Subtitle", "Subtitle", "l", "Subtitle"); w = sizeOf(s); }
            b = box(t, "Box 1", z[0] + 60 * u, 92 * u, X + (z[0] + 60 * u) / 2, Y - 20 * u, C("Accent")); b.moveToEnd();
            if (sub) { i = box(t, "Box 2", w[0] + 60 * u, 54 * u, X + (w[0] + 60 * u) / 2, Y + 61 * u, C("Box")); i.moveToEnd(); }
            anim(b, "motion:Wipe", 0, 0.7); if (sub) anim(i, "motion:Wipe", 0.18, 0.7);
            TA(a, "motion:Rise from Mask", 0.3, 0.8); if (sub) TA(s, "motion:Rise from Mask", 0.45, 0.8);
        } else if (n === "Lower Third Minimal") {
            a = TX(T1, 56 * u, X, Y - 20 * u, "Title", "Title", "l", "Title"); z = sizeOf(a); TA(a, "motion:Rise from Mask", 0.15, 0.8);
            b = box(t, "Line", z[0], Math.max(0.5, wA), X + z[0] / 2, Y + 8 * u, C("Accent")); anim(b, "motion:Wipe", 0, 0.8);
            if (sub) { s = TX(T2, 30 * u, X, Y + 50 * u, "Subtitle", "Subtitle", "l", "Subtitle"); TA(s, "motion:Fade Drop", 0.4, 0.7); }
        } else if (n === "Social Handle") {
            k = t.layers.addShape(); k.name = "Circle"; g = shapeGroup(k, "Circle"); g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([110 * u, 110 * u]); fillIn(g, C("Accent"));
            tp(k, "pos").setValue([X + 55 * u, Y - 10 * u]);
            i = TX("@", 60 * u, X + 55 * u, Y + 8 * u, "Title", "Title", "c", "Icon");
            a = TX(T1, 52 * u, X + 150 * u, Y + 8 * u, "Title", "Title", "l", "Title"); z = sizeOf(a);
            b = box(t, "Pill", z[0] + 130 * u, 84 * u, X + 60 * u + (z[0] + 130 * u) / 2, Y - 10 * u, C("Box"), 42 * u); b.moveToEnd();
            anim(k, "motion:Pop Elastic", 0, 1.0, "motion:Pop"); anim(i, "motion:Pop Elastic", 0.12, 1.0, "motion:Pop");
            anim(b, "motion:Wipe", 0.25, 0.7); TA(a, "motion:Slide from Mask", 0.45, 0.7);
        } else if (n === "Clean Center") {
            a = TX(T1, 120 * u, W / 2, H / 2, "Title", "Title", "c", "Title"); TA(a, "text:Mask Rise", 0.1, 1.1);
            b = box(t, "Line", 160 * u, Math.max(0.5, wA), W / 2, H / 2 + 52 * u, C("Accent")); anim(b, "motion:Stretch X", 0.4, 0.7);
            if (sub) { s = TX(T2, 40 * u, W / 2, H / 2 + 120 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Tracking In", 0.5, 1.2); }
        } else if (n === "Big Stack") {
            var ws = T1.replace(/^\s+|\s+$/g, "").split(/\s+/), lh2 = 170 * u, y0 = H / 2 - (ws.length - 1) * lh2 / 2 + 55 * u;
            for (i = 0; i < ws.length; i++) { a = TX(ws[i].toUpperCase() || " ", 170 * u, W / 2, y0 + i * lh2, i % 2 ? "Accent" : "Title", "Title", "c", "Title " + (i + 1)); TA(a, i % 2 ? "motion:Fly Left" : "motion:Fly Right", 0.12 * i, 0.9); }
            if (sub) { s = TX(T2, 40 * u, W / 2, y0 + (ws.length - 1) * lh2 + 90 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Rise Words", 0.6, 0.9); }
        } else if (n === "Kinetic Slam") {
            a = TX(T1.toUpperCase(), 150 * u, W / 2, H / 2 + 50 * u, "Title", "Title", "c", "Title"); TA(a, "text:Word Slam", 0, 1.1);
            if (sub) { s = TX(T2, 44 * u, W / 2, H / 2 + 130 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Pop Words", 0.8, 0.8); }
        } else if (n === "Framed") {
            a = TX(T1, 100 * u, W / 2, H / 2 + 20 * u, "Title", "Title", "c", "Title"); z = sizeOf(a); w = [0];
            if (sub) { s = TX(T2, 34 * u, W / 2, H / 2 + 80 * u, "Subtitle", "Subtitle", "c", "Subtitle"); w = sizeOf(s); }
            b = t.layers.addShape(); b.name = "Frame"; g = shapeGroup(b, "Frame"); rectIn(g, Math.max(z[0], w[0]) + 140 * u, (sub ? 250 : 190) * u); strokeIn(g, C("Accent"), wA);
            i = g.addProperty("ADBE Vector Filter - Trim");
            i.property("ADBE Vector Trim End").setValueAtTime(0, 0); i.property("ADBE Vector Trim End").setValueAtTime(1, 100);
            if (m.out !== false) { i.property("ADBE Vector Trim End").setValueAtTime(t.duration - 0.7, 100); i.property("ADBE Vector Trim End").setValueAtTime(t.duration, 0); }
            easeAll(i.property("ADBE Vector Trim End"));
            tp(b, "pos").setValue([W / 2, H / 2 + (sub ? 8 : -16) * u]);
            TA(a, "motion:Fade Rise", 0.4, 0.8); if (sub) TA(s, "motion:Fade Rise", 0.55, 0.8);
        } else if (n === "Glitch Title") {
            a = TX(T1.toUpperCase(), 140 * u, W / 2, H / 2 + 40 * u, "Title", "Title", "c", "Title"); TA(a, "motion:Glitch In", 0, 0.5);
            if (BYID["fx:RGB Glitch"]) { var me = getMeta(a); makeInst(a, me, BYID["fx:RGB Glitch"], "loop", { n: 0.7 }, 0); finish(a, me); }
            if (sub) { s = TX(T2, 38 * u, W / 2, H / 2 + 110 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Decode", 0.4, 1.1, "text:Typewriter"); }
        } else if (n === "Chapter") {
            b = TX(m.num || "01", 380 * u, W / 2, H / 2 + 130 * u, "Accent", "Title", "c", "Number"); tp(b, "op").setValue(35); anim(b, "motion:Fade Zoom Out", 0, 1.0);
            a = TX(T1, 110 * u, W / 2, H / 2 + 30 * u, "Title", "Title", "c", "Title"); TA(a, "text:Rise Letters", 0.25, 1.0);
            if (sub) { s = TX(T2, 38 * u, W / 2, H / 2 + 100 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Fade Letters", 0.6, 1.0); }
        } else if (n === "Quote") {
            b = TX("\u201C", 300 * u, W / 2, H / 2 - 40 * u, "Accent", "Title", "c", "Quote Mark"); anim(b, "motion:Pop", 0, 0.6);
            a = TX(T1, 76 * u, W / 2, H / 2 + 40 * u, "Title", "Title", "c", "Title"); TA(a, "text:Blur Words", 0.25, 1.4);
            if (sub) { s = TX("\u2014 " + T2, 36 * u, W / 2, H / 2 + 120 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "motion:Fade Rise", 0.9, 0.7); }
        } else if (n === "Name Tag") {           // a dark tag with an accent bar on its edge
            a = TX(T1, 54 * u, X + 48 * u, Y - 12 * u, "Title", "Title", "l", "Title"); z = sizeOf(a); w = [0];
            if (sub) { s = TX(T2, 30 * u, X + 48 * u, Y + 36 * u, "Subtitle", "Subtitle", "l", "Subtitle"); w = sizeOf(s); }
            var nw = Math.max(z[0], w[0]) + 92 * u, nh = (sub ? 136 : 96) * u, ny = Y - 82 * u + nh / 2;
            b = box(t, "Box", nw, nh, X + nw / 2, ny, C("Box")); b.moveToEnd(); anim(b, "motion:Wipe", 0.1, 0.7);
            k = box(t, "Bar", Math.max(0.5, wA), nh, X + wA / 2, ny, C("Accent")); anim(k, "motion:Stretch Y", 0, 0.6);
            TA(a, "motion:Slide from Mask", 0.3, 0.8); if (sub) TA(s, "motion:Fade Rise", 0.45, 0.7);
        } else if (n === "News Bar") {           // the title on an accent bar, the subtitle on a strip below it
            a = TX(T1, 50 * u, X + 30 * u, Y - 8 * u, "Title", "Title", "l", "Title"); z = sizeOf(a);
            var bw0 = Math.max(z[0] + 60 * u, 420 * u), sw = bw0;
            if (sub) { s = TX(T2, 28 * u, X + 30 * u, Y + 48 * u, "Subtitle", "Subtitle", "l", "Subtitle"); w = sizeOf(s); sw = Math.max(bw0, w[0] + 60 * u); bw0 = sw; }
            b = box(t, "Bar", bw0, 80 * u, X + bw0 / 2, Y - 24 * u, C("Accent")); b.moveToEnd(); anim(b, "motion:Wipe", 0, 0.7);
            if (sub) { i = box(t, "Strip", sw, 50 * u, X + sw / 2, Y + 39 * u, C("Box")); i.moveToEnd(); anim(i, "motion:Wipe", 0.15, 0.7); }
            TA(a, "motion:Rise from Mask", 0.3, 0.8); if (sub) TA(s, "motion:Slide from Mask", 0.45, 0.8);
        } else if (n === "Corner Bracket") {     // two corners draw themselves around the text
            a = TX(T1, 58 * u, X + 34 * u, Y - 14 * u, "Title", "Title", "l", "Title"); z = sizeOf(a); w = [0];
            if (sub) { s = TX(T2, 30 * u, X + 34 * u, Y + 34 * u, "Subtitle", "Subtitle", "l", "Subtitle"); w = sizeOf(s); }
            var cl = X, cr_ = X + Math.max(z[0], w[0]) + 68 * u, ct = Y - 84 * u, cb = (sub ? Y + 62 * u : Y + 18 * u), cn = 40 * u;
            b = t.layers.addShape(); b.name = "Brackets"; tp(b, "pos").setValue([0, 0]); b.property(TR).property("ADBE Anchor Point").setValue([0, 0]); g = shapeGroup(b, "Brackets");
            [[[cl, ct + cn], [cl, ct], [cl + cn, ct]], [[cr_, cb - cn], [cr_, cb], [cr_ - cn, cb]]].forEach(function (pt) {
                g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").expression = MARK + "createPath(" + JSON.stringify(pt.map(function (q) { return [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100]; })) + ",[],[],false)";
            });
            strokeIn(g, C("Accent"), wA).property("ADBE Vector Stroke Line Join").setValue(2);
            i = g.addProperty("ADBE Vector Filter - Trim"); var te = i.property("ADBE Vector Trim End");
            te.setValueAtTime(0, 0); te.setValueAtTime(0.8, 100); if (m.out !== false) { te.setValueAtTime(t.duration - 0.6, 100); te.setValueAtTime(t.duration, 0); } easeAll(te);
            TA(a, "motion:Slide from Mask", 0.25, 0.8); if (sub) TA(s, "motion:Fade Rise", 0.4, 0.7);
        } else if (n === "Split Lower") {        // the title and the subtitle side by side, each on its own box
            a = TX(T1, 48 * u, X + 26 * u, Y, "Title", "Title", "l", "Title"); z = sizeOf(a);
            b = box(t, "Box 1", z[0] + 52 * u, 76 * u, X + (z[0] + 52 * u) / 2, Y - 17 * u, C("Accent")); b.moveToEnd(); anim(b, "motion:Wipe", 0, 0.7);
            if (sub) {
                var sx0 = X + z[0] + 52 * u; s = TX(T2, 30 * u, sx0 + 24 * u, Y - 6 * u, "Subtitle", "Subtitle", "l", "Subtitle"); w = sizeOf(s);
                i = box(t, "Box 2", w[0] + 48 * u, 76 * u, sx0 + (w[0] + 48 * u) / 2, Y - 17 * u, C("Box")); i.moveToEnd(); anim(i, "motion:Wipe", 0.2, 0.7);
            }
            TA(a, "motion:Rise from Mask", 0.25, 0.8); if (sub) TA(s, "motion:Slide from Mask", 0.4, 0.8);
        } else if (n === "Split Line") {         // a line opens, the title rises out of it and the subtitle drops below
            a = TX(T1, 110 * u, W / 2, H / 2 - 28 * u, "Title", "Title", "c", "Title"); z = sizeOf(a); w = [0];
            if (sub) { s = TX(T2, 40 * u, W / 2, H / 2 + 64 * u, "Subtitle", "Subtitle", "c", "Subtitle"); w = sizeOf(s); }
            b = box(t, "Line", Math.max(z[0], w[0]) + 90 * u, Math.max(0.5, wA), W / 2, H / 2, C("Accent")); anim(b, "motion:Stretch X", 0, 0.7);
            TA(a, "motion:Rise from Mask", 0.3, 0.9); if (sub) TA(s, "text:Line Drop", 0.4, 0.9);
        } else if (n === "Underline Pop") {      // letters pop in, a thick accent bar sweeps under them
            a = TX(T1, 130 * u, W / 2, H / 2 + 30 * u, "Title", "Title", "c", "Title"); z = sizeOf(a); TA(a, "text:Pop Letters", 0.05, 1.0);
            b = box(t, "Underline", z[0] + 40 * u, Math.max(0.5, wA), W / 2, H / 2 + 30 * u + 16 * u + wA / 2, C("Accent")); b.moveToEnd(); anim(b, "motion:Wipe", 0.45, 0.7);
            if (sub) { s = TX(T2, 40 * u, W / 2, H / 2 + 130 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Fade Words", 0.6, 1.0); }
        } else if (n === "Boxed Title") {        // an accent box opens, the title rises inside it
            a = TX(T1, 96 * u, W / 2, H / 2 + 34 * u, "Title", "Title", "c", "Title"); z = sizeOf(a);
            b = box(t, "Box", z[0] + 110 * u, 150 * u, W / 2, H / 2, C("Accent")); b.moveToEnd(); anim(b, "motion:Open Horizontal", 0, 0.8);
            TA(a, "motion:Rise from Mask", 0.3, 0.9);
            if (sub) { s = TX(T2, 38 * u, W / 2, H / 2 + 140 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "motion:Fade Rise", 0.55, 0.7); }
        } else if (n === "Type On") {            // typed letter by letter, a cursor blinks after it
            a = TX(T1, 100 * u, W / 2, H / 2 + 30 * u, "Title", "Title", "c", "Title"); z = sizeOf(a); TA(a, "text:Typewriter", 0.2, 1.2);
            b = box(t, "Cursor", Math.max(0.5, wA), 104 * u, W / 2 + z[0] / 2 + 22 * u, H / 2 - 4 * u, C("Accent")); anim(b, "motion:Fade", 0, 0.3);
            if (BYID["loop:Blink"]) { var mb = getMeta(b); makeInst(b, mb, BYID["loop:Blink"], "loop", { n: 1 }, 0); finish(b, mb); }
            if (sub) { s = TX(T2, 38 * u, W / 2, H / 2 + 112 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Decode", 1.2, 1.0); }
        } else if (n === "Neon Glow") {          // a glowing title flickers on like a sign
            a = TX(T1, 120 * u, W / 2, H / 2 + 20 * u, "Title", "Title", "c", "Title"); z = sizeOf(a);
            setParams(addFx(a, "ADBE Glo2", "Neon"), { "Glow Threshold": 30, "Glow Radius": Math.round(36 * u), "Glow Intensity": 1.4 }, "");
            TA(a, "motion:Flicker On", 0, 0.8);
            b = box(t, "Line", z[0] * 0.6, Math.max(0.5, wA), W / 2, H / 2 + 56 * u, C("Accent")); anim(b, "motion:Stretch X", 0.5, 0.7);
            setParams(addFx(b, "ADBE Glo2", "Neon"), { "Glow Threshold": 30, "Glow Radius": Math.round(24 * u), "Glow Intensity": 1.2 }, "");
            if (sub) { s = TX(T2, 38 * u, W / 2, H / 2 + 122 * u, "Subtitle", "Subtitle", "c", "Subtitle"); TA(s, "text:Fade Letters", 0.6, 1.0); }
        }
        mirrorTitle(t, m);
    }
    // Orientation: m.side "right" mirrors the layout left to right (text set to the right, accent on the right), m.vside "top"
    // turns the stack upside down (subtitle above the title, lines and boxes on the other side). The mirror is the middle of
    // the frame, so with the style's own place a lower third becomes a lower-right or an upper third. Each layer keeps its
    // size: the middle of its box is mirrored (texts set to the left are set to the right first).
    function mirrorTitle(t, m) {
        var mx = m.side === "right", my = m.vside === "top"; if (!mx && !my) return;
        var W = t.width, H = t.height, tm = Math.max(0, Math.min(2.4, t.duration - 1));      // measured at rest, where titleBox measures too
        function raw(p) { try { return p.valueAtTime(0, true); } catch (e) { return p.value; } }   // without the animations' expressions (value gives them at the current time)
        function mid(l) { var r = l.sourceRectAtTime(tm, false), a = raw(l.property(TR).property("ADBE Anchor Point")), s = raw(tp(l, "scale")); return [(r.left + r.width / 2 - a[0]) * s[0] / 100, (r.top + r.height / 2 - a[1]) * s[1] / 100]; }
        // Justification stays: the reveals mask the text where it was set, and mirroring the middle of each line already
        // lines them up on the right. The words of a stacked title (Title 1, Title 2 ...) move as one, so they keep their order.
        var L = [], G = null, i;
        for (i = 1; i <= t.numLayers; i++) {
            var l = t.layer(i), p = tp(l, "pos"), v = raw(p), c0 = mid(l);
            L.push({ l: l, p: p, v: v, c: [v[0] + c0[0], v[1] + c0[1]], g: /^Title \d+$/.test(l.name) });
        }
        L.forEach(function (e) { if (!e.g) return; G = G || [1e9, 1e9, -1e9, -1e9]; G[0] = Math.min(G[0], e.c[0]); G[1] = Math.min(G[1], e.c[1]); G[2] = Math.max(G[2], e.c[0]); G[3] = Math.max(G[3], e.c[1]); });
        L.forEach(function (e) {
            var c = e.g ? [(G[0] + G[2]) / 2, (G[1] + G[3]) / 2] : e.c;
            var dx = mx ? W - 2 * c[0] : 0, dy = my && e.l.name !== "Quote Mark" ? H - 2 * c[1] : 0;     // the quote mark stays above the quote
            if (dx || dy) e.p.setValue(e.v.length > 2 ? [e.v[0] + dx, e.v[1] + dy, e.v[2]] : [e.v[0] + dx, e.v[1] + dy]);
        });
    }
    // Where the title's content is (precomp space, animations at rest): [left, top, right, bottom]
    function pv(p, tm) { try { return p.valueAtTime(tm, true); } catch (e) { return p.value; } }
    function titleBox(t) {
        var tm = Math.max(0, Math.min(2.4, t.duration - 1)), L = 1e9, T = 1e9, R = -1e9, B = -1e9;
        for (var i = 1; i <= t.numLayers; i++) {
            var l = t.layer(i), r; if (!l.enabled) continue;
            try { r = l.sourceRectAtTime(tm, false); } catch (e) { continue; } if (!r || !(r.width > 0) || !(r.height > 0)) continue;
            var p = pv(tp(l, "pos"), tm), a = pv(l.property(TR).property("ADBE Anchor Point"), tm), s = pv(tp(l, "scale"), tm);
            var xs = [p[0] + (r.left - a[0]) * s[0] / 100, p[0] + (r.left + r.width - a[0]) * s[0] / 100], ys = [p[1] + (r.top - a[1]) * s[1] / 100, p[1] + (r.top + r.height - a[1]) * s[1] / 100];
            L = Math.min(L, xs[0], xs[1]); R = Math.max(R, xs[0], xs[1]); T = Math.min(T, ys[0], ys[1]); B = Math.max(B, ys[0], ys[1]);
        }
        return L > R ? [t.width / 2, t.height / 2, t.width / 2, t.height / 2] : [L, T, R, B];
    }
    // Size and place: the layer in your comp is scaled around the title's own corner (lower thirds) or middle; a
    // direction puts that side of the title at the frame's edge. If you moved the layer yourself, it keeps your offset
    // (choosing a direction puts it exactly at the edge again). A layer whose position, anchor or scale you animated is left alone.
    function placeTitle(l, m, snap) {
        var t = l.source, c = l.containingComp, TRG = l.property(TR), P = TRG.property("ADBE Position"), A = TRG.property("ADBE Anchor Point"), S = TRG.property("ADBE Scale");
        if (P.numKeys || A.numKeys || S.numKeys || P.expression || A.expression || S.expression) return;
        var b = titleBox(t), pr = BYID["titles:" + m.name], anc, pos, a = m.a;
        if (a === null || a === undefined) {
            anc = pr && pr.sub === "Lower Third" ? [m.side === "right" ? b[2] : b[0], m.vside === "top" ? b[1] : b[3]] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];     // the corner it grows from follows the orientation
            pos = [anc[0] - t.width / 2 + c.width / 2, anc[1] - t.height / 2 + c.height / 2];
        } else {
            var mg = m.mg === undefined ? 6 : m.mg, sx = Math.round(Math.cos(a * Math.PI / 180)), sy = Math.round(Math.sin(a * Math.PI / 180)), mx = mg / 100 * c.width, my = mg / 75 * c.height;   // Margin: % of the width (6 = 6 % and 8 % of the height)
            anc = [sx < 0 ? b[0] : sx > 0 ? b[2] : (b[0] + b[2]) / 2, sy < 0 ? b[1] : sy > 0 ? b[3] : (b[1] + b[3]) / 2];
            pos = [sx < 0 ? mx : sx > 0 ? c.width - mx : c.width / 2, sy < 0 ? my : sy > 0 ? c.height - my : c.height / 2];
        }
        // m.pp: where the panel last put the layer; m.off: how far you have moved it yourself, all moves added up
        var cur = P.value, off = snap || !m.pp ? [0, 0] : [(m.off ? m.off[0] : 0) + cur[0] - m.pp[0], (m.off ? m.off[1] : 0) + cur[1] - m.pp[1]];
        if (Math.abs(off[0]) < 0.5 && Math.abs(off[1]) < 0.5) off = [0, 0];
        function r2(x) { return Math.round(x * 100) / 100; }
        function set2(p, v) { var o = p.value; p.setValue(o.length > 2 ? [v[0], v[1], o[2]] : [v[0], v[1]]); }
        m.pp = [r2(pos[0] + off[0]), r2(pos[1] + off[1])]; m.off = [r2(off[0]), r2(off[1])];
        set2(A, anc); set2(P, m.pp); set2(S, [m.n * 100, m.n * 100]);
    }
    function addTitle(c, pr, o) {
        var dur = Math.max(1, Math.min(o.dur || 5, c.duration - c.time));       // never past the end of your comp
        var t = app.project.items.addComp("TC " + pr.name, c.width, c.height, c.pixelAspect || 1, dur, c.frameRate);
        t.parentFolder = folder();
        var m = { name: pr.name, t1: o.t1 === undefined ? "Your Title" : o.t1, t2: o.t2 === undefined ? "Subtitle goes here" : o.t2, show2: o.show2 !== false, tanim: o.tanim || "",
            dur: dur, n: o.n || 1, a: o.a === undefined ? null : o.a, el: o.el || {}, acc: [toHex(hex(COLORS[0])), toHex(hex(COLORS[2]))],
            caps: !!o.caps, trk: o.trk || 0, out: o.out !== false, op: o.op === undefined ? 100 : o.op, mg: o.mg === undefined ? 6 : o.mg, side: o.side || null, vside: o.vside || null };
        buildTitle(t, pr, m);
        var l = c.layers.add(t); l.startTime = c.time; l.name = "TC " + pr.name;
        placeTitle(l, m, true); titleOpacity(l, m); putTitle(l, m);
        return l;
    }
    // Opacity of the layer in your comp (left alone if you animated it)
    function titleOpacity(l, m) { var p = tp(l, "op"), v = m.op === undefined ? 100 : m.op; if (!p.numKeys && !p.expression && Math.abs(p.value - v) > 1e-6) p.setValue(v); }
    // A title that is already there: only the settings present in o change. o.name = another style (the rest stays);
    // o.el = colors, widths and fonts of parts (o.reset: back to the style's own first).
    function updateTitle(l, o) {
        var m = getTitle(l); if (!m) return false;
        var t = l.source, re = false, k, e;
        if (m.out === undefined) m.out = true; if (m.caps === undefined) m.caps = false; if (m.trk === undefined) m.trk = 0;   // titles made before these options
        if (m.side === undefined) m.side = null; if (m.vside === undefined) m.vside = null;
        var ori = o.side !== undefined && o.side !== m.side || o.vside !== undefined && o.vside !== m.vside;    // a new orientation: placed again from the new corner
        ["t1", "t2", "show2", "tanim", "name", "dur", "caps", "trk", "out", "side", "vside"].forEach(function (k) { if (o[k] !== undefined && o[k] !== m[k]) { m[k] = o[k]; re = true; } });
        if (o.op !== undefined) m.op = o.op;
        var snap = ori || o.a !== undefined || o.mg !== undefined && o.mg !== m.mg && m.a !== null && m.a !== undefined;     // a new margin puts it at the edge again
        if (o.mg !== undefined) m.mg = o.mg;
        if (o.reset) { m.el = {}; re = true; }
        if (o.el) for (e in o.el) { m.el[e] = m.el[e] || {}; for (k in o.el[e]) { m.el[e][k] = o.el[e][k]; re = true; } }
        if (o.n !== undefined) m.n = o.n;
        if (o.a !== undefined) m.a = o.a;
        var pr = BYID["titles:" + m.name]; if (!pr) return false;
        if (re) {
            for (var i = t.numLayers; i >= 1; i--) { t.layer(i).locked = false; t.layer(i).remove(); }
            m.dur = Math.max(1, Math.min(m.dur, l.containingComp.duration - Math.max(0, l.startTime))); if (Math.abs(t.duration - m.dur) > 1e-6) t.duration = m.dur;
            if (o.name !== undefined) { t.name = "TC " + m.name; if (/^TC /.test(l.name)) l.name = "TC " + m.name; }
            buildTitle(t, pr, m);
            if (o.dur !== undefined) l.outPoint = l.startTime + t.duration;
        }
        placeTitle(l, m, snap); titleOpacity(l, m); putTitle(l, m);
        return true;
    }
    // The layer goes; its precomp too, unless another layer still uses it
    function removeTitle(l) {
        var t = l.source, id = t.id, used = false, i, j; l.remove();
        for (i = 1; i <= app.project.numItems && !used; i++) { var it = app.project.item(i); if (it instanceof CompItem) for (j = 1; j <= it.numLayers; j++) { var sr = it.layer(j).source; if (sr && sr.id === id) { used = true; break; } } }
        if (!used) try { t.remove(); } catch (e) {}
    }
    function easeAll(p) { for (var i = 1; i <= p.numKeys; i++) p.setTemporalEaseAtKey(i, [new KeyframeEase(0, 75)], [new KeyframeEase(0, 75)]); }
