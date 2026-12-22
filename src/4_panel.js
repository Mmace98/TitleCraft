    // =====================================================================================
    //  4. PANEL
    // =====================================================================================

    var SEC = APP;
    function load(key, def) {        // falls back to what was saved under the panel's earlier name
        for (var i = 0; i <= OLDNAMES.length; i++) { var s = i ? OLDNAMES[i - 1] : SEC; try { if (app.settings.haveSetting(s, key)) return JSON.parse(app.settings.getSetting(s, key)); } catch (e) {} }
        return def;
    }
    function save(key, v) { try { app.settings.saveSetting(SEC, key, JSON.stringify(v)); } catch (e) {} }

    var TABS = [["motion", "Motion"], ["text", "Text"], ["loop", "Loop"], ["trans", "Transitions"], ["call", "Call Outs"], ["titles", "Titles"], ["fav", "\u2605 Mine"]];
    var GROUPS = [["layer", "Whole Layer"], ["word", "By Word"], ["letter", "By Letter"]];
    var ORDERS = ["", "fwd", "rev", "center", "edges", "random"], ORDER_L = ["Order: from preset", "Left to right", "Right to left", "From center", "From edges", "Random"];
    var fav = load("fav", []), mine = load("mine", []);      // mine: [{name, id, o}] - saved settings
    var S = { tab: "motion", grp: "layer", sub: "All", q: "", sel: null, top: 0, mode: "in", dir: null, hover: -1 };
    COLORS = load("colors", COLORS);

    var C = { bg: [0.105, 0.11, 0.13, 1], card: [0.155, 0.165, 0.2, 1], cardH: [0.2, 0.215, 0.265, 1], line: [0.26, 0.28, 0.34, 1], acc: [0.31, 0.49, 1, 1], txt: [0.9, 0.91, 0.94, 1], dim: [0.56, 0.58, 0.65, 1] };
    var ui = thisObj instanceof Panel ? thisObj : new Window("palette", APP, undefined, { resizeable: true });
    ui.orientation = "column"; ui.alignChildren = ["fill", "top"]; ui.spacing = 6; ui.margins = 8;

    // --- drawing ---
    var FONTS = {};
    function F(size, bold) { var s = Math.round(size * 2) / 2, k = bold ? s + 1000 : s; return FONTS[k] || (FONTS[k] = ScriptUI.newFont("dialog", bold ? "BOLD" : "REGULAR", s)); }
    function fillR(g, x, y, w, h, c) { g.newPath(); g.rectPath(x, y, w, h); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, c)); }
    function strokeR(g, x, y, w, h, c, t) { g.newPath(); g.rectPath(x, y, w, h); g.strokePath(g.newPen(g.PenType.SOLID_COLOR, c, t || 1)); }
    function str(g, s, x, y, c, size, bold) { g.drawString(s, g.newPen(g.PenType.SOLID_COLOR, c, 1), x, y, F(size, bold)); }
    function poly(g, pts, c) { g.newPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, c)); }
    function al(c, a) { return [c[0], c[1], c[2], Math.max(0, Math.min(1, a))]; }

    // Segments (tabs, chips): a row of buttons drawn in one group, wraps to the width
    function segments(parent, h, size, items, isOn, pick, name) {
        var g = parent.add("group", undefined, undefined, { name: name }); g.preferredSize = [240, h]; g.alignment = ["fill", "top"]; var boxes = [];
        g.onDraw = function () {
            var gr = this.graphics, W = this.size.width, x = 0, y = 0, L = items(), rows = 1; boxes = [];
            for (var i = 0; i < L.length; i++) {
                var w = Math.ceil(L[i][1].length * size * 0.56) + 14;
                if (x + w > W && x > 0) { x = 0; y += h + 3; rows++; }
                var on = isOn(L[i][0]);
                fillR(gr, x, y, w, h, on ? C.acc : C.card);
                str(gr, L[i][1], x + 7, y + (h - size * 1.25) / 2, on ? [1, 1, 1, 1] : C.txt, size);
                boxes.push([x, y, w, h, L[i][0]]); x += w + 3;
            }
            var need = rows * (h + 3) - 3;
            if (Math.abs(need - g.__need) > 1 || g.__need === undefined) { g.__need = need; if (need !== g.preferredSize[1]) { g.preferredSize = [240, need]; g.__dirty = true; } }
        };
        g.addEventListener("mousedown", function (e) { for (var i = 0; i < boxes.length; i++) { var b = boxes[i]; if (e.clientX >= b[0] && e.clientX < b[0] + b[2] && e.clientY >= b[1] && e.clientY < b[1] + b[3]) { pick(b[4]); poke(); return; } } });
        return g;
    }

    // --- preview: the same math as in the expressions ---
    var EF = {}; (function () { for (var k in EASE) EF[k] = new Function("p", "return " + EASE[k] + ";"); })();
    function R01(n) { var q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); }
    var LF = {};
    function loopFn(code) { if (!LF[code]) LF[code] = new Function("t", "A", "R", "T0", "var x=0,y=0,sx=1,sy=1,r=0,rx=0,ry=0,o=1;" + code + ";return {x:x,y:y,sx:sx,sy:sy,r:r,rx:rx,ry:ry,o:o};"); return LF[code]; }
    function quad(g, b, cx, cy, w, h, st, c, ox, oy) {       // rectangle with scale, rotation and "3D" narrowing, clipped to the card; ox, oy: offset inside the moving block
        var a = rad(st.r || 0), sx = (st.sx === undefined ? 1 : st.sx) * Math.cos(rad(st.ry || 0)), sy = (st.sy === undefined ? 1 : st.sy) * Math.cos(rad(st.rx || 0));
        var x = cx + (st.x || 0), y = cy + (st.y || 0), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]], out = [];
        for (var i = 0; i < 4; i++) { var u = (P[i][0] * w / 2 + (ox || 0)) * sx, v = (P[i][1] * h / 2 + (oy || 0)) * sy; out.push([Math.max(b[0], Math.min(b[0] + b[2], x + u * Math.cos(a) - v * Math.sin(a))), Math.max(b[1], Math.min(b[1] + b[3], y + u * Math.sin(a) + v * Math.cos(a)))]); }
        poly(g, out, c);
    }
    // "TITLE" out of bars, for the whole-layer text presets: [x, y, w, h] from the center, block = 1 x 1
    var BARS = [[-0.41, -0.4, 0.18, 0.2], [-0.41, 0.1, 0.06, 0.8], [-0.24, 0, 0.06, 1], [-0.07, -0.4, 0.18, 0.2], [-0.07, 0.1, 0.06, 0.8], [0.1, 0, 0.06, 1], [0.15, 0.4, 0.13, 0.2], [0.31, 0, 0.06, 1], [0.39, -0.4, 0.13, 0.2], [0.38, 0, 0.1, 0.18], [0.39, 0.4, 0.13, 0.2]];
    function block(g, b, pr, cx, cy, w, h, st, c) {
        if (!pr.grp) return quad(g, b, cx, cy, w, h, st, c);
        for (var i = 0; i < BARS.length; i++) quad(g, b, cx, cy, BARS[i][2] * w, BARS[i][3] * h, st, c, BARS[i][0] * w, BARS[i][1] * h);
    }
    function previewMotion(g, b, pr, z, alpha, out) {
        var d = pr.d, k = 1 - EF[d.e](z), cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, w = b[2] * (pr.grp ? 0.56 : 0.4), h = b[3] * (pr.grp ? 0.3 : 0.42), a = rad(S.dir !== null && hasDir(d) ? S.dir : d.dir || 0), s = out ? 1 : -1;
        var dist = d.d === "off" ? [b[2] * 0.75, b[3] * 0.8] : [(d.d || 0) * b[3] * 1.4, (d.d || 0) * b[3] * 1.4], o = d.f ? Math.min(1, z / 0.5) : 1;
        var st = { x: s * Math.cos(a) * dist[0] * k, y: s * Math.sin(a) * dist[1] * k, r: (d.r || 0) * k, rx: (d.rx || 0) * k, ry: (d.ry || 0) * k, sx: d.s ? 1 + (d.s[0] - 1) * k : 1, sy: d.s ? 1 + (d.s[1] - 1) * k : 1 };
        if (d.flick) o = z >= 1 ? 1 : R01(Math.floor(z * 14) + 3) < z * 0.9 + 0.15 ? 1 : 0.1;
        if (d.glitch && z < 1) { st.x = (R01(Math.floor(z * 9)) - 0.5) * w * (1 - z); st.sx = 1 + 0.6 * (R01(Math.floor(z * 9) + 5) - 0.5); o = 0.8; }
        var col_ = al(C.acc, o * alpha);
        if (d.m) {
            var q = Math.max(0, Math.min(1, 1 - k)), x0 = cx - w / 2, y0 = cy - h / 2, X = Math.round(Math.cos(a)), Y = Math.round(Math.sin(a));
            if (!pr.grp) strokeR(g, x0, y0, w, h, C.line);
            if (d.m === "iris") { g.newPath(); g.ellipsePath(cx - h / 2 * q, cy - h / 2 * q, h * q, h * q); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, col_)); return; }
            var ww = w, hh = h;
            if (d.m === "openx" || d.m === "box") ww = w * q; if (d.m === "openy" || d.m === "box") hh = h * q;
            if (d.m === "wipe" || d.m === "rise") { if (X) ww = w * q; else hh = h * q; }
            var px = cx - ww / 2, py = cy - hh / 2, f = d.m === "rise" ? -1 : 1;
            if (d.m === "wipe" || d.m === "rise") { if (X) px = X * f * s < 0 ? x0 : x0 + w - ww; else py = Y * f * s < 0 ? y0 : y0 + h - hh; }
            if (!pr.grp) { fillR(g, px, py, ww, hh, col_); return; }
            for (var n = 0; n < BARS.length; n++) {
                var B = BARS[n], u0 = Math.max(px, cx + (B[0] - B[2] / 2) * w), v0 = Math.max(py, cy + (B[1] - B[3] / 2) * h), u1 = Math.min(px + ww, cx + (B[0] + B[2] / 2) * w), v1 = Math.min(py + hh, cy + (B[1] + B[3] / 2) * h);
                if (u1 > u0 && v1 > v0) fillR(g, u0, v0, u1 - u0, v1 - v0, col_);
            }
            return;
        }
        if (d.b || pr.sub === "Stylized" && !d.glitch) if (k > 0.02) for (var i = 1; i <= (pr.grp ? 2 : 3); i++) { var bb = { x: st.x, y: st.y, r: st.r, rx: st.rx, ry: st.ry, sx: st.sx * (1 + 0.16 * i * k), sy: st.sy * (1 + 0.2 * i * k) }; block(g, b, pr, cx, cy, w, h, bb, al(C.acc, o * alpha * 0.25 * k)); }
        block(g, b, pr, cx, cy, w, h, st, d.b ? al(C.acc, o * alpha * (1 - 0.5 * k)) : col_);
    }
    var TLF = {};
    function textLoop(code) { return TLF[code] || (TLF[code] = new Function("t", "i", "R", "return " + code)); }
    function previewText(g, b, pr, z, t) {
        var d = pr.d, s = d.by === 3 ? ["One", "Two", "Go"] : ["T", "i", "t", "l", "e"], n = s.length, fs = Math.min(b[3] * 0.36, b[2] / (d.by === 3 ? 7 : 6.2)), i, lf = d.loop && textLoop(d.loop);
        var tot = 0, ws = []; for (i = 0; i < n; i++) { ws.push(s[i].length * fs * 0.6 + (d.by === 3 ? fs * 0.3 : 0)); tot += ws[i]; }
        var x = b[0] + (b[2] - tot) / 2, y0 = b[1] + (b[3] - fs * 1.2) / 2;
        for (i = 0; i < n; i++) {
            var M = n - 1, od = d.od || "fwd", o = od === "fwd" ? i / M : od === "rev" ? 1 - i / M : od === "center" ? Math.abs(i / M - 0.5) * 2 : R01(i * 3 + 1), k, q = 1, c = C.txt, ch = s[i];
            if (lf) k = lf(t, i, R01);
            else { q = d.sp >= 0.99 ? (z > o * 0.98 ? 1 : 0) : Math.max(0, Math.min(1, (z - d.sp * o) / (1 - d.sp))); k = 1 - EF[d.e](q); }
            var dx = (d.x || 0) * k * fs, dy = (d.y || 0) * k * fs, sc = d.s ? Math.max(0, 1 + (Math.max(d.s[0], d.s[1] === 0 ? 0 : d.s[0]) / 100 - 1) * k) : 1, op = d.loop ? 1 : Math.min(1, q * 2);
            if (d.s && d.s[0] === 100 && d.s[1] === 0) sc = 1 - k;
            if (d.rnd) { dx *= R01(i + 5) - 0.5; dy *= R01(i + 17) - 0.5; }
            if (d.r && !d.rnd) dy += Math.abs(k) * fs * 0.25 * (i % 2 ? 1 : -1);
            if (d.tr) dx += (i - M / 2) * d.tr * 0.012 * fs * k;
            if (d.co && q < 1) ch = String.fromCharCode(65 + Math.floor(R01(i * 7 + Math.floor(t * 12)) * 26));
            if (d.col) c = [c[0] + (C.acc[0] - c[0]) * Math.max(0, k), c[1] + (C.acc[1] - c[1]) * Math.max(0, k), 1, 1];
            var z1 = Math.max(1, fs * Math.min(1.8, sc)), px = x + dx + (fs - z1) * 0.3, py = y0 + dy + (fs - z1) * 0.6;
            if (px > b[0] && px < b[0] + b[2] - fs * 0.4 && py > b[1] - 2 && py < b[1] + b[3] - fs * 0.7 && sc > 0.04) {
                if (d.b && k > 0.05) { str(g, ch, px - 2 * k, py, al(c, op * 0.35), z1, 1); str(g, ch, px + 2 * k, py, al(c, op * 0.35), z1, 1); }
                str(g, ch, px, py, al(c, op * (d.b ? 1 - 0.5 * Math.min(1, Math.abs(k)) : 1)), z1, 1);
            }
            x += ws[i];
        }
    }
    function previewTrans(g, b, pr, p) {
        var v = pr.d.pv, A = [0.22, 0.44, 0.75, 1], B = [0.85, 0.42, 0.24, 1], q = p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(2 - 2 * p, 4) / 2, h = Math.sin(Math.PI * p), i, X = b[0], Y = b[1], W = b[2], H = b[3], cur = p < 0.5 ? A : B, cx = X + W / 2, cy = Y + H / 2;
        function mark(st) { quad(g, b, cx, cy, W * 0.36, H * 0.4, st, [1, 1, 1, 0.85]); }
        function clipR(x, y, w, hh, c) { var x1 = Math.max(X, x), y1 = Math.max(Y, y), x2 = Math.min(X + W, x + w), y2 = Math.min(Y + H, y + hh); if (x2 > x1 && y2 > y1) fillR(g, x1, y1, x2 - x1, y2 - y1, c); }
        fillR(g, X, Y, W, H, cur);
        if (v.x || v.y) { var off = p < 0.5 ? q : q - 1; mark({ x: v.x ? v.x * 1.4 * W * off : 0, y: v.y ? v.y * 1.4 * H * off : 0, sx: v.x ? 1 + h * h * 0.8 : 1, sy: v.y ? 1 + h * h * 0.8 : 1 }); return; }
        var zz = v.z ? Math.pow(3, (p < 0.5 ? 2 * q : 2 * q - 2) * v.z) : 1, r = v.r ? (p < 0.5 ? 360 * q : 360 * q - 360) : 0;
        if (v.sh) mark({ x: (R01(Math.floor(p * 16)) - 0.5) * W * 0.3 * h, y: (R01(Math.floor(p * 16) + 40) - 0.5) * H * 0.3 * h, r: 16 * h * (R01(Math.floor(p * 16) + 80) - 0.5) });
        else if (v.px) for (i = 0; i < 6; i++) clipR(cx - W * 0.24 + (i % 3) * W * 0.16, cy - H * 0.24 + Math.floor(i / 3) * H * 0.24, W * 0.16 * (1 - 0.25 * h), H * 0.24 * (1 - 0.25 * h), al([1, 1, 1, 1], 0.45 + 0.5 * R01(i + Math.floor(p * 8))));
        else mark({ sx: zz, sy: zz, r: r });
        if (v.b) for (i = 1; i < 4; i++) quad(g, b, cx, cy, W * 0.36, H * 0.4, { sx: zz * (1 + 0.2 * i * h), sy: zz * (1 + 0.25 * i * h), r: r }, [1, 1, 1, 0.18 * h]);
        function cc(c) { var x = typeof c === "number" ? hex(COLORS[c]) : hex(c); return [x[0], x[1], x[2], 1]; }
        if (v.fl !== undefined) fillR(g, X, Y, W, H, al(cc(v.fl), h * 1.1));
        function Q(a, z) { var x = Math.max(0, Math.min(1, (p - a) / (z - a))); return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(2 - 2 * x, 4) / 2; }
        for (i = 0; v.bars && i < v.bars; i++) { var a = i * 0.1, bx = X - W * 1.3 + W * 2.4 * Q(a, 1 - (v.bars - 1 - i) * 0.1); if (v.dg) poly(g, [[Math.max(X, Math.min(X + W, bx)), Y], [Math.max(X, Math.min(X + W, bx + W * 1.35)), Y], [Math.max(X, Math.min(X + W, bx + W * 1.1)), Y + H], [Math.max(X, Math.min(X + W, bx - W * 0.25)), Y + H]], cc([0, 1, 2][i])); else clipR(bx, Y, W * 1.15, H, cc(i)); }
        var nb = v.hb || v.vb;
        for (i = 0; nb && i < nb; i++) { var sg = i % 2 ? -1 : 1, m = sg * (-(1 - Q(i * 0.03, 0.34 + i * 0.03)) + Q(0.54 + i * 0.03, 0.86 + i * 0.03)); if (v.hb) clipR(X + m * W, Y + i * H / nb, W, H / nb + 1, cc(i % 2)); else clipR(X + i * W / nb, Y + m * H, W / nb + 1, H, cc(i % 2)); }
        if (v.st) { var hh = H * 0.51 * Math.min(1, h * 1.12); clipR(X, Y, W, hh, cc(0)); clipR(X, Y + H - hh, W, hh, cc(0)); }
        if (v.ci) { var rr = Math.min(1, h * 1.1), rw = W * rr, rh = H * rr; if (rr > 0.97) fillR(g, X, Y, W, H, cc(0)); else { g.newPath(); g.ellipsePath(cx - Math.min(rw, H) / 2, cy - rh / 2, Math.min(rw, H), rh); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, cc(0))); } }
    }
    function previewTitle(g, b, pr, z) {
        var X = b[0], Y = b[1], W = b[2], H = b[3], e = EF.expo(Math.min(1, z * 1.4)), e2 = EF.expo(Math.max(0, Math.min(1, z * 1.4 - 0.3))), low = pr.sub === "Lower Third", n = pr.name;
        fillR(g, X, Y, W, H, [0.07, 0.075, 0.09, 1]);
        var y = low ? Y + H * 0.6 : Y + H * 0.36, x = low ? X + W * 0.1 : X + W * 0.18, w = low ? W * 0.5 : W * 0.64;
        if (n === "Name Tag") { fillR(g, x - 4, y - 5, (w + 14) * e, H * 0.3, [0.2, 0.22, 0.28, 1]); fillR(g, x - 4, y - 5, 2.5, H * 0.3 * e, C.acc); x += 4; }
        else if (n === "News Bar") { fillR(g, x - 4, y - 4, (w + 20) * e, H * 0.17 + 4, C.acc); fillR(g, x - 4, y + H * 0.17, (w + 20) * e2, H * 0.11, [0.95, 0.95, 0.97, 1]); }
        else if (n === "Corner Bracket") { var cn = H * 0.12 * e, cl = x - 5, ct = y - 5, cr_ = x + w + 5, cb = y + H * 0.36; fillR(g, cl, ct, 1.5, cn, C.acc); fillR(g, cl, ct, cn, 1.5, C.acc); fillR(g, cr_, cb - cn, 1.5, cn, C.acc); fillR(g, cr_ - cn + 1.5, cb, cn, 1.5, C.acc); }
        else if (n === "Split Lower") { fillR(g, x - 4, y - 4, (w * 0.55 + 8) * e, H * 0.16 + 5, C.acc); fillR(g, x + w * 0.55 + 4, y - 4, w * 0.45 * e2, H * 0.16 + 5, [0.2, 0.22, 0.28, 1]); w *= 0.5; }
        else if (n === "Split Line") fillR(g, X + W / 2 - (w / 2 + 6) * e, y + H * 0.16, (w + 12) * e, 1.5, C.acc);
        else if (n === "Underline Pop") fillR(g, x - 3, y + H * 0.1, (w + 6) * e2, H * 0.06, C.acc);
        else if (n === "Type On") { fillR(g, x + w * e + 3, y - 2, 2.5, H * 0.17, al(C.acc, Math.floor(z * 6) % 2 ? 0.3 : 1)); w *= e; }
        else if (n === "Neon Glow") { fillR(g, x - 6, y - 5, w + 12, H * 0.13 + 10, al(C.acc, 0.18 * e)); fillR(g, x - 3, y - 2, w + 6, H * 0.13 + 4, al(C.acc, 0.25 * e)); }
        else if (n === "Social Handle") { g.newPath(); g.ellipsePath(x, y - H * 0.03, H * 0.24 * e, H * 0.24 * e); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, C.acc)); x += H * 0.32; }
        else if (/Line/.test(n)) { fillR(g, x, y, 2, H * 0.24 * e, C.acc); x += 7; }
        else if (/Box/.test(n)) fillR(g, x - 4, y - 4, (w + 8) * e, H * 0.16 + 5, C.acc);
        else if (n === "Framed") strokeR(g, x - 8, y - 8, (w + 16) * e, H * 0.38 + 8, C.acc, 1.5);
        else if (n === "Chapter") str(g, "01", X + W * 0.34, Y + H * 0.1, al(C.acc, 0.45 * e), H * 0.6, 1);
        else if (n === "Quote") str(g, "\u201C", X + W * 0.44, Y - 2, C.acc, H * 0.45, 1);
        else if (n === "Glitch Title" && z < 0.95) fillR(g, x + 4, y - 2, w * e, H * 0.13, [1, 0.2, 0.3, 0.7]);
        var ln = n === "Big Stack" ? 3 : 1;
        for (var i = 0; i < ln; i++) fillR(g, x + (n === "Big Stack" ? (1 - e) * W * (i % 2 ? 0.15 : -0.12) : 0), y - (ln > 1 ? H * 0.16 : 0) + i * H * 0.18, w * (n === "Big Stack" ? 0.8 : e), H * 0.13, i === 1 ? C.acc : [1, 1, 1, 0.92 * e]);
        if (/Center/.test(n)) fillR(g, X + W / 2 - W * 0.1 * e, y + H * 0.18, W * 0.2 * e, 1.5, C.acc);
        fillR(g, low ? x : X + W * 0.32, y + (ln > 1 ? H * 0.4 : H * 0.24), W * 0.36 * e2, H * 0.06, al(C.dim, e2));
    }
    function previewCall(g, b, pr, z, t) {
        var d = pr.d, X = b[0], Y = b[1], W = b[2], H = b[3], u = H / 70, P = [X + W * 0.17, Y + H * 0.76], B = [X + W * 0.42, Y + H * 0.36], big = d.f1 > 90, lw = W * (big ? 0.5 : 0.42), under = d.path === "under" || d.path === "right", acc = C.acc, wh = [1, 1, 1, 0.92];
        function K(a, z1) { var x = Math.max(0, Math.min(1, (z - a) / (z1 - a))); return 1 - Math.pow(1 - x, 4); }
        fillR(g, X, Y, W, H, [0.07, 0.075, 0.09, 1]);
        var pts = [P], i, E = under ? [B[0] + lw, B[1]] : [B[0] + (d.path === "side" && !d.box ? 6 : 0), B[1]];
        if (d.path === "right") pts.push([P[0], B[1]]); else if (d.path === "under") pts.push(B); else if (d.path === "side") pts.push([B[0] - W * 0.07, B[1]]);
        if (d.path === "curve") for (i = 1; i < 12; i++) { var q = i / 12, r = 1 - q; pts.push([r * r * r * P[0] + 3 * r * r * q * P[0] + 3 * r * q * q * (E[0] - (E[0] - P[0]) * 0.65) + q * q * q * E[0], r * r * r * P[1] + 3 * r * r * q * (P[1] + (E[1] - P[1]) * 0.75) + 3 * r * q * q * E[1] + q * q * q * E[1]]); }
        pts.push(E);
        var tot = 0, L = [], k = K(0.08, 0.62), c = d.accLine ? acc : wh;       // line, drawn up to k of its length
        for (i = 1; i < pts.length; i++) { L[i] = Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2)); tot += L[i]; }
        var left = tot * k, n = 0, pen = g.newPen(g.PenType.SOLID_COLOR, c, 1.5);
        for (i = 1; i < pts.length && left > 0; i++) {
            var f = Math.min(1, left / (L[i] || 1)), a = pts[i - 1], e = [a[0] + (pts[i][0] - a[0]) * f, a[1] + (pts[i][1] - a[1]) * f], m = d.dash ? Math.max(1, Math.round(L[i] * f / 6)) : 1;
            for (n = 0; n < m; n++) { var q0 = n / m, q1 = d.dash ? (n + 0.55) / m : 1; g.newPath(); g.moveTo(a[0] + (e[0] - a[0]) * q0, a[1] + (e[1] - a[1]) * q0); g.lineTo(a[0] + (e[0] - a[0]) * q1, a[1] + (e[1] - a[1]) * q1); g.strokePath(pen); }
            left -= L[i];
        }
        function dot(x, y, r, col_) { if (r < 0.5) return; g.newPath(); g.ellipsePath(x - r, y - r, r * 2, r * 2); g.fillPath(g.newBrush(g.BrushType.SOLID_COLOR, col_)); }
        function ring(x, y, r, col_) { if (r < 0.5) return; g.newPath(); g.ellipsePath(x - r, y - r, r * 2, r * 2); g.strokePath(g.newPen(g.PenType.SOLID_COLOR, col_, 1.2)); }
        if (d.mark !== "diamond") dot(P[0], P[1], (/^(ring|bracket|cross|target)$/.test(d.mark) ? 1.7 : 2.8) * u * K(0, 0.25), acc);
        if (d.mark === "ring" || d.mark === "target") ring(P[0], P[1], 6.5 * u * K(0, 0.35), wh);
        if (d.mark === "target") ring(P[0], P[1], 10 * u * K(0.08, 0.42), al(acc, 0.6));
        if (d.mark === "cross") { var cp = g.newPen(g.PenType.SOLID_COLOR, al(acc, K(0, 0.15)), 1.2), cr = (2.5 + 3 * (1 - K(0, 0.4))) * u; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { g.newPath(); g.moveTo(P[0] + v[0] * cr, P[1] + v[1] * cr); g.lineTo(P[0] + v[0] * (cr + 3 * u), P[1] + v[1] * (cr + 3 * u)); g.strokePath(cp); }); }
        if (d.mark === "diamond") { var dr = 3.4 * u * K(0, 0.3); if (dr > 0.5) poly(g, [[P[0], P[1] - dr], [P[0] + dr, P[1]], [P[0], P[1] + dr], [P[0] - dr, P[1]]], acc); }
        if (d.mark === "pulse") { var ph = (t * 0.6 + 0.4) % 1; ring(P[0], P[1], (3 + 8 * ph) * u, al(acc, 1 - ph)); }
        if (d.mark === "bracket") strokeR(g, P[0] - 6 * u, P[1] - 6 * u, 12 * u, 12 * u, al(acc, K(0, 0.2)), 1.2);
        if (d.tip) dot(E[0], E[1], 2 * u * K(0.5, 0.7), acc);
        var x = B[0] + (under ? 0 : d.box ? 6 : 10), bw = (lw + 12) * K(0.4, 0.8), h1 = (big ? 13 : 7) * u, t1_ = K(0.5, 0.9), t2_ = K(0.62, 1), bh = H * 0.42;
        if (d.box && z > 0.4) { if (d.box !== "outline") fillR(g, B[0], B[1] - bh / 2, bw, bh, d.box === "light" ? [0.96, 0.96, 0.97, 1] : d.box === "pill" || d.box === "solid" ? acc : d.box === "hud" ? al(acc, 0.18) : d.box === "glass" ? [1, 1, 1, 0.2] : [0.2, 0.22, 0.28, 1]); if (d.box === "glass" || d.box === "hud" || d.box === "outline") strokeR(g, B[0], B[1] - bh / 2, bw, bh, d.box === "glass" ? [1, 1, 1, 0.45] : acc, 1); if (d.box === "card") fillR(g, B[0], B[1] - bh / 2, 2, bh, acc); }
        var ty = under ? B[1] - h1 - 4 * u : B[1] - 7 * u, tc = d.box === "light" ? [0.1, 0.1, 0.14, 1] : [1, 1, 1, 1];
        fillR(g, x, ty, lw * (d.box ? 0.92 : 0.95) * t1_, h1, tc); fillR(g, x, under ? B[1] + 5 * u : B[1] + 4 * u, lw * 0.66 * t2_, 4 * u, d.box === "light" || d.box === "pill" || d.box === "solid" ? al(tc, 0.6) : C.dim);
    }
    function preview(g, b, pr, t, live) {
        var dur = pr.kind === "trans" ? 1.1 : (pr.d && pr.d.t) || 1.2, cyc = t % (dur + 0.7), z = Math.min(1, cyc / dur), i;
        if (pr.kind === "motion") {
            var out = S.mode === "out";
            if (live) previewMotion(g, b, pr, out ? 1 - z : z, 1, out);
            else { if (!pr.grp) previewMotion(g, b, pr, 0.12, 0.3, out); if (!pr.d.m) previewMotion(g, b, pr, 0.3, 0.45, out); if (!pr.d.m) previewMotion(g, b, pr, 1, 1, out); else previewMotion(g, b, pr, pr.d.e === "expo" ? 0.14 : 0.25, 1, out); }
        } else if (pr.kind === "text") previewText(g, b, pr, live ? (S.mode === "out" ? 1 - z : z) : 0.55, live ? t : 0.8);
        else if (pr.kind === "loop") {
            var f = loopFn(pr.d), u = b[3] / 230, w = b[2] * 0.36, h = b[3] * 0.4, T = live ? [t % 6] : [0.2, 0.55, 0.9];
            for (i = 0; i < T.length; i++) { var s = f(T[i], 1, R01, 0); s.x *= u; s.y = s.y * u + (/Bouncing/.test(pr.name) ? b[3] * 0.2 : 0); quad(g, b, b[0] + b[2] / 2, b[1] + b[3] / 2, w, h, s, al(C.acc, s.o * (live ? 1 : 0.3 + 0.3 * i))); }
        } else if (pr.kind === "trans") previewTrans(g, b, pr, live ? z : 0.42);
        else if (pr.kind === "call") previewCall(g, b, pr, live ? z : 1, t);
        else previewTitle(g, b, pr, live ? z : 1);
    }

    // --- list (computed once per change, not on every redraw) ---
    var cache = { key: "", L: [], subs: [] };
    function touch() { cache.key = ""; }
    function pool() { return S.tab === "text" ? LIB.text.filter(function (p) { return p.grp === S.grp; }) : LIB[S.tab]; }
    function build() {
        var q = S.q.toLowerCase(), key = [S.tab, S.grp, S.sub, q].join("|"), out = [], k, seen = {};
        if (key === cache.key) return cache;
        cache.key = key;
        if (S.tab === "fav") cache.subs = [["All", "Favorites and saved"]];
        else { cache.subs = [["All", "All"]]; pool().forEach(function (p) { if (!seen[p.sub]) { seen[p.sub] = 1; cache.subs.push([p.sub, p.sub]); } }); }
        if (q) { for (k in LIB) LIB[k].forEach(function (p) { if ((p.name + " " + p.sub + " " + k + " " + (p.grp || "")).toLowerCase().indexOf(q) >= 0) out.push({ pr: p }); }); }
        else if (S.tab === "fav") {
            mine.forEach(function (m, i) { if (BYID[m.id]) out.push({ pr: BYID[m.id], mine: i, name: m.name }); });
            fav.forEach(function (id) { if (BYID[id]) out.push({ pr: BYID[id] }); });
        } else pool().forEach(function (p) { if (S.sub === "All" || p.sub === S.sub) out.push({ pr: p }); });
        cache.L = out;
        return cache;
    }
    function subs() { return build().subs; }
    function items() { return build().L; }

    // ============================ layout ============================
    var head = ui.add("group"); head.alignChildren = ["fill", "center"]; head.spacing = 8;
    var logo = head.add("group"); logo.preferredSize = [104, 24]; logo.alignment = ["left", "center"];
    logo.onDraw = function () {       // a title "T" with its motion trail on a tile
        var g = this.graphics;
        fillR(g, 1, 0, 24, 24, C.acc);
        [[-5, 0.28], [-2.5, 0.5], [1, 1]].forEach(function (t) { var c = [1, 1, 1, t[1]]; fillR(g, 7 + t[0], 5, 14, 4, c); fillR(g, 12 + t[0], 9, 4, 10, c); });
        str(g, APP, 32, 4, C.txt, 13, 1);
    };
    var search = head.add("edittext", undefined, "", { name: "search" }); search.helpTip = "Search all presets"; search.preferredSize = [140, 22];
    var dropped = null;      // a focused field writes its text back after we clear it
    function undrop() { if (dropped && search.text === dropped) search.text = ""; else dropped = null; }
    search.onChanging = function () { if (dropped && search.text === dropped) { search.text = ""; return; } dropped = null; S.q = search.text.replace(/^\s+|\s+$/g, ""); S.top = 0; poke(); };

    function reset() { S.sub = "All"; S.top = 0; S.q = ""; if (search.text) dropped = search.text; search.text = ""; S.sel = null; S.dir = null; S.side = S.vside = null; S.hover = -1; lastSel = lastCall = ""; cShow.value = true; cT2.f.enabled = true; /* Text / Subtitle on again: a selected call out or title sets its own below */ sync(); if (S.tab === "call") { refresh(); if (!calloutOf(firstSel())) loadParts(null); } if (S.tab === "titles") { refresh(); if (!titleOf(firstSel())) loadParts(null); } }
    var tabs = segments(ui, 22, 12, function () { return TABS; }, function (id) { return !S.q && S.tab === id; }, function (id) { S.tab = id; reset(); }, "tabs");
    var groups = segments(ui, 22, 12, function () { return GROUPS; }, function (id) { return !S.q && S.grp === id; }, function (id) { S.grp = id; reset(); }, "groups");
    var chips = segments(ui, 18, 11, subs, function (id) { return S.sub === id; }, function (id) { S.sub = id; S.top = 0; }, "chips");

    // card grid
    var GAP = 6, grid = ui.add("group", undefined, undefined, { name: "grid" }), geo = null;
    grid.preferredSize = [240, 300]; grid.minimumSize = [200, 180]; grid.alignment = ["fill", "fill"];
    function layoutGrid() {
        var W = grid.size.width - 10, H = grid.size.height, cols = Math.max(2, Math.floor((W + GAP) / 112)), cw = (W - (cols - 1) * GAP) / cols, ch = Math.round(cw * 0.58) + 20, rows = Math.max(1, Math.floor((H + GAP) / (ch * 0.84 + GAP))), L = items(), total = Math.ceil(L.length / cols);
        ch = Math.min(ch, Math.floor((H + GAP) / rows) - GAP);
        S.top = Math.max(0, Math.min(S.top, total - rows));
        geo = { W: W, H: H, cols: cols, cw: cw, ch: ch, rows: rows, L: L, total: total };
        return geo;
    }
    var t0 = new Date().getTime();
    grid.onDraw = function () {
        var g = this.graphics, G = layoutGrid(), now = (new Date().getTime() - t0) / 1000;
        for (var i = 0; i < G.rows * G.cols; i++) {
            var n = S.top * G.cols + i; if (n >= G.L.length) break;
            var it = G.L[n], x = (i % G.cols) * (G.cw + GAP), y = Math.floor(i / G.cols) * (G.ch + GAP), on = S.sel && S.sel.pr === it.pr && S.sel.mine === it.mine, hov = S.hover === n;
            fillR(g, x, y, G.cw, G.ch, hov ? C.cardH : C.card);
            preview(g, [x + 3, y + 3, G.cw - 6, G.ch - 23], it.pr, hov ? now : 0, hov);
            var nm = it.name || it.pr.name, mx = Math.floor((G.cw - 22) / 5.9); if (nm.length > mx) nm = nm.substr(0, mx - 1) + "\u2026";
            str(g, nm, x + 5, y + G.ch - 17, on ? [1, 1, 1, 1] : C.txt, 11);
            var st = it.mine !== undefined ? "\u00D7" : "\u2605", isF = fav.indexOf(it.pr.id) >= 0;
            if (hov || isF) str(g, st, x + G.cw - 15, y + G.ch - 18, isF && it.mine === undefined ? [1, 0.79, 0.24, 1] : C.dim, 12);
            strokeR(g, x + 0.5, y + 0.5, G.cw - 1, G.ch - 1, on ? C.acc : hov ? C.dim : C.line, on ? 2 : 1);
        }
        if (!G.L.length) str(g, S.tab === "fav" && !S.q ? "Click \u2605 on a card, or Save below." : "No results.", 8, 12, C.dim, 12);
        if (G.total > G.rows) { var bh = Math.max(24, G.H * G.rows / G.total); fillR(g, G.W + 4, 0, 6, G.H, C.card); fillR(g, G.W + 4, (G.H - bh) * S.top / (G.total - G.rows), 6, bh, C.dim); }
    };
    function hit(e) {
        if (!geo || e.clientX > geo.W) return -1;
        var cx = Math.floor(e.clientX / (geo.cw + GAP)), cy = Math.floor(e.clientY / (geo.ch + GAP)), n = (S.top + cy) * geo.cols + cx;
        return cx < geo.cols && cy < geo.rows && n < geo.L.length ? n : -1;
    }
    var drag = false, last = { x: 0, y: 0, t: 0 };
    function scrollTo(y) { if (geo && geo.total > geo.rows) S.top = Math.round(Math.max(0, Math.min(1, y / geo.H)) * (geo.total - geo.rows)); }
    grid.addEventListener("mousedown", function (e) {
        poke();
        if (geo && e.clientX > geo.W) { drag = true; scrollTo(e.clientY); return; }
        var n = hit(e); if (n < 0) return;
        var it = geo.L[n], x = (n % geo.cols) * (geo.cw + GAP), y = (Math.floor(n / geo.cols) - S.top) * (geo.ch + GAP);
        if (e.clientX > x + geo.cw - 20 && e.clientY > y + geo.ch - 20) {           // star / delete a saved one
            if (it.mine !== undefined) { mine.splice(it.mine, 1); save("mine", mine); if (S.sel && S.sel.mine !== undefined) S.sel = null; }
            else { var f = fav.indexOf(it.pr.id); if (f >= 0) fav.splice(f, 1); else fav.push(it.pr.id); save("fav", fav); }
            touch(); return;
        }
        var now = new Date().getTime(), dbl = S.sel && now - last.t < 600 && Math.abs(e.clientX - last.x) < 8 && Math.abs(e.clientY - last.y) < 8;
        last = { x: e.clientX, y: e.clientY, t: dbl ? 0 : now };       // by place: the cards may shift after the first click
        if (!dbl) choose(it);
        else if (it.pr.kind === "call" && calloutOf(firstSel()) || it.pr.kind === "titles" && titleOf(firstSel())) choose(it);      // a selected call out or title only changes its style
        else applyClick();
    });
    grid.addEventListener("mousemove", function (e) { if (drag && e.buttons) { scrollTo(e.clientY); return; } drag = false; hover(hit(e)); });
    grid.addEventListener("mouseup", function () { drag = false; });
    grid.addEventListener("mouseout", function () { hover(-1); });
    var nav = ui.add("group"); nav.spacing = 4; nav.alignment = ["fill", "top"]; nav.alignChildren = ["left", "center"];
    function page(d) { poke(); if (geo) S.top = Math.max(0, S.top + d * geo.rows); }
    var up = nav.add("button", undefined, "\u25B2", { name: "pgup" }), dn = nav.add("button", undefined, "\u25BC", { name: "pgdn" }); up.preferredSize = dn.preferredSize = [30, 20];
    up.onClick = function () { page(-1); }; dn.onClick = function () { page(1); };
    // EffectCraft sends no mouse-wheel events to scripts, so resting the pointer on ▲ / ▼ scrolls a row at a time.
    var roll = null;
    $.global.__titeRoll = function () {
        if (!roll || !geo || new Date().getTime() - roll.t < 300) return;
        var t = Math.max(0, Math.min(S.top + roll.d, geo.total - geo.rows));
        if (t !== S.top) { S.top = t; poke(); }
    };
    function rollOn(d) { if (roll && roll.d === d) return; rollOff(); roll = { d: d, t: new Date().getTime(), id: app.scheduleTask("$.global.__titeRoll()", 230, true) }; $.global.__titeRollTask = roll.id; }
    function rollOff() { if (roll) { stop(roll.id); roll = null; $.global.__titeRollTask = null; } }
    up.addEventListener("mouseover", function () { rollOn(-1); }); up.addEventListener("mouseout", rollOff);
    dn.addEventListener("mouseover", function () { rollOn(1); }); dn.addEventListener("mouseout", rollOff);
    var status = nav.add("statictext", undefined, "Double-click a preset to apply it.", { name: "status" }); status.alignment = ["fill", "center"]; status.preferredSize = [200, 18];
    function say(s) { status.text = s; status.helpTip = s; }

    // call out: the null to follow and the texts
    var callBox = ui.add("group", undefined, undefined, { name: "callBox" }); callBox.orientation = "column"; callBox.spacing = 4; callBox.alignChildren = ["fill", "top"]; callBox.alignment = ["fill", "top"];
    function field(label, name, val, tip) {
        var r = callBox.add("group"); r.spacing = 6; r.alignChildren = ["left", "center"]; r.alignment = ["fill", "top"];
        var a = r.add("statictext", undefined, label); a.preferredSize = [78, 18];
        var f = r.add("edittext", undefined, val, { name: name }); f.alignment = ["fill", "center"]; f.preferredSize = [160, 22]; f.helpTip = tip;
        f.onChanging = f.onChange = function () { if (!settle(o) && f.text !== o.now) { o.now = f.text; live(name); } };
        var o = { f: f, row: r, lab: a, now: val, old: null, set: function (x) { if (x === f.text) { o.now = x; return; } o.old = f.text; o.now = x; f.text = x; }, get: function () { return f.text; } };
        return o;
    }
    // a focused field writes its old text back after we change it: put ours in again
    function settle(o) { if (o.old === null) return false; if (o.f.text === o.old) { o.f.text = o.now; return true; } if (o.f.text !== o.now) o.old = null; return false; }
    var cNull = field("Null name", "cnull", "", "Name of the null (or any layer) the line starts from. It is followed in 3D, through the camera."), cT1 = field("Title", "ct1", "Your Title", "Call out title"), cT2 = field("Text", "ct2", "Short description", "Call out text. Leave it empty for a title only");
    // the text can be switched off (title only); the box closes around the title
    var cShow = cT2.row.add("checkbox", undefined, "", { name: "cshow" }); cShow.value = true; cShow.helpTip = "Show the text. Off: title only"; cT2.f.preferredSize = [140, 22];
    cShow.onClick = function () { cT2.f.enabled = cShow.value; live("show2"); };
    var bPick = cNull.row.add("button", undefined, "Pick", { name: "pickNull" }); bPick.preferredSize = [46, 22]; cNull.f.preferredSize = [108, 22]; cNull.f.alignment = ["left", "center"]; bPick.helpTip = "Take the name of the layer selected in the timeline";
    var cFol = callBox.add("checkbox", undefined, "Text moves with the null", { name: "cfollow" }); cFol.value = true; cFol.alignment = ["left", "top"]; cFol.helpTip = "Off: the text stays in place and only the line follows the null";
    cFol.onClick = function () { live("follow"); };
    var uLen = slider("Line length", "len", 0, 600, 0, function (x) { return x < 1 ? "Auto" : Math.round(x) + " px"; }, "len", callBox); uLen.s.helpTip = "Length of the line from the marker to its first bend (Auto = from the direction and Distance)";
    // text animation: the style's own, or any Text preset of the panel
    var TA = [""], TA_L = ["From style"], caQuiet = false;
    LIB.text.forEach(function (p) { if (p.d && p.d.loop) return; TA.push(p.id); TA_L.push({ layer: "Layer", word: "Word", letter: "Letter" }[p.grp] + " \u00B7 " + p.name); });
    var taRow = callBox.add("group"); taRow.spacing = 6; taRow.alignChildren = ["left", "center"]; taRow.alignment = ["fill", "top"];
    taRow.add("statictext", undefined, "Text anim").preferredSize = [78, 18];
    var cAnim = taRow.add("dropdownlist", undefined, TA_L, { name: "callTextAnim" }); cAnim.preferredSize = [190, 22]; cAnim.selection = 0; cAnim.helpTip = "How the title and the text come in and go out: the style's own, or a preset from the Text tab";
    cAnim.onChange = function () { if (!caQuiet) live("tanim"); };
    bPick.onClick = function () {
        var l = firstSel(); if (!l || calloutOf(l)) { say("Select the null in the timeline first."); return; }
        cNull.set(l.name); say("The line will follow \"" + l.name + "\".");
    };

    // --- settings ---
    var modeRow = segments(ui, 22, 12, function () { return [["in", "IN"], ["out", "OUT"], ["both", "IN + OUT"]]; }, function (id) { return S.mode === id; }, function (id) { S.mode = id; loadMode(); }, "mode");
    function slider(label, name, lo, hi, val, fmt, key, parent) {       // key: the setting it changes on the layer
        var r = (parent || ui).add("group"); r.spacing = 6; r.alignChildren = ["left", "center"]; r.alignment = ["fill", "top"];
        var a = r.add("statictext", undefined, label); a.preferredSize = [78, 18];
        var s = r.add("slider", undefined, val, lo, hi, { name: name }); s.name = name; s.alignment = ["fill", "center"]; s.preferredSize = [150, 18];
        var v = r.add("statictext", undefined, fmt(val)); v.preferredSize = [52, 18];
        var last = val;
        s.onChanging = s.onChange = function () { v.text = fmt(s.value); if (Math.abs(s.value - last) > 1e-6) { last = s.value; live(key); } };
        return { row: r, label: a, s: s, set: function (x) { last = x; s.value = x; last = s.value; v.text = fmt(x); }, get: function () { return s.value; } };
    }
    var sec = function (x) { return x.toFixed(2) + " s"; }, pct = function (x) { return Math.round(x) + " %"; };
    var uDur = slider("Duration", "dur", 0.1, 6, 0.7, sec, "dur"), uInt = slider("Intensity", "int", 10, 250, 100, pct, "n"), uSpd = slider("Speed", "spd", 10, 300, 100, pct, "v"), uSp = slider("Spread", "sp", 0, 95, 60, pct, "s"), uStag = slider("Layer offset", "stag", 0, 0.5, 0, sec, "stagger");

    var row = ui.add("group"); row.spacing = 8; row.alignChildren = ["left", "center"]; row.alignment = ["fill", "top"];
    var pad = row.add("group", undefined, undefined, { name: "dir" }); pad.preferredSize = [60, 60]; pad.helpTip = "Direction (middle = from preset)";
    var DIRS = [[225, 270, 315], [180, null, 0], [135, 90, 45]];
    pad.onDraw = function () {
        var g = this.graphics, act = dirActive();
        for (var y = 0; y < 3; y++) for (var x = 0; x < 3; x++) {
            var v = DIRS[y][x], on = act && S.dir === v, px = x * 20, py = y * 20; fillR(g, px, py, 19, 19, on ? C.acc : C.card);
            var c = !act ? C.line : on ? [1, 1, 1, 1] : C.dim, cx = px + 9.5, cy = py + 9.5;
            if (v === null) { fillR(g, cx - 2, cy - 2, 4, 4, c); continue; }
            var a = rad(v), u = Math.cos(a), w = Math.sin(a); poly(g, [[cx + u * 6, cy + w * 6], [cx - u * 4 - w * 4.5, cy - w * 4 + u * 4.5], [cx - u * 4 + w * 4.5, cy - w * 4 - u * 4.5]], c);
        }
    };
    pad.addEventListener("mousedown", function (e) { poke(); if (!dirActive()) return; S.dir = DIRS[Math.min(2, Math.floor(e.clientY / 20))][Math.min(2, Math.floor(e.clientX / 20))]; if (kind() === "call") { S.side = horiz(S.dir); S.vside = vert(S.dir); } live("a"); });     // the arrow sets both sides (straight arrows leave the other one on Auto)
    var opt = row.add("group"); opt.orientation = "column"; opt.alignChildren = ["fill", "top"]; opt.spacing = 4; opt.alignment = ["fill", "center"];
    var ease, order; ease = opt.add("dropdownlist", undefined, ["Curve: from preset"].concat(EASE_LABELS), { name: "ease" }); ease.selection = 0; ease.preferredSize = [150, 22];
    order = opt.add("dropdownlist", undefined, ORDER_L, { name: "order" }); order.selection = 0; order.preferredSize = [150, 22];
    ease.onChange = function () { live("e"); }; order.onChange = function () { live("o"); };
    // call outs: which side of the null the text is on (Auto = from the pad, or from where the null is)
    var sideBox = opt.add("group"); sideBox.orientation = "column"; sideBox.alignChildren = ["fill", "top"]; sideBox.spacing = 3;
    sideBox.add("statictext", undefined, "Side of the text");
    S.side = null; S.vside = null;
    function horiz(a) { if (a === null || a === undefined) return null; var x = Math.round(Math.cos(rad(a))); return x < 0 ? "left" : x > 0 ? "right" : null; }
    function vert(a) { if (a === null || a === undefined) return null; var y = Math.round(Math.sin(rad(a))); return y < 0 ? "top" : y > 0 ? "bottom" : null; }
    segments(sideBox, 20, 11, function () { return [["auto", "Auto"], ["left", "\u25C0 Left"], ["right", "Right \u25B6"]]; }, function (v) { return (S.side || "auto") === v; }, function (v) {
        S.side = v === "auto" ? null : v;
        if (kind() === "call") { var h = horiz(S.dir); if (S.side && h && h !== S.side) S.dir = (540 - S.dir) % 360; if (!S.side) changed.a = true; }   // call outs: the pad's arrow follows to the same side; Auto places it again
        live("side");                                           // Auto: placed again from the pad / the null
    }, "side");
    segments(sideBox, 20, 11, function () { return [["auto", "Auto"], ["top", "\u25B2 Top"], ["bottom", "Bottom \u25BC"]]; }, function (v) { return (S.vside || "auto") === v; }, function (v) {
        S.vside = v === "auto" ? null : v;
        if (kind() === "call") { var h = vert(S.dir); if (S.vside && h && h !== S.vside) S.dir = (360 - S.dir) % 360; if (!S.vside) changed.a = true; }
        live("vside");
    }, "vside");
    sideBox.helpTip = "Call outs: the side of the null the text is on. Titles: Right mirrors the layout, Top puts the subtitle above. Auto = the style's own (call outs: from the pad)";
    var chk = ui.add("group"); chk.spacing = 10; chk.alignment = ["fill", "top"]; chk.alignChildren = ["left", "center"];
    var cti = chk.add("checkbox", undefined, "From playhead", { name: "cti" }), keep = chk.add("checkbox", undefined, "Keep settings", { name: "keep" });
    keep.helpTip = "Picking another preset does not reset the sliders to its values";

    // text + colors
    var txtRow = ui.add("group"); txtRow.spacing = 4; txtRow.alignChildren = ["fill", "center"]; txtRow.alignment = ["fill", "top"];
    var t1 = txtRow.add("edittext", undefined, "Your Title", { name: "t1" }), t2 = txtRow.add("edittext", undefined, "Subtitle goes here", { name: "t2" }); t1.preferredSize = t2.preferredSize = [120, 22];
    // call out parts: pick one, then its color and width
    var partRow = ui.add("group", undefined, undefined, { name: "partRow" }); partRow.spacing = 4; partRow.alignment = ["fill", "top"]; partRow.alignChildren = ["left", "center"];
    var pList = partRow.add("dropdownlist", undefined, CALL_EL.map(function (x) { return x[0]; }), { name: "part" }); pList.selection = 0; pList.preferredSize = [82, 22]; pList.helpTip = "Part of the call out or the title";
    var pSw = partRow.add("group"); pSw.preferredSize = [18, 18];
    var pHex = partRow.add("edittext", undefined, "", { name: "partColor" }); pHex.preferredSize = [66, 20]; pHex.helpTip = "Color of this part (#rrggbb)";
    var bPDef = partRow.add("button", undefined, "Reset", { name: "partReset" }); bPDef.preferredSize = [50, 22]; bPDef.helpTip = "Back to the style's own colors and widths";
    // Color Picker window, like After Effects': a saturation / brightness field, a hue strip, the new color over the
    // current one, and HSB, RGB and hex fields. Every change shows on the call out at once; Cancel puts the old color back.
    var HSV = [0.62, 0.7, 1];
    function hsv2rgb(h, s, v) { var i = Math.floor(h * 6) % 6, f = h * 6 - Math.floor(h * 6), p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i]; }
    function rgb2hsv(c) { var r = c[0], g = c[1], b = c[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn, h = 0; if (dd) { h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6; if (h < 0) h += 1; } return [h, mx ? dd / mx : 0, mx]; }
    function hsvOf(c) { var h = rgb2hsv(c); return h[1] > 0.004 && h[2] > 0.004 ? h : [HSV[0], h[1], h[2]]; }   // greys keep the hue you had
    var PK = { w: null };
    function openPicker() {
        var e = curPart()[0];
        if (!shown[e] || !shown[e].c) { say("This part has no color in this style."); return; }
        if (PK.w) { try { PK.w.show(); } catch (x) {} return; }
        var st = { orig: normHex(pHex.text) || shown[e].c, part: e, shown: shown, done: false, drag: null }, SZ = 256;
        var w = new Window("palette", "Color Picker \u2013 " + e, undefined, { closeButton: true });
        st.w = w; PK = st; HSV = hsvOf(hex(st.orig));
        w.orientation = "row"; w.alignChildren = ["left", "top"]; w.spacing = 10; w.margins = 12;
        var sv = w.add("group"); sv.preferredSize = [SZ, SZ]; sv.helpTip = "Saturation (left to right) and brightness (top to bottom)";
        var hu = w.add("group"); hu.preferredSize = [22, SZ]; hu.helpTip = "Hue";
        var side = w.add("group"); side.orientation = "column"; side.alignChildren = ["left", "top"]; side.spacing = 5;
        var top = side.add("group"); top.spacing = 10; top.alignChildren = ["left", "top"];
        var sw = top.add("group"); sw.preferredSize = [60, 64]; sw.helpTip = "Top: new color. Bottom: current color (click it to go back to it)";
        var btn = top.add("group"); btn.orientation = "column"; btn.spacing = 6; btn.alignChildren = ["fill", "top"];
        var bOk = btn.add("button", undefined, "OK", { name: "pickOk" }), bCa = btn.add("button", undefined, "Cancel", { name: "pickCancel" }); bOk.preferredSize = bCa.preferredSize = [76, 24];
        function fld(label, unit, gap) { var g = side.add("group"); g.spacing = 4; g.alignChildren = ["left", "center"]; if (gap) g.margins = [0, 6, 0, 0]; g.add("statictext", undefined, label).preferredSize = [16, 18]; var f = g.add("edittext", undefined, "", { name: "pick" + label + (unit || "") }); f.preferredSize = [58, 22]; g.add("statictext", undefined, unit || "").preferredSize = [14, 18]; return f; }
        var F = { H: fld("H", "\u00B0", true), S: fld("S", "%"), B: fld("B", "%"), R: fld("R", "", true), G: fld("G"), Bl: fld("B", " "), X: fld("#", "", true) };
        function cur() { return toHex(hsv2rgb(HSV[0], HSV[1], HSV[2])); }
        function fields(skip) {
            var x = cur(), c = hex(x), v = { H: Math.round(HSV[0] * 360) % 360, S: Math.round(HSV[1] * 100), B: Math.round(HSV[2] * 100), R: Math.round(c[0] * 255), G: Math.round(c[1] * 255), Bl: Math.round(c[2] * 255), X: x.substr(1) };
            for (var k in F) if (k !== skip && F[k].text !== String(v[k])) F[k].text = String(v[k]);
        }
        function apply(skip) { fields(skip); if (cur() !== normHex(pHex.text)) pickColor(cur(), false); poke(); }
        sv.onDraw = function () {
            var g = this.graphics, n = 32, c = SZ / n, i, j;
            for (j = 0; j < n; j++) for (i = 0; i < n; i++) fillR(g, i * c, j * c, c + 0.6, c + 0.6, hsv2rgb(HSV[0], i / (n - 1), 1 - j / (n - 1)).concat([1]));
            var x = HSV[1] * SZ, y = (1 - HSV[2]) * SZ; g.newPath(); g.ellipsePath(x - 6, y - 6, 12, 12);
            g.strokePath(g.newPen(g.PenType.SOLID_COLOR, HSV[2] > 0.65 && HSV[1] < 0.45 ? [0, 0, 0, 1] : [1, 1, 1, 1], 2)); strokeR(g, 0.5, 0.5, SZ - 1, SZ - 1, C.line);
        };
        hu.onDraw = function () {
            var g = this.graphics, n = 64, i; for (i = 0; i < n; i++) fillR(g, 4, i * SZ / n, 14, SZ / n + 0.6, hsv2rgb(i / n, 1, 1).concat([1]));
            var y = HSV[0] * SZ; strokeR(g, 1, Math.max(0.5, y - 3), 20, 6, [1, 1, 1, 1], 1.5);
        };
        sw.onDraw = function () { var g = this.graphics; fillR(g, 0, 0, 60, 32, hex(cur()).concat([1])); fillR(g, 0, 32, 60, 32, hex(st.orig).concat([1])); strokeR(g, 0.5, 0.5, 59, 63, C.line); };
        function at(e, k) { var x = Math.max(0, Math.min(1, e.clientX / SZ)), y = Math.max(0, Math.min(1, e.clientY / SZ)); if (k === "hue") HSV[0] = Math.min(0.999, y); else { HSV[1] = x; HSV[2] = 1 - y; } apply(); }
        [[sv, "sv"], [hu, "hue"]].forEach(function (p) {
            p[0].addEventListener("mousedown", function (e) { st.drag = p[1]; at(e, p[1]); });
            p[0].addEventListener("mousemove", function (e) { if (st.drag === p[1] && e.buttons) at(e, p[1]); else if (!e.buttons) st.drag = null; });
            p[0].addEventListener("mouseup", function () { st.drag = null; });
        });
        sw.addEventListener("mousedown", function (e) { if (e.clientY > 32) { HSV = hsvOf(hex(st.orig)); apply(); } });
        function num(f, hi) { var v = parseFloat(f.text); return isNaN(v) ? null : Math.max(0, Math.min(hi, v)); }
        function hsbIn(k) { return function () { var h = num(F.H, 360), s = num(F.S, 100), b = num(F.B, 100); if (h === null || s === null || b === null) return; HSV = [Math.min(0.999, (h % 360) / 360), s / 100, b / 100]; apply(k); }; }
        function rgbIn(k) { return function () { var r = num(F.R, 255), g = num(F.G, 255), b = num(F.Bl, 255); if (r === null || g === null || b === null) return; HSV = hsvOf([r / 255, g / 255, b / 255]); apply(k); }; }
        F.H.onChange = hsbIn("H"); F.S.onChange = hsbIn("S"); F.B.onChange = hsbIn("B");
        F.R.onChange = rgbIn("R"); F.G.onChange = rgbIn("G"); F.Bl.onChange = rgbIn("Bl");
        F.X.onChanging = F.X.onChange = function () { var v = normHex(F.X.text); if (v && v !== cur()) { HSV = hsvOf(hex(v)); apply("X"); } };
        st.close = function (keep, closing) {
            if (st.done) return; st.done = true;
            if (!keep && normHex(pHex.text) !== st.orig) { HSV = hsvOf(hex(st.orig)); pickColor(st.orig, false); }
            if (PK === st) PK = { w: null };
            if (!closing) { G0.__titePickWin = w; app.scheduleTask("try { $.global.__titePickWin.close(); } catch (e) {} $.global.__titePickWin = null;", 80, false); }   // a moment later, so a field you just typed in is done first
            poke();
        };
        bOk.onClick = function () { st.close(true); }; bCa.onClick = function () { st.close(false); };
        w.onClose = function () { st.close(false, true); };          // the window's own close box works like Cancel, as in After Effects
        fields(); w.layout.layout(true); w.show();
    }
    pSw.addEventListener("mousedown", openPicker); pSw.helpTip = "Click to choose a color";
    function pickColor(v) {
        if (!shown[curPart()[0]] || !shown[curPart()[0]].c) { say("This part has no color in this style."); return; }
        pH.set(v); pH.old = null;
        if (setPart("c", v)) live("part");
        poke();
    }

    var uW = slider("Width", "pw", 0, 20, 3, function (x) { return x.toFixed(1) + " px"; }, "pw");

    // font of the title or the text (EffectCraft's own list, written in when the panel was installed)
    var FONTS_ = typeof FONTS_BUILT !== "undefined" && FONTS_BUILT && FONTS_BUILT.length ? FONTS_BUILT : [["Arial", ["Regular", "Bold", "Italic", "Bold Italic"]], ["Georgia", ["Regular", "Bold", "Italic"]], ["Segoe UI", ["Regular", "Bold"]], ["Verdana", ["Regular", "Bold"]], ["Impact", ["Regular"]], ["Courier New", ["Regular", "Bold"]]];
    if (!FONTS_.some(function (x) { return x[0] === "Inter"; })) FONTS_.unshift(["Inter", ["Regular", "Bold"]]);
    // two rows (font, then its style), each menu as wide as the panel allows, so long names never spill over the next control
    var fontRow = ui.add("group", undefined, undefined, { name: "fontRow" }); fontRow.orientation = "column"; fontRow.spacing = 4; fontRow.alignment = ["fill", "top"]; fontRow.alignChildren = ["fill", "top"];
    function fontLine(label) { var g = fontRow.add("group"); g.spacing = 4; g.alignChildren = ["left", "center"]; var t = g.add("statictext", undefined, label); t.preferredSize = [78, 18]; return g; }
    function short(x, n) { return x.length > n ? x.substr(0, n - 1).replace(/\s+$/, "") + "\u2026" : x; }
    var fFam = fontLine("Font").add("dropdownlist", undefined, FONTS_.map(function (x) { return short(x[0], 24); }), { name: "fontFamily" }); fFam.preferredSize = [190, 22]; fFam.selection = 0;
    var fSty = fontLine("Font style").add("dropdownlist", undefined, ["Regular"], { name: "fontStyle" }); fSty.preferredSize = [190, 22]; fSty.selection = 0;
    var fQuiet = false;
    function famIndex(f) { for (var i = 0; i < FONTS_.length; i++) if (FONTS_[i][0].toLowerCase() === (f || "").toLowerCase()) return i; return -1; }
    function fillStyles(i, st) {
        var L = FONTS_[i] ? FONTS_[i][1] : ["Regular"], k = 0, j; fSty.removeAll();
        for (j = 0; j < L.length; j++) { fSty.add("item", short(L[j], 24)); if (L[j] === st) k = j; else if (st === undefined && L[j] === "Regular" && k === 0) k = j; }
        fSty.selection = k;
    }
    function showFont(v) {
        var on = !!(v && v.f);              // only the title and the text have a font: the row is there only for them
        if (fontRow.visible !== on) { fontRow.visible = on; ui.layout.layout(true); } if (!on) return;
        fQuiet = true; var i = famIndex(v.f);
        if (i < 0) { FONTS_.push([v.f, [v.st || "Regular"]]); fFam.add("item", short(v.f, 24)); i = FONTS_.length - 1; }
        fFam.selection = i; fillStyles(i, v.st || "Regular"); fQuiet = false;
    }
    fFam.onChange = function () { if (fQuiet || !fFam.selection) return; fQuiet = true; var e = curPart()[0], cur = shown[e] && shown[e].st; fillStyles(fFam.selection.index, cur); fQuiet = false; setFontPart(); };
    fSty.onChange = function () { if (!fQuiet && fSty.selection) setFontPart(); };
    function setFontPart() { var e = curPart()[0]; if (!shown[e] || !shown[e].f) return; setPart("f", FONTS_[fFam.selection.index][0]); var L = FONTS_[fFam.selection.index][1]; setPart("st", fSty.selection ? L[fSty.selection.index] || "Regular" : "Regular"); live("part"); }
    var PARTS = { call: {}, titles: {} }, shown = {}, partCh = {};
    function PT() { return PARTS[kind() === "titles" ? "titles" : "call"]; }
    function EL() { return kind() === "titles" ? TITLE_EL : CALL_EL; }   // PART: what you set here (used for new call outs too); shown: what the fields show now;
                                              // partCh: the parts and settings changed since the last change was applied (only those are sent)
    var pH = { f: pHex, now: "", old: null, set: function (x) { if (x === pHex.text) { pH.now = x; return; } pH.old = pHex.text; pH.now = x; pHex.text = x; } };
    function curPart() { var n = pList.selection ? pList.selection.text : "", E = EL(); for (var i = 0; i < E.length; i++) if (E[i][0] === n) return E[i]; for (i = 0; i < E.length; i++) if (shown[E[i][0]]) return E[i]; return E[0]; }
    // the part menu lists only the parts this call out (or the chosen style) has
    var pQuiet = false;
    function fillParts() {
        var names = EL().filter(function (x) { return shown[x[0]]; }).map(function (x) { return x[0]; }), now = [], i, want = pList.selection ? pList.selection.text : "";
        for (i = 0; i < pList.items.length; i++) now.push(pList.items[i].text);
        if (!names.length || now.join("|") === names.join("|")) return;
        pQuiet = true; pList.removeAll(); names.forEach(function (n) { pList.add("item", n); });
        pList.selection = Math.max(0, names.indexOf(want)); pQuiet = false;
    }
    function normHex(x) { x = (x || "").replace(/\s/g, ""); if (x.charAt(0) !== "#") x = "#" + x; if (/^#[0-9a-f]{3}$/i.test(x)) x = "#" + x.charAt(1) + x.charAt(1) + x.charAt(2) + x.charAt(2) + x.charAt(3) + x.charAt(3); return /^#[0-9a-f]{6}$/i.test(x) ? x.toLowerCase() : null; }
    pSw.onDraw = function () { var v = normHex(pHex.text) ? hex(normHex(pHex.text)) : null; if (v) fillR(this.graphics, 0, 0, 18, 18, v.concat([1])); else strokeR(this.graphics, 0.5, 0.5, 17, 17, C.line); };
    function partRows() { var e = curPart(), v = shown[e[0]] || {}; return [!!e[2] && v.w !== undefined, !!v.f]; }   // [width row, font row]
    function showPart() {
        fillParts();
        if (PK.w && (PK.part !== curPart()[0] || PK.shown !== shown)) PK.close(true);     // another part or call out: the picker closes, keeping its color
        var e = curPart(), v = shown[e[0]] || {};
        pH.set(v.c || ""); pHex.enabled = !!v.c; if (v.w !== undefined) uW.set(v.w);
        var hasW = !!e[2] && v.w !== undefined;          // Title, Text and Box have no width: the row is there only for the others
        if (uW.row.visible !== hasW) { uW.row.visible = hasW; ui.layout.layout(true); } showFont(v.f ? v : null);
        if (v.c) { var h = rgb2hsv(hex(v.c)); if (h[1] > 0.02) HSV = h; else HSV = [HSV[0], h[1], h[2]]; }
        poke();
    }
    function loadParts(src) {            // src: the parts of a call out, or null for the chosen style's own ones plus yours
        var PART = PT();
        if (!src && kind() === "titles") { var tpr = S.sel && S.sel.pr.kind === "titles" ? S.sel.pr : LIB.titles[0]; src = presentParts(tpr, { show2: !!cShow.value, t1: cT1.get(), t2: cT2.get() }, mergeParts(titleParts(tpr), PART)); }
        if (!src) {
            var df = callDefaults(S.sel ? S.sel.pr.d : LIB.call[0].d), k; src = {};
            for (k in df) { if (!S.sel ? false : !S.sel.pr.d.box && (k === "Box" || k === "Border")) continue; src[k] = { c: toHex(df[k].c) }; if (df[k].w !== undefined) src[k].w = df[k].w; if (k === "Title" || k === "Text") { src[k].f = "Inter"; src[k].st = k === "Title" ? "Bold" : "Regular"; } if (PART[k]) { if (PART[k].c) src[k].c = PART[k].c; if (PART[k].w !== undefined) src[k].w = PART[k].w; if (PART[k].f) { src[k].f = PART[k].f; src[k].st = PART[k].st; } } }
        }
        shown = src; showPart();
    }
    function setPart(key, v) {
        var e = curPart()[0]; if (!shown[e]) return false;
        var PART = PT(); PART[e] = PART[e] || {}; PART[e][key] = v; shown[e][key] = v;
        partCh[e] = partCh[e] || {}; partCh[e][key] = true; return true;
    }
    pList.onChange = function () { if (!pQuiet) showPart(); };
    // typed colors: applied as soon as the code is complete (#rrggbb, rrggbb or #rgb). The field is never rewritten
    // while you type; a text that is only the previous part's color coming back from the focused field is ignored.
    pHex.onChanging = pHex.onChange = function () {
        var v = pHex.text.replace(/\s/g, ""); if (v.charAt(0) !== "#") v = "#" + v;
        if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3);
        if (pH.old !== null && pHex.text === pH.old) return;
        pH.old = null;
        if (!/^#[0-9a-f]{6}$/i.test(v) || v.toLowerCase() === pH.now.toLowerCase()) return;
        pH.now = v; poke(); if (setPart("c", v.toLowerCase())) live("part");
    };
    bPDef.onClick = function () {
        if (kind() === "titles") {
            PARTS.titles = {}; var T = selectedTitles();
            if (T.length) run("reset title colors", function () { T.forEach(function (l) { updateTitle(l, { reset: true }); }); loadParts(readTitle(T[0]).el); say("Colors, widths and fonts: from the style."); });
            else { loadParts(null); say("Colors, widths and fonts: from the style."); }
            return;
        }
        PARTS.call = {}; var A = selectedCalls();
        if (A.length) run("reset call out colors", function () { A.forEach(function (s) { var pr = BYID["call:" + callName(s)]; if (!pr) return; var df = callDefaults(pr.d), el = {}, k; for (k in df) el[k] = { c: toHex(df[k].c), w: df[k].w }; updateCallout(s, { el: el }); }); loadParts(readParts(A[0])); say("Colors and widths: from the style."); });
        else { loadParts(null); say("Colors and widths: from the style."); }
    };

    var colRow = ui.add("group"); colRow.spacing = 4; colRow.alignment = ["fill", "top"]; colRow.alignChildren = ["left", "center"];
    var cf = [], cs = [];
    [0, 1, 2].forEach(function (i) {
        var sw = colRow.add("group"); cs.push(sw); sw.preferredSize = [18, 18]; sw.onDraw = function () { fillR(this.graphics, 0, 0, 18, 18, hex(COLORS[i]).concat([1])); };
        var f = colRow.add("edittext", undefined, COLORS[i], { name: "color" + i }); f.preferredSize = [58, 20]; cf.push(f);
        f.onChange = f.onChanging = function () { var v = f.text.replace(/\s/g, ""); if (v.charAt(0) !== "#") v = "#" + v; if (/^#[0-9a-f]{6}$/i.test(v)) { if (COLORS[i] === v) return; COLORS[i] = v; save("colors", COLORS); if (!i) live("c"); } };
    });

    // more options for call outs and titles, folded away so the cards keep their room
    var moreTop = ui.add("group"); moreTop.alignment = ["fill", "top"]; moreTop.alignChildren = ["left", "center"];
    var cMore = moreTop.add("checkbox", undefined, "More options", { name: "more" }); cMore.value = !!load("more", false); cMore.helpTip = "Animate out, ALL CAPS, tracking, opacity, distance / margin";
    var moreBox = ui.add("group", undefined, undefined, { name: "moreBox" }); moreBox.orientation = "column"; moreBox.spacing = 4; moreBox.alignment = ["fill", "top"]; moreBox.alignChildren = ["fill", "top"];
    var mChk = moreBox.add("group"); mChk.spacing = 12; mChk.alignChildren = ["left", "center"];
    var cOut = mChk.add("checkbox", undefined, "Animate out", { name: "cout" }); cOut.value = true; cOut.helpTip = "Off: it stays on screen to the end, with no exit animation";
    var cCaps = mChk.add("checkbox", undefined, "ALL CAPS", { name: "ccaps" }); cCaps.helpTip = "The title in capitals (what you typed stays as it is)";
    cOut.onClick = function () { live("out"); }; cCaps.onClick = function () { live("caps"); };
    var uTrk = slider("Tracking", "trk", -50, 300, 0, function (x) { return String(Math.round(x)); }, "trk", moreBox); uTrk.s.helpTip = "Space between the letters (title and text)";
    var uOp = slider("Opacity", "op", 0, 100, 100, pct, "op", moreBox);
    var uDist = slider("Distance", "dist", 30, 300, 100, pct, "dist", moreBox); uDist.s.helpTip = "How far the text is from the null";
    var uMar = slider("Margin", "mg", 0, 20, 6, function (x) { return x.toFixed(1) + " %"; }, "mg", moreBox); uMar.s.helpTip = "Space to the edge of the frame when a direction is chosen";
    cMore.onClick = function () { save("more", cMore.value); sync(); };
    function moreOpts(o, k) { o.out = !!cOut.value; o.caps = !!cCaps.value; o.trk = Math.round(uTrk.get()); o.op = Math.round(uOp.get()); if (k === "call") { o.dist = Math.round(uDist.get()); o.len = Math.round(uLen.get()); } else o.mg = Math.round(uMar.get() * 10) / 10; return o; }
    function moreChanged(ch, o, k) { var all = moreOpts({}, k); ["out", "caps", "trk", "op", "dist", "mg", "len"].forEach(function (x) { if (ch[x] && all[x] !== undefined) o[x] = all[x]; }); }
    function moreLoad(r) { cOut.value = r.out !== false; cCaps.value = !!r.caps; uTrk.set(r.trk || 0); uOp.set(r.op === undefined ? 100 : r.op); if (r.dist !== undefined) uDist.set(r.dist); if (r.len !== undefined) uLen.set(r.len); if (r.mg !== undefined) uMar.set(r.mg); }

    // buttons
    var btn = ui.add("group"); btn.spacing = 6; btn.alignment = ["fill", "top"]; btn.alignChildren = ["fill", "center"];
    var bApply = btn.add("button", undefined, "Apply", { name: "apply" }), bSave = btn.add("button", undefined, "Save", { name: "savePreset" }); bApply.preferredSize = [150, 26]; bSave.preferredSize = [70, 26];
    bSave.helpTip = "Save the selected preset with these settings to \u2605 Mine";

    // Customizer: what is already on the layer
    var cusTop = ui.add("group"); cusTop.alignment = ["fill", "top"]; cusTop.alignChildren = ["fill", "center"];
    var cus = ui.add("group"); cus.spacing = 4; cus.alignment = ["fill", "top"]; cus.alignChildren = ["left", "center"];
    var insts = cusTop.add("dropdownlist", undefined, ["On layer: nothing"], { name: "instances" }); insts.selection = 0; insts.alignment = ["fill", "center"]; insts.preferredSize = [265, 22];
    var bDel = cus.add("button", undefined, "Remove", { name: "remove" }), bAll = cus.add("button", undefined, "Remove all", { name: "removeAll" });
    bDel.preferredSize = [90, 22]; bAll.preferredSize = [100, 22];

    // --- logic ---
    function kind() { return S.sel ? S.sel.pr.kind : S.tab === "fav" || S.tab === "text" && S.grp === "layer" ? "motion" : S.tab; }
    function isLoopPr(p) { return p.kind === "loop" || p.kind === "fx" || (p.kind === "text" && !!p.d.loop); }
    function isLoop() { var k = kind(); return k === "loop" || k === "fx" || (k === "text" && S.sel && !!S.sel.pr.d.loop); }
    function dirActive() { var k = kind(), d = S.sel && S.sel.pr.d; return k === "call" || k === "titles" ? true : k === "motion" ? !S.sel || hasDir(d) : k === "text" ? !S.sel || !!((d.x || d.y) && !d.rnd && !d.loop) : false; }
    function sync() {                      // show only what makes sense for the selected kind
        var k = kind(), lp = isLoop(), io = (k === "motion" || k === "text") && !lp, ct = k === "call" || k === "titles", moved = false, vis = function (c, v) { v = !!v; if (c.visible !== v) { c.visible = v; moved = true; } };
        vis(groups, S.tab === "text");
        vis(modeRow, io); vis(uDur.row, !lp); vis(uSpd.row, lp); vis(uInt.row, true); vis(uSp.row, k === "text" && !lp); vis(uStag.row, io); vis(row, io || ct); vis(ease, !ct); vis(chk, !ct); vis(callBox, ct); vis(cNull.row, k === "call"); vis(cFol, k === "call"); vis(order, k === "text"); vis(sideBox, ct); vis(txtRow, false);
        vis(colRow, k === "trans" || k === "text"); vis(partRow, ct); vis(moreTop, ct); vis(moreBox, ct && cMore.value); vis(uDist.row, k === "call"); vis(uLen.row, k === "call"); vis(uMar.row, k === "titles"); var pv = ct ? partRows() : [false, false]; vis(uW.row, pv[0]); vis(fontRow, pv[1]); if (!ct && PK.w) PK.close(true);
        uInt.label.text = ct ? "Size" : "Intensity"; cT2.lab.text = k === "titles" ? "Subtitle" : "Text";
        cT2.row.enabled = !(k === "titles" && S.sel && S.sel.pr.name === "Social Handle");     // that style has no subtitle
        try { var mx = k === "titles" ? 20 : 6; if (uDur.s.maxvalue !== mx) uDur.s.maxvalue = mx; } catch (e) {}
        if (moved) ui.layout.layout(true);
        bApply.text = k === "trans" ? "Add to cut" : k === "titles" ? "Insert title" : k === "call" ? "Add call out" : "Apply";
    }
    function choose(it) {
        // already on the layer: load it, so the sliders show what they are about to change
        if (it.mine === undefined && S.mode !== "both") {
            refresh();
            var m = isLoopPr(it.pr) ? "loop" : S.mode, on = -1;
            list.forEach(function (x, i) { if (x.p === it.pr.id && x.m === m) on = i; });
            if (on >= 0) { insts.selection = on; loadInst(list[on]); return; }
        }
        if (it.pr.kind === "call") {
            var co = calloutOf(firstSel());
            if (co && callName(co) !== it.pr.name) {
                var npr = it.pr; S.sel = { pr: npr, used: true };
                run("call out style", function () { var ro = callOpts(opts()); ro.el = {}; restyleCallout(co, npr, ro); say("Style: " + npr.name + ". Add call out = a new one."); });
                lastSel = lastCall = ""; refresh(); return;          // read it again: the new style can have other parts
            }
            if (co) { loadCall(co); say("Click another style to change this call out. Add call out = a new one."); return; }
        }
        if (it.pr.kind === "titles") {
            var tl = titleOf(firstSel()), tm = tl ? getTitle(tl) : null;
            if (tm && tm.name !== it.pr.name) {
                var tpr = it.pr; S.sel = { pr: tpr, used: true };
                run("title style", function () { updateTitle(tl, { name: tpr.name }); say("Style: " + tpr.name + ". Insert title = a new one."); });
                lastSel = lastCall = ""; refresh(); return;
            }
            if (tm) { loadTitle(tl); say("Click another style to change this title. Insert title = a new one."); return; }
        }
        S.sel = { pr: it.pr, mine: it.mine }; var d = it.pr.d, k = it.pr.kind, o = it.mine !== undefined ? mine[it.mine].o : null;
        S.dir = null;
        if (o) { S.mode = o.mode || S.mode; S.dir = o.a === undefined ? null : o.a; uDur.set(o.dur); uInt.set(o.n * 100); uSpd.set((o.v || 1) * 100); if (o.s !== undefined && o.s !== null) uSp.set(o.s * 100); ease.selection = o.e ? EASE_NAMES.indexOf(o.e) + 1 : 0; order.selection = o.o ? ORDERS.indexOf(o.o) : 0; }
        else if (!keep.value) { uDur.set(k === "trans" ? 0.8 : k === "titles" ? 5 : (d && d.t) || 1); uInt.set(100); uSpd.set(100); if (d && d.sp !== undefined) uSp.set(d.sp * 100); ease.selection = 0; order.selection = 0; }
        else if (k === "titles" && uDur.get() < 2) uDur.set(5);
        if (!o && (k === "call" || k === "titles")) moreLoad({ out: true, caps: false, trk: 0, op: 100, dist: 100, mg: 6, len: 0 });     // a new style starts from the defaults (Keep settings is not on these tabs)
        sync();
        if (k === "call" && !calloutOf(firstSel())) loadParts(null);
        if (k === "titles" && !titleOf(firstSel())) loadParts(null);
        say(k === "trans" ? "Put the playhead on the cut." : k === "call" && calloutOf(firstSel()) ? "Click a style to change this call out. Add call out = a new one." : it.pr.name + (k === "titles" || k === "call" ? ": inserted at the playhead." : ": double-click or Apply."));
    }
    function idx(dd) { return dd.selection ? dd.selection.index : 0; }
    function opts() {
        var k = kind(), o = { dur: Math.round(uDur.get() * 100) / 100, n: Math.round(uInt.get()) / 100, v: Math.round(uSpd.get()) / 100, a: dirActive() ? S.dir : null, e: idx(ease) ? EASE_NAMES[idx(ease) - 1] : null, at: cti.value ? "cti" : "layer", stagger: uStag.get(), c: COLORS[0], t1: t1.text, t2: t2.text };
        if (k === "text") { o.s = Math.min(0.95, uSp.get() / 100); o.o = ORDERS[idx(order)] || null; if (S.sel && S.sel.pr.d.sp >= 0.99) o.s = undefined; }
        return o;
    }
    function comp() { var c = app.project.activeItem; if (!(c instanceof CompItem)) { say("Open a composition first."); return null; } return c; }
    function run(label, f) {
        app.beginUndoGroup(APP + ": " + label);
        try { f(); } catch (e) { say("Error: " + e.message); } finally { app.endUndoGroup(); }
        lastSel = ""; refresh();
        if (S.sel) S.sel.used = true;
    }
    function applyClick() {
        if (!S.sel) { say("Pick a preset."); return; }
        var c = comp(), pr = S.sel.pr, o = opts(); if (!c) return;
        if (pr.kind === "trans") return run(pr.name, function () { var r = addTransition(c, pr, o); say(pr.name + " added (" + r.t0.toFixed(2) + "\u2013" + r.t1.toFixed(2) + " s)."); });
        if (pr.kind === "titles") return run(pr.name, function () { addTitle(c, pr, titleOpts(o)); say(pr.name + " added as a precomp. Select it to change it."); });
        if (pr.kind === "call") {
            var nm = cNull.get().replace(/^\s+|\s+$/g, ""), f = firstSel(), tg = nm ? findTarget(c, nm) : f && !calloutOf(f) ? f : null;
            if (nm && !tg) { say("No layer named \"" + nm + "\" in this comp."); return; }
            return run(pr.name, function () { o = callOpts(o); o.target = tg; delete o.at; addCallout(c, pr, o); say(pr.name + (tg ? ": follows \"" + tg.name + "\"." : ": no null, starts at the Point control.")); });
        }
        var L = []; for (var i = 0; i < c.selectedLayers.length; i++) L.push(c.selectedLayers[i]);
        if (!L.length) { say("Select at least one layer."); return; }
        run(pr.name, function () {
            var r = applyTo(L, pr, S.mode === "both" ? ["in", "out"] : [S.mode], o);
            say(!r.skipped ? pr.name + ": " + r.done + " layer(s)." : (r.done ? r.done + " done, " : "") + r.skipped + " skipped: " + r.why);
        });
    }
    function callOpts(o) { o.tanim = TA[idx(cAnim)] || ""; o.t1 = cT1.get(); o.t2 = cT2.get(); o.follow = !!cFol.value; o.show2 = !!cShow.value; o.el = JSON.parse(JSON.stringify(PARTS.call)); o.side = S.side; o.vside = S.vside; return moreOpts(o, "call"); }
    function titleOpts(o) { o.t1 = cT1.get(); o.t2 = cT2.get(); o.show2 = !!cShow.value; o.tanim = TA[idx(cAnim)] || ""; o.el = JSON.parse(JSON.stringify(PARTS.titles)); o.a = S.dir; o.side = S.side; o.vside = S.vside; return moreOpts(o, "titles"); }
    bApply.onClick = applyClick;
    bSave.onClick = function () {
        if (!S.sel) { say("Pick a preset."); return; }
        var o = opts(); o.mode = S.mode; delete o.t1; delete o.t2; delete o.at; delete o.stagger;
        var n = 1, base = S.sel.pr.name; mine.forEach(function (m) { if (m.id === S.sel.pr.id) n++; });
        mine.push({ name: base + " " + n, id: S.sel.pr.id, o: o }); save("mine", mine); touch(); say("Saved: " + base + " " + n);
    };

    // selected layer -> list of animations
    var list = [], lastSel = "", lastCall = "", want = 0;       // want: instance to keep chosen after a change; otherwise the newest one
    function firstSel() { var c = app.project.activeItem; return c instanceof CompItem && c.selectedLayers.length ? c.selectedLayers[0] : null; }
    function refresh() {
        var l = firstSel(), m = l ? getMeta(l) : null, key = l ? l.containingComp.id + "/" + l.index + "/" + (l.comment || "").length + "/" + m.next + "/" + m.list.length : "-";
        if (key === lastSel) return; lastSel = key;
        list = m ? m.list : []; insts.removeAll();
        var co = calloutOf(l), tl = co ? null : titleOf(l) || (S.tab === "titles" ? openTitle() : null), tm = tl ? getTitle(tl) : null, ck = co ? co.containingComp.id + "/" + co.name : tm ? "T/" + tl.containingComp.id + "/" + tl.index + "/" + tm.name : "";
        if (!list.length) insts.add("item", co ? "On layer: " + callName(co) : tm ? "On layer: " + tm.name : l ? "On layer: nothing" : "On layer: \u2013");
        for (var i = 0; i < list.length; i++) insts.add("item", instName(list[i]));
        var s = 0; list.forEach(function (x, i) { if (x.i === want || (list[s].i !== want && x.i > list[s].i)) s = i; });
        insts.selection = s; want = 0;
        if (ck !== lastCall) { lastCall = ck; if (co && S.tab === "call") loadCall(co); else if (tm && S.tab === "titles") loadTitle(tl); }
    }
    // A selected call out shows its own settings; changing them changes it.
    function loadCall(s) {
        var r = readCallout(s), pr = BYID["call:" + r.name]; if (!pr) return;
        if (S.sel && S.sel.pr !== pr || !S.sel) S.dir = null;
        S.sel = { pr: pr, used: true };
        cNull.set(r.target); if (!(pr.d.caps && cT1.get().toUpperCase() === r.t1)) cT1.set(r.t1); cT2.set(r.t2); cFol.value = r.follow; cShow.value = r.show2 !== false; cT2.f.enabled = cShow.value; caQuiet = true; cAnim.selection = Math.max(0, TA.indexOf(r.tanim || "")); caQuiet = false; uDur.set(r.dur); uInt.set(r.n * 100); moreLoad(r); S.side = r.side; S.vside = r.vside;
        if (!S.q) reveal(pr); sync(); loadParts(r.el);
    }
    function loadTitle(l) {
        var r = readTitle(l), pr = r && BYID["titles:" + r.name]; if (!pr) return;
        S.sel = { pr: pr, used: true }; S.dir = r.a; sync();
        cT1.set(r.t1); cT2.set(r.t2); cShow.value = r.show2; cT2.f.enabled = cShow.value; caQuiet = true; cAnim.selection = Math.max(0, TA.indexOf(r.tanim)); caQuiet = false; uDur.set(r.dur); uInt.set(r.n * 100); moreLoad(r); S.side = r.side; S.vside = r.vside;
        if (!S.q) reveal(pr); sync(); loadParts(r.el);
    }
    var titleSel = [];                     // titles that were selected when the change was made
    function selectedTitles() {
        var c = app.project.activeItem, out = [];
        if (c instanceof CompItem) for (var i = 0; i < c.selectedLayers.length; i++) { var l = titleOf(c.selectedLayers[i]); if (l && !l.locked && getTitle(l)) out.push(l); }
        if (!out.length) { var ot = openTitle(); if (ot && !ot.locked) out.push(ot); }      // its precomp is open in the viewer
        return out;
    }
    function flushTitle() {
        var ch = changed, L = titleSel, o = {}, all = opts(), pc = partCh, e, k;
        changed = {}; liveTask = null; titleSel = []; partCh = {};
        if (!L.length) { if (ch.show2 || ch.ct1 || ch.ct2) loadParts(null); say("No title selected: this is used for the next title. Select a title layer to change it."); return; }
        if (ch.ct1) o.t1 = cT1.get(); if (ch.ct2) o.t2 = cT2.get(); if (ch.show2) o.show2 = !!cShow.value; if (ch.tanim) o.tanim = TA[idx(cAnim)] || "";
        if (ch.part || ch.pw) { o.el = {}; for (e in pc) { o.el[e] = {}; for (k in pc[e]) o.el[e][k] = PARTS.titles[e][k]; } }
        if (ch.dur) o.dur = all.dur; if (ch.n) o.n = all.n; if (ch.a) o.a = S.dir; moreChanged(ch, o, "titles"); if (ch.side || ch.vside) { o.side = S.side; o.vside = S.vside; }
        var any = false; for (k in o) any = true;
        if (any) run("adjust title", function () { L.forEach(function (l, i) { if (i) { delete o.t1; delete o.t2; } updateTitle(l, o); }); say("Title adjusted."); if (o.show2 !== undefined || o.t1 !== undefined || o.t2 !== undefined) { var rp = readTitle(L[0]); if (rp) loadParts(rp.el); } if (o.dur !== undefined) { var r = readTitle(L[0]); if (r) uDur.set(r.dur); } });   // the length stops at the end of the comp
    }
    function flushCall() {
        var ch = changed, L = callSel, o = {}, nm = cNull.get().replace(/^\s+|\s+$/g, ""), lost = false, all = opts(), pc = partCh, e, k;
        changed = {}; liveTask = null; callSel = []; partCh = {};
        if (!L.length) return;
        if (ch.cnull) { o.target = findTarget(L[0].containingComp, nm); if (nm && !o.target) { delete o.target; lost = true; } }
        if (ch.ct1) o.t1 = cT1.get(); if (ch.ct2) o.t2 = cT2.get(); if (ch.follow) o.follow = !!cFol.value; if (ch.show2) o.show2 = !!cShow.value; if (ch.tanim) o.tanim = TA[idx(cAnim)] || ""; if (ch.part || ch.pw) { o.el = {}; for (e in pc) { o.el[e] = {}; for (k in pc[e]) o.el[e][k] = PARTS.call[e][k]; } }
        ["dur", "n", "a", "c"].forEach(function (k) { if (ch[k]) o[k] = all[k]; }); moreChanged(ch, o, "call");
        if (ch.a) { o.side = S.side; o.vside = S.vside; } else { if (ch.side) o.side = S.side; if (ch.vside) o.vside = S.vside; }     // only the row that was clicked: the other side stays as it is
        var any = false; for (var k in o) any = true;
        if (any) run("adjust call out", function () { L.forEach(function (s, i) { if (i) { delete o.target; delete o.t1; delete o.t2; } updateCallout(s, o); }); say(o.target ? "The line follows \"" + o.target.name + "\"." : "Call out adjusted."); });
        if (lost) say("No layer named \"" + nm + "\" in this comp.");
    }
    var callSel = [];                      // call outs that were selected when the change was made
    function selectedCalls() {
        var c = app.project.activeItem, out = [], seen = {};
        if (c instanceof CompItem) for (var i = 0; i < c.selectedLayers.length; i++) { var s = calloutOf(c.selectedLayers[i]); if (s && !s.locked && !seen[s.index]) { seen[s.index] = 1; out.push(s); } }
        return out;
    }
    // Sliders act on the layer by themselves, a moment after they stop moving (one undo step each time).
    // typing waits a moment for the next key, sliders for the next step, a color from the picker very briefly; clicks act at once
    var changed = {}, liveTask = null, LIVE_MS = { cnull: 200, ct1: 200, ct2: 200, c: 200, dur: 90, n: 90, v: 90, s: 90, stagger: 90, pw: 90, trk: 90, op: 90, dist: 90, mg: 90, len: 90, part: 40 };
    function live(key) {
        if (key === "pw" && !setPart("w", Math.round(uW.get() * 10) / 10)) return;
        changed[key] = true;
        if (liveTask !== null) stop(liveTask);
        if (kind() === "call") callSel = selectedCalls(); else if (kind() === "titles") titleSel = selectedTitles();
        liveTask = app.scheduleTask("$.global.__titeLive()", LIVE_MS[key] || 1, false);
    }
    function flush() {
        if (kind() === "call") return flushCall();
        if (kind() === "titles") return flushTitle();
        var ch = changed, c = app.project.activeItem, jobs = [], o = opts(), first;
        changed = {}; liveTask = null;
        if (!S.sel || !(c instanceof CompItem)) return;
        var modes = isLoopPr(S.sel.pr) ? ["loop"] : S.mode === "both" ? ["in", "out"] : [S.mode], cur = list[idx(insts)];
        var L = []; for (var i = 0; i < c.selectedLayers.length; i++) if (!c.selectedLayers[i].locked) L.push(c.selectedLayers[i]);
        L.sort(function (a, b) { return a.index - b.index; });
        modes.forEach(function (m) {
            var n = 0, w0 = 0;
            L.forEach(function (l) {
                var hit = null, one = {}, any = false;
                getMeta(l).list.forEach(function (x) { if (x.p === S.sel.pr.id && x.m === m && !(hit && cur && hit.i === cur.i)) hit = x; });
                if (!hit) return;
                if (ch.stagger && m !== "loop") {            // counted from the first layer
                    if (!n) w0 = hit.w || 0;
                    else { one.w = w0 + o.stagger * n; any = true; }
                }
                n++;
                ["dur", "n", "v", "s"].forEach(function (k) { if (ch[k] && o[k] !== undefined && (m === "loop" ? k === "n" || k === "v" : k !== "v")) { one[k] = o[k]; any = true; } });
                if (m !== "loop") ["a", "e", "o"].forEach(function (k) { if (ch[k] && (k !== "a" || dirActive()) && (k !== "o" || BYID[hit.p].kind === "text")) { one[k] = o[k]; any = true; } });
                if (ch.c && hit.c !== undefined) { one.c = o.c; any = true; }
                if (any) jobs.push([l, hit.i, one]);
            });
        });
        if (!jobs.length) return;
        first = cur ? cur.i : 0;
        run("adjust " + S.sel.pr.name, function () {
            jobs.forEach(function (j) { tweakInst(j[0], j[1], j[2]); });
            want = first; say(S.sel.pr.name + ": adjusted.");
        });
    }

    // IN / OUT: choose the preset that is already on the layer there, so its sliders are the ones you change.
    function loadMode() {
        if (S.mode === "both") return;
        refresh();
        var k = kind(), at = -1;
        list.forEach(function (x, i) {        // the kind of the open tab first, then the newest
            if (x.m !== S.mode || !BYID[x.p]) return;
            var same = BYID[x.p].kind === k, best = at >= 0 && BYID[list[at].p].kind === k;
            if (at < 0 || (same && !best) || (same === best && x.i > list[at].i)) at = i;
        });
        if (at >= 0) { insts.selection = at; loadInst(list[at]); }
        else if (S.sel && S.sel.used) { S.sel = null; S.dir = null; sync(); say("No " + S.mode.toUpperCase() + " here yet. Pick a preset."); }
    }
    function reveal(pr) {                  // open the preset's tab and scroll to its card
        var tab = pr.grp ? "text" : pr.kind;
        if (!LIB[tab]) return;
        if (S.q || S.tab !== tab || (pr.grp && S.grp !== pr.grp) || (S.sub !== "All" && S.sub !== pr.sub)) {
            S.tab = tab; if (pr.grp) S.grp = pr.grp;
            S.sub = "All"; S.q = ""; if (search.text) dropped = search.text; search.text = "";
        }
        var L = items(), n = 0; while (n < L.length && L[n].pr !== pr) n++;
        if (geo) { var r = Math.floor(n / geo.cols); if (r < S.top || r >= S.top + geo.rows) S.top = r; }
    }
    insts.onChange = function () { loadInst(list[idx(insts)]); poke(); };
    function loadInst(it) {
        if (!it) return;
        if (!BYID[it.p]) { say("This preset was removed. You can only delete it."); return; }
        S.sel = { pr: BYID[it.p], used: true }; S.dir = it.a === undefined || it.a === BYID[it.p].d.dir ? null : it.a; if (it.m !== "loop") S.mode = it.m;
        var l = firstSel(), tm = l && it.m !== "loop" ? instTiming(l, it) : null;
        uDur.set(tm ? tm[1] - tm[0] : it.d || 1); uInt.set(it.n * 100); uSpd.set((it.v || 1) * 100); if (it.s !== undefined) uSp.set(it.s * 100);
        ease.selection = it.e && it.e !== BYID[it.p].d.e ? EASE_NAMES.indexOf(it.e) + 1 : 0; order.selection = it.o ? ORDERS.indexOf(it.o) : 0;
        reveal(S.sel.pr); sync(); say("Loaded: move a slider to change it.");
    }
    bDel.onClick = function () { var l = firstSel(), it = list[idx(insts)], co = calloutOf(l), tl = co ? null : titleOf(l);
        if (tl && !it && getTitle(tl)) { run("remove title", function () { removeTitle(tl); say("Title removed."); }); return; }
        if (co && !it) { run("remove call out", function () { removeCallout(co); say("Call out removed."); }); return; }
        if (!l || !it) { say("No " + APP + " animation on this layer."); return; } run("remove", function () { removeInst(l, it.i); say("Removed: " + instName(it)); }); };
    bAll.onClick = function () { var c = comp(); if (!c) return; run("remove all", function () { var n = 0, i, A = selectedCalls(); for (i = 0; i < c.selectedLayers.length; i++) n += removeInst(c.selectedLayers[i], null); for (i = A.length - 1; i >= 0; i--) { removeCallout(A[i]); n++; } selectedTitles().forEach(function (l) { removeTitle(l); n++; }); say("Animations removed: " + n); }); };

    // The grid takes all the free height (the layout itself does not stretch groups).
    function fit() {
        var b = cus.bounds, free = ui.size.height - 8 - (b[1] + b.height), h = Math.max(150, grid.size.height + free);
        if (Math.abs(h - grid.preferredSize[1]) > 2) { grid.preferredSize = [240, h]; ui.layout.layout(true); }
    }
    // Every task tick repaints the panel, so the fast one runs only while a preview is playing.
    var G0 = $.global, anim_ = null;
    function poke() { app.scheduleTask("$.global.__titeAnim()", 1, false); }      // repaint now instead of at the next slow tick
    function stop(id) { try { app.cancelTask(id); } catch (e) {} }
    function hover(n) {
        S.hover = n;
        if (n >= 0 && anim_ === null) anim_ = G0.__titeAnimTask = app.scheduleTask("$.global.__titeAnim()", 40, true);
        else if (n < 0 && anim_ !== null) { stop(anim_); anim_ = null; }
    }
    ["__atomCraftTask", "__titeTask", "__titeAnimTask", "__titeRollTask"].forEach(function (k) { if (G0[k]) { stop(G0[k]); G0[k] = null; } });
    G0.__titeAnim = function () {};
    G0.__titeLive = function () { try { flush(); } catch (e) { say("Error: " + e.message); } };
    // call outs from earlier versions are brought up to date once per comp (one undo step)
    var upgraded = {};
    function upgradeComp() {
        var c = app.project.activeItem; if (!(c instanceof CompItem) || upgraded[c.id]) return;
        upgraded[c.id] = true; var need = false;
        for (var i = 1; i <= c.numLayers && !need; i++) { var cm = c.layer(i).comment || ""; if (ctag(cm) && cm.indexOf(CALLVER) < 0) need = true; }
        if (!need) return;
        app.beginUndoGroup(APP + ": update call outs");
        try { var n = upgradeAll(c); if (n) say("Call outs updated: " + n + " (marker on top)."); } catch (e) {} finally { app.endUndoGroup(); }
    }
    G0.__titeTick = function () { try { upgradeComp(); } catch (e) {} try { undrop(); [cNull, cT1, cT2].forEach(settle); refresh(); fit(); } catch (e) {} };
    G0.__titeTask = app.scheduleTask("$.global.__titeTick()", 200, true);
    ui.onClose = function () { stop(G0.__titeTask); hover(-1); rollOff(); if (liveTask !== null) stop(liveTask); };
    ui.onResizing = ui.onResize = function () { this.layout.resize(); };

    sync(); refresh();
    if (ui instanceof Window) { ui.center(); ui.show(); } else ui.layout.layout(true);
