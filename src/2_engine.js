    // =====================================================================================
    //  2. ENGINE - applying, updating and removing presets
    //
    //  Every preset is one "instance" on the layer: a slider "TC<n> ▸ Name IN" that holds the
    //  duration in seconds, no keys. IN is counted from the layer's in point, OUT back from its out
    //  point, so both follow the layer when it is trimmed or moved. Expressions on Transform read it. Your own keys and values stay
    //  untouched ("value" in the expression). The list of instances is kept in the layer comment.
    //  Layers made with the panel's earlier name (AtomCraft, "AC<n>") are still recognized.
    // =====================================================================================

    //  and so are those made under the name TiteCraft.
    var OLDNAMES = ["TiteCraft", "AtomCraft"];
    var TAG = "\u27E6" + APP + "\u27E7", MARK = "// " + APP + "\n", OURS = new RegExp("^// (" + OLDNAMES.join("|") + "|" + APP + ")\\n");
    function isOldName(n) { for (var i = 0; i < OLDNAMES.length; i++) if (n === OLDNAMES[i]) return true; return false; }
    var RND = "function R(n){var q=Math.sin(n*127.1+311.7)*43758.5453;return q-Math.floor(q);}";
    var TR = "ADBE Transform Group", FXG = "ADBE Effect Parade";
    var PROPS = { pos: "ADBE Position", scale: "ADBE Scale", rot: "ADBE Rotate Z", rx: "ADBE Rotate X", ry: "ADBE Rotate Y", op: "ADBE Opacity" };

    function table(rows, kind, prefix, grp) {
        return rows.map(function (r) {
            var d = r[2];
            if (d && typeof d === "object" && !d.e) d.e = "smooth";
            return { id: (prefix || kind) + ":" + r[0], kind: d && d.ta ? "text" : kind, name: r[0], sub: r[1], d: d, grp: grp };
        });
    }
    var LIB = {
        motion: table(MOTION, "motion"),
        text: table(TEXT.layer, "motion", "text", "layer").concat(table(TEXT.word, "text", "text", "word"), table(TEXT.letter, "text", "text", "letter")),
        loop: table(LOOP, "loop"), trans: table(TRANS, "trans"), call: table(CALL, "call"), titles: table(TITLES, "titles")
    };
    var BYID = {};
    (function () { function add(p) { BYID[p.id] = p; } for (var k in LIB) LIB[k].forEach(add); table(FX, "fx").forEach(add); })();

    function rad(a) { return a * Math.PI / 180; }
    function num(x) { return String(Math.round(x * 10000) / 10000); }
    function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
    function tp(l, key) { return l.property(TR).property(PROPS[key]); }
    function fxs(l) { return l.property(FXG); }
    function restRect(l) { return l.sourceRectAtTime((l.inPoint + Math.min(l.outPoint, l.containingComp.duration)) / 2, false); }   // middle of the layer: animations are at rest there
    function isText(l) { return l instanceof TextLayer; }
    function hasDir(d) { return d && d.dir !== undefined; }

    // --- data stored on the layer ---
    function tagAt(c) { var i = c.indexOf(TAG); for (var k = 0; i < 0 && k < OLDNAMES.length; k++) i = c.indexOf("\u27E6" + OLDNAMES[k] + "\u27E7"); return i; }
    function getMeta(l) {
        var c = l.comment, i, m = null;
        if (c) { i = tagAt(c); if (i >= 0) try { m = JSON.parse(c.substr(c.indexOf("\u27E7", i) + 1)); } catch (e) {} }
        return m || { next: 1, list: [], base: {} };
    }
    function setMeta(l, m) {
        var c = l.comment || "", i = tagAt(c);
        if (i >= 0) c = c.substr(0, i);
        l.comment = m.list.length ? c + TAG + JSON.stringify(m) : c;
    }
    function instName(it) { return (it.k || "AC") + it.i + " \u25B8 " + it.p.replace(/^\w+:/, "") + (it.m === "loop" ? "" : " " + it.m.toUpperCase()); }

    // --- expressions ---
    function kDecl(it) {     // k: 1 = start (hidden) state, 0 = at rest;  z = linear progress
        var sl = "effect(" + JSON.stringify(instName(it)) + ")(1).value", z;
        if (it.w === undefined) z = sl + "/100";       // made by an earlier version: a keyed 0-100 slider
        else z = (it.m === "in" ? "(time-Math.max(0,inPoint)-(" + num(it.w) + "))" : "(Math.min(outPoint,thisComp.duration)-(" + num(it.w) + ")-time)") + "/Math.max(0.001," + sl + ")";
        return "var z=Math.max(0,Math.min(1," + z + "));" +
            "function E(p){return " + EASE[it.e] + ";}var k=1-E(z);";
    }
    function loopDecl(it) {
        return "var A=" + num(it.n) + "*effect(" + JSON.stringify(instName(it)) + ")(1).value/100;var T0=inPoint*" + num(it.v) + ";var t=time*" + num(it.v) + ";";
    }
    function moveVec(l, it, d) {       // offset in px at k = 1
        if (d.d === undefined && d.m !== "rise") return null;
        var c = l.containingComp, a = rad(it.a), dx = Math.cos(a), dy = Math.sin(a), s = it.m === "in" ? -1 : 1, px, py;
        if (d.m === "rise") {
            var rc = restRect(l), sc = tp(l, "scale").valueAtTime(l.inPoint, true);
            px = Math.abs(rc.width * sc[0] / 100) * 1.04; py = Math.abs(rc.height * sc[1] / 100) * 1.04;
        } else if (d.d === "off") { px = c.width; py = c.height; }
        else px = py = d.d * c.height * it.n;
        return [s * dx * px, s * dy * py];
    }
    function chunk(l, it, key) {       // one instance's part of the expression for one property; "v" is the running value
        var pr = BYID[it.p];
        if (!pr || pr.kind === "text") return "";
        var d = pr.d, n = it.n, u = l.containingComp.height / 1080, H = kDecl(it) + "if(z>=1)return v;";      // at rest: nothing to compute
        if (pr.kind === "loop" || pr.kind === "fx") {
            var code = pr.kind === "loop" ? d : d.code;
            if (!code) return "";
            var need = { pos: /(^|[;=\s])[xy]=/, scale: /s[xy]=/, rot: /(^|[;\s])r=/, rx: /rx=/, ry: /ry=/, op: /(^|[;\s])o=/ }[key];
            if (!need.test(code)) return "";
            var set = { pos: "v[0]+=x*" + num(u) + ";v[1]+=y*" + num(u) + ";", scale: "v[0]*=sx;v[1]*=sy;", rot: "v+=r;", rx: "v+=rx;", ry: "v+=ry;", op: "v*=Math.max(0,Math.min(1,o));" }[key];
            return (/R\(/.test(code) ? RND : "") + "var x=0,y=0,sx=1,sy=1,r=0,rx=0,ry=0,o=1;" + loopDecl(it) + code + ";" + set;
        }
        if (pr.kind !== "motion") return "";
        if (key === "pos") {
            var m = moveVec(l, it, d), out = "";
            if (m) out += "v[0]+=" + num(m[0]) + "*k;v[1]+=" + num(m[1]) + "*k;";
            if (d.glitch) out += RND + "var g=Math.floor(z*9);if(z<1){v[0]+=" + num(120 * u * n) + "*(R(g)-0.5)*2*(1-z);v[1]+=" + num(40 * u * n) + "*(R(g+20)-0.5)*2*(1-z);}";
            return out ? H + out : "";
        }
        if (key === "scale") {
            if (d.glitch) return H + RND + "var g=Math.floor(z*9);if(z<1){v[0]*=1+0.6*(R(g+5)-0.5)*(1-z);v[1]*=1+0.6*(R(g+11)-0.5)*(1-z);}";
            if (!d.s) return "";
            // Intensity must not flip the layer: 0 stays 0, the rest scales around 1.
            var a = d.s[0] < 1 ? 1 - Math.min(1, (1 - d.s[0]) * n) : 1 + (d.s[0] - 1) * n, b = d.s[1] < 1 ? 1 - Math.min(1, (1 - d.s[1]) * n) : 1 + (d.s[1] - 1) * n;
            return H + "v[0]*=1+" + num(a - 1) + "*k;v[1]*=1+" + num(b - 1) + "*k;";
        }
        if (key === "rot") {
            if (!d.r) return "";
            var sg = 1;
            if (hasDir(d) && Math.abs(Math.cos(rad(it.a))) > 0.5 && Math.cos(rad(it.a)) * Math.cos(rad(d.dir)) < 0) sg = -1;
            if (it.m === "out") sg = -sg;
            return H + "v+=" + num(d.r * sg * (Math.abs(d.r) >= 180 ? 1 : n)) + "*k;";
        }
        if (key === "rx" || key === "ry") return d[key] ? H + "v+=" + num(d[key] * (d[key] >= 90 ? 1 : n) * (it.m === "out" ? -1 : 1)) + "*k;" : "";
        if (key === "op") {
            if (d.f) return H + "v*=Math.min(1,z/" + (it.e === "elastic" || it.e === "bounce" || it.e === "back" ? "0.3" : "0.55") + ");";
            if (d.flick) return H + RND + "var g=Math.floor(z*14);v*=z>=1?1:z<=0?0:(R(g+3)<z*0.9+0.15?1:0.08);";
            if (d.glitch) return H + RND + "var g=Math.floor(z*9);v*=z>=1?1:z<=0?0:(R(g+31)<0.35?0.15:1);";
            // Pop/Fly: switch the layer off while fully hidden (no trace of a zero scale or at the frame edge).
            if (d.s || d.d === "off" || d.m) return H + "if(z<=0)v=0;";
        }
        return "";
    }
    function rebuild(l, meta) {        // put the expressions together again from all instances
        for (var key in PROPS) {
            var p = tp(l, key);
            if (!p) continue;
            var body = "";
            for (var i = 0; i < meta.list.length; i++) {
                var c = chunk(l, meta.list[i], key);
                if (c) body += "/* " + instName(meta.list[i]) + " */\nv=(function(v){" + c + "return v;})(v);\n";
            }
            var cur = p.expression || "", ours = OURS.test(cur) && /^[^\n]*\nvar v=/.test(cur);   // only what this function writes; expressions of call outs and titles stay as the base
            if (cur && !ours && p.expressionEnabled) meta.base[key] = cur;           // the user's expression stays as the base
            if (!body) {
                if (ours) p.expression = meta.base[key] || "";
                delete meta.base[key];
                continue;
            }
            var base = meta.base[key], vec = key === "pos" || key === "scale";
            var src = !base ? "value" : /[;\n]/.test(base) ? "eval(" + JSON.stringify(base) + ")" : "(" + base + ")";
            var ex = MARK + "var v=" + src + ";\n" + (vec ? "v=v.length>2?[v[0],v[1],v[2]]:[v[0],v[1]];\n" : "") + body + "v";
            if (ex !== cur) p.expression = ex;
        }
    }

    // --- effects ---
    function addFx(l, match, name) { var e = fxs(l).addProperty(match); e.name = name; return e; }
    function setParams(e, params, head) {
        for (var k in params) {
            var p = e.property(k), v = params[k];
            if (!p) continue;
            if (typeof v === "string") p.expression = head + v;
            else p.setValue(v);
        }
    }
    function buildFx(l, it) {
        var pr = BYID[it.p], d = pr.d, nm = instName(it), c = l.containingComp, u = c.height / 1080, i, e;
        if (pr.kind === "motion") {
            var H = kDecl(it), fade = "Math.max(0,1-E(z))";
            H = MARK + H + "k=" + fade + ";";
            if (d.b) { e = addFx(l, "ADBE Gaussian Blur 2", nm + " \u00B7 Blur"); setParams(e, { "Blurriness": num(d.b * u * it.n) + "*k" }, H); }
            if (d.db) { e = addFx(l, "ADBE Motion Blur", nm + " \u00B7 Dir Blur"); setParams(e, { "Direction": it.a + 90, "Blur Length": num(d.db * u * it.n) + "*k" }, H); }
            for (i = 0; d.fx && i < d.fx.length; i++) {
                e = addFx(l, d.fx[i][0], nm + " \u00B7 FX" + (i + 1)); setParams(e, d.fx[i][1], H);
            }
        } else if (pr.kind === "fx") {
            var F = MARK + RND + loopDecl(it);
            if (d.glitchfx) {
                e = addFx(l, "ADBE 3D Glasses2", nm + " \u00B7 RGB");
                e.property("Left View").setValue(l.index); e.property("Right View").setValue(l.index);
                e.property("Scene Convergence").expression = F + "var g=Math.floor(t*12);R(g)>0.45?26*A*(R(g+7)-0.5)*2:3*A";
                e = addFx(l, "ADBE Wave Warp", nm + " \u00B7 Tear");
                setParams(e, { "Wave Type": 2, "Direction": 0, "Wave Speed": 0, "Wave Height": "var g=Math.floor(t*12);R(g+3)>0.7?30*A*R(g+4):0", "Wave Width": "30+120*R(Math.floor(t*12)+8)" }, F);
            }
        }
    }

    // --- masks (Reveal) ---
    function buildMask(l, it) {
        var d = BYID[it.p].d;
        if (!d.m) return;
        var r = restRect(l), g = l.property("ADBE Mask Parade"), m = g.addProperty("ADBE Mask Atom");
        m.name = instName(it) + " \u00B7 Mask";
        if (g.numProperties > 1) m.maskMode = MaskMode.INTERSECT;
        var x0 = r.left - 2, y0 = r.top - 2, x1 = r.left + r.width + 2, y1 = r.top + r.height + 2, s = new Shape();
        s.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; s.closed = true;
        m.property("ADBE Mask Shape").setValue(s);
        var a = rad(it.a), cx = Math.round(Math.cos(a)), cy = Math.round(Math.sin(a));
        var H = MARK + kDecl(it) + "k=Math.max(0,Math.min(1,k));var a=" + num(x0) + ",b=" + num(y0) + ",c=" + num(x1) + ",d=" + num(y1) + ",w=c-a,h=d-b;";
        var body, out = it.m === "out";
        if (d.m === "wipe") {      // IN: revealed along the direction; OUT: disappears the same way
            if (cx) body = (cx > 0) !== out ? "c=a+w*(1-k);" : "a=c-w*(1-k);";
            else body = (cy > 0) !== out ? "d=b+h*(1-k);" : "b=d-h*(1-k);";
        } else if (d.m === "openx") body = "a+=w/2*k;c-=w/2*k;";
        else if (d.m === "openy") body = "b+=h/2*k;d-=h/2*k;";
        else if (d.m === "box") body = "a+=w/2*k;c-=w/2*k;b+=h/2*k;d-=h/2*k;";
        else if (d.m === "rise") { var s2 = out ? 1 : -1; body = "var X=" + num(-s2 * cx * 1.04) + "*w*k,Y=" + num(-s2 * cy * 1.04) + "*h*k;a+=X;c+=X;b+=Y;d+=Y;"; }
        if (d.m === "iris")
            m.property("ADBE Mask Shape").expression = H + "var X=(a+c)/2,Y=(b+d)/2,q=Math.sqrt(w*w+h*h)/2*(1-k),z1=q*0.5523;createPath([[X,Y-q],[X+q,Y],[X,Y+q],[X-q,Y]],[[-z1,0],[0,-z1],[z1,0],[0,z1]],[[z1,0],[0,z1],[-z1,0],[0,-z1]],true)";
        else m.property("ADBE Mask Shape").expression = H + body + "createPath([[a,b],[c,b],[c,d],[a,d]],[],[],true)";
    }

    // --- text ---
    function buildText(l, it) {
        var d = BYID[it.p].d, nm = instName(it), an = l.property("ADBE Text Properties").property("ADBE Text Animators"), n = it.n;
        var td = l.property("ADBE Text Properties").property("ADBE Text Document").value, fs = td.fontSize || 60, inn = it.m !== "out", sgn = inn ? 1 : -1;
        var sp = it.s === undefined ? d.sp : it.s, od = it.o || d.od || "fwd";
        var posx = { fwd: "i/M", rev: "1-i/M", center: "Math.abs(i/M-0.5)*2", edges: "1-Math.abs(i/M-0.5)*2", random: "R(i*3+1)" }[od];
        var head = MARK + (/R\(/.test(posx + (d.loop || "")) || d.rnd || d.co ? RND : "") + "var i=textIndex-1,M=Math.max(1,textTotal-1);";
        var amt, amtF;
        if (d.loop) {
            head += loopDecl(it);
            amt = head + "var a=100*Math.max(-1,Math.min(1,A*(" + d.loop + ")));[a,a,a]";
        } else {
            head += kDecl(it).replace("var k=1-E(z);", "") + "var o=" + (inn ? posx : "1-(" + posx + ")") + ";";
            var q = sp >= 0.99 ? "var q=z>=1?1:(z>o*0.999?1:0);" : "var q=Math.max(0,Math.min(1,(z-" + num(sp) + "*o)/" + num(1 - sp) + "));";
            head += q;
            amt = head + "var k=100*(1-E(q));" + (d.rnd ? "[k*(R(i+5)-0.5)*2,k*(R(i+17)-0.5)*2,k]" : "[k,k,k]");
            amtF = head + "var k=100*(1-Math.min(1,q/" + (it.e === "linear" || it.e === "step" ? "0.15" : "0.5") + "));[k,k,k]";
        }
        function animator(suffix, expr) {
            var a = an.addProperty("ADBE Text Animator"); a.name = nm + suffix;
            var s = a.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
            s.property("basedOn").setValue(d.by);
            s.property("amount").expression = expr;
            return a.property("ADBE Text Animator Properties");
        }
        var r = restRect(l), P = animator("", amt), rnd = d.rnd;      // text bounds before the animator moves it
        // Offset in font sizes; the direction pad overrides it (only if the preset moves).
        if (d.x || d.y) {
            var x = d.x || 0, y = d.y || 0, len = Math.sqrt(x * x + y * y);
            if (!rnd && !d.loop && it.a !== null && it.a !== undefined) { x = -Math.cos(rad(it.a)) * len; y = -Math.sin(rad(it.a)) * len; }
            var g = d.mask ? 1 : n;
            P.addProperty("ADBE Text Position 3D").setValue([x * fs * g * sgn, y * fs * g * sgn, 0]);
        }
        if (d.s) P.addProperty("ADBE Text Scale 3D").setValue([Math.max(0, 100 + (d.s[0] - 100) * (d.s[0] > 100 ? n : 1)), Math.max(0, 100 + (d.s[1] - 100) * (d.s[1] > 100 ? n : 1)), 100]);
        if (d.r) P.addProperty("ADBE Text Rotation").setValue(d.r * n * sgn);
        if (d.sk) P.addProperty("ADBE Text Skew").setValue(d.sk * n * sgn);
        if (d.b) P.addProperty("ADBE Text Blur").setValue([d.b * n * fs / 100, d.b * n * fs / 100]);
        if (d.tr) P.addProperty("ADBE Text Tracking Amount").setValue(d.tr * n);
        if (d.col) P.addProperty("ADBE Text Fill Color").setValue(hex(it.c || COLORS[0]).concat([1]));
        if (d.co) {
            var co = P.addProperty("ADBE Text Character Offset");
            co.expression = MARK + RND + "1+Math.floor(24*R(Math.floor(time*20)))";
            // letters cycle, then stop on the right one, one at a time
            P.parentProperty.property("ADBE Text Selectors").property(1).property("amount").expression = head + "var k=q>=1?0:100*(0.35+0.65*R(i*7+Math.floor(time*20)));[k,k,k]";
        }
        // The fade shares the animator whenever the curve allows it: a second one doubles the work per letter.
        var own = d.co || ((it.e === "elastic" || it.e === "bounce") && !(d.s && (d.s[0] === 0 || d.s[1] === 0)));
        if (!d.loop && !d.nf && !own) P.addProperty("ADBE Text Opacity").setValue(0);
        else if (!d.loop && !d.nf) animator(" \u00B7 Fade", amtF).addProperty("ADBE Text Opacity").setValue(0);
        if (d.mask) {
            var mg = l.property("ADBE Mask Parade"), m = mg.addProperty("ADBE Mask Atom"), s = new Shape(), pad = fs * 0.12;
            m.name = nm + " \u00B7 Mask";
            if (mg.numProperties > 1) m.maskMode = MaskMode.INTERSECT;
            s.vertices = [[r.left - pad, r.top - pad], [r.left + r.width + pad, r.top - pad], [r.left + r.width + pad, r.top + r.height + pad], [r.left - pad, r.top + r.height + pad]]; s.closed = true;
            m.property("ADBE Mask Shape").setValue(s);
        }
    }

    // --- anchor to the center (scale and rotation go around the middle, the picture does not move) ---
    function centerAnchor(l) {
        var a = l.property(TR).property("ADBE Anchor Point"), p = tp(l, "pos");
        if (a.numKeys || p.numKeys || (a.expression && a.expressionEnabled) || l.nullLayer) return;
        var t = l.inPoint, r = restRect(l), old = a.value, s = tp(l, "scale").valueAtTime(t, true), z = rad(tp(l, "rot").valueAtTime(t, true)), v = p.valueAtTime(t, true);
        var nx = r.left + r.width / 2, ny = r.top + r.height / 2, dx = (nx - old[0]) * s[0] / 100, dy = (ny - old[1]) * s[1] / 100;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
        if (l.threeDLayer && (tp(l, "rx").valueAtTime(t, true) || tp(l, "ry").valueAtTime(t, true))) return;
        a.setValue(old.length > 2 ? [nx, ny, old[2]] : [nx, ny]);
        var np = [v[0] + dx * Math.cos(z) - dy * Math.sin(z), v[1] + dx * Math.sin(z) + dy * Math.cos(z)];
        if (v.length > 2) np.push(v[2]);
        p.setValue(np);
    }

    // --- instances ---
    // o: {dur, n (intensity), v (speed), a (direction|null), e (curve|null), s (spread), o (order), c (color), center}
    // w: seconds from the in point to the start (IN), or from the end to the out point (OUT)
    function makeInst(l, meta, pr, mode, o, w) {
        var d = pr.d, it = { i: meta.next++, k: "TC", p: pr.id, m: mode, n: o.n === undefined ? 1 : o.n };
        if (mode === "loop") { it.v = o.v || 1; if (d.col) it.c = o.c; }
        else {
            it.w = Math.round((w || 0) * 1000) / 1000; it.d = o.dur || d.t; it.e = o.e && d.e !== "step" ? o.e : d.e || "smooth";
            it.a = o.a !== null && o.a !== undefined ? o.a : pr.kind === "motion" ? (hasDir(d) ? d.dir : 0) : null;
            if (pr.kind === "text") { if (o.s !== undefined && o.s !== null) it.s = o.s; if (o.o) it.o = o.o; if (d.col) it.c = o.c; }
        }
        install(l, meta, it, o);
        return it;
    }
    function install(l, meta, it, o) {
        var pr = BYID[it.p], d = pr.d;
        if (pr.kind === "motion" && (d.s || d.r || d.rx || d.ry) && o.center !== false) centerAnchor(l);
        if (pr.kind === "loop" && /s[xy]=|r=|r[xy]=/.test(d) && o.center !== false) centerAnchor(l);
        if (pr.kind === "motion" && (d.rx || d.ry) || pr.kind === "loop" && /r[xy]=/.test(d)) if (!l.threeDLayer) { l.threeDLayer = true; meta.td = 1; }
        var sl = addFx(l, "ADBE Slider Control", instName(it)).property(1);
        sl.setValue(it.m === "loop" ? 100 : it.d);
        meta.list.push(it);
        buildFx(l, it);
        if (pr.kind === "motion") buildMask(l, it);
        if (pr.kind === "text") buildText(l, it);
    }
    function dropInst(l, meta, id) {
        var pre, g, i;
        meta.list.forEach(function (x) { if (x.i === id) pre = (x.k || "AC") + id + " "; });
        g = fxs(l); for (i = g.numProperties; i >= 1; i--) if (g.property(i).name.indexOf(pre) === 0) g.property(i).remove();
        g = l.property("ADBE Mask Parade"); if (g) for (i = g.numProperties; i >= 1; i--) if (g.property(i).name.indexOf(pre) === 0) g.property(i).remove();
        if (isText(l)) { g = l.property("ADBE Text Properties").property("ADBE Text Animators"); for (i = g.numProperties; i >= 1; i--) if (g.property(i).name.indexOf(pre) === 0) g.property(i).remove(); }
        meta.list = meta.list.filter(function (x) { return x.i !== id; });
    }
    function finish(l, meta) {
        var need3d = false;
        for (var i = 0; i < meta.list.length; i++) { var d = (BYID[meta.list[i].p] || {}).d || {}; if (d.rx || d.ry || (typeof d === "string" && /r[xy]=/.test(d))) need3d = true; }
        if (meta.td && !need3d) { rebuild(l, meta); l.threeDLayer = false; delete meta.td; }
        meta.list.forEach(function (x) {       // a short layer squeezes the animations: half each when it has both
            if (x.w === undefined) return;
            var both = meta.list.some(function (y) { return y.m === (x.m === "in" ? "out" : "in"); }), p = fxs(l).property(instName(x)), ex = MARK + "Math.min(value," + (both ? "0.5*" : "") + "(Math.min(outPoint,thisComp.duration)-Math.max(0,inPoint)))";
            if (p && p.property(1).expression !== ex) p.property(1).expression = ex;
        });
        rebuild(l, meta);
        setMeta(l, meta);
    }
    function instTiming(l, it) {       // [start, end] in comp time
        var e = fxs(l).property(instName(it));
        if (!e || it.m === "loop") return null;
        var p = e.property(1);
        if (it.w !== undefined) {
            var dur = p.valueAtTime(l.inPoint, true), s = it.m === "in" ? Math.max(0, l.inPoint) + it.w : layerEnd(l) - it.w - dur;
            return [s, s + dur];
        }
        if (p.numKeys < 2) return null;
        return [p.keyTime(1), p.keyTime(p.numKeys)];
    }
    function layerEnd(l) { return Math.min(l.outPoint, l.containingComp.duration); }
    function usable(l) { return l.property(TR) && tp(l, "scale") && l.hasVideo !== false && !(l instanceof CameraLayer) && !(l instanceof LightLayer); }

    // Apply a preset to layers. modes: ["in"], ["out"], ["in","out"] or ["loop"]
    function applyTo(layers, pr, modes, o) {
        var c = app.project.activeItem, done = 0, notes = {};
        var isLoop = pr.kind === "loop" || pr.kind === "fx" || (pr.kind === "text" && pr.d.loop);
        if (isLoop) modes = ["loop"];
        var sorted = layers.slice(0).sort(function (a, b) { return a.index - b.index; });
        for (var i = 0; i < sorted.length; i++) {
            var l = sorted[i];
            if (l.locked) { notes["locked"] = 1; continue; }
            if (!usable(l)) { notes["not a visual layer"] = 1; continue; }
            if ((pr.kind === "text" || pr.grp) && !isText(l)) { notes["not text"] = 1; continue; }
            var meta = getMeta(l), st = (o.stagger || 0) * i;
            for (var m = 0; m < modes.length; m++) {
                if (o.replace !== false && !isLoop) {        // a new IN animation replaces the old IN of the same kind
                    var old = meta.list.filter(function (x) { return x.m === modes[m] && BYID[x.p] && BYID[x.p].kind === pr.kind; });
                    for (var q = 0; q < old.length; q++) dropInst(l, meta, old[q].i);
                }
                var dur = o.dur || pr.d.t || 1, w = st;
                if (o.at === "cti") w = modes[m] === "out" ? layerEnd(l) - c.time - st - dur : c.time - Math.max(0, l.inPoint) + st;
                var oo = {}; for (var k in o) oo[k] = o[k]; oo.dur = dur;
                makeInst(l, meta, pr, modes[m], oo, w);
            }
            finish(l, meta);
            done++;
        }
        var why = []; for (var w in notes) why.push(w);
        return { done: done, skipped: sorted.length - done, why: why.join(", ") };
    }
    function updateInst(l, id, o) {
        var meta = getMeta(l), it = null, i, at = 0;
        for (i = 0; i < meta.list.length; i++) if (meta.list[i].i === id) { it = meta.list[i]; at = i; }
        if (!it || !BYID[it.p]) return false;
        var tm = instTiming(l, it);
        dropInst(l, meta, id);
        it.n = o.n;
        if (it.m === "loop") it.v = o.v;
        else {
            // IN keeps its start, OUT its end; one from an earlier version starts to follow the layer here
            if (it.w === undefined) it.w = !tm ? 0 : Math.round((it.m === "in" ? tm[0] - Math.max(0, l.inPoint) : layerEnd(l) - tm[1]) * 1000) / 1000;
            if (o.w !== undefined) it.w = Math.round(o.w * 1000) / 1000;
            it.d = o.dur; if (o.e && BYID[it.p].d.e !== "step") it.e = o.e;
            if (o.a !== null && o.a !== undefined) it.a = o.a;
            if (BYID[it.p].kind === "text") { if (o.s !== undefined && o.s !== null) it.s = o.s; if (o.o) it.o = o.o; }
        }
        if (it.c !== undefined && o.c) it.c = o.c;
        install(l, meta, it, o);
        meta.list.splice(at, 0, meta.list.pop());      // keep its place in the list
        finish(l, meta);
        return true;
    }
    // Change only the given settings of an instance ({dur, n, v, s, w, a, e, o, c}); everything else stays as it is.
    // a, e, o set to null go back to what the preset itself does.
    function tweakInst(l, id, ch) {
        var meta = getMeta(l), it = null, only = true, k, reset = false;
        meta.list.forEach(function (x) { if (x.i === id) it = x; });
        if (!it || !BYID[it.p]) return false;
        var pd = BYID[it.p].d;
        if ("e" in ch && !ch.e) { it.e = pd.e; delete ch.e; reset = true; }
        if ("a" in ch && (ch.a === null || ch.a === undefined)) { if (pd.dir !== undefined) it.a = pd.dir; else delete it.a; delete ch.a; reset = true; }
        if ("o" in ch && !ch.o) { delete it.o; delete ch.o; reset = true; }
        if (reset) { setMeta(l, meta); only = false; }
        for (k in ch) if (k !== "dur") only = false;
        if (only && it.w !== undefined && "dur" in ch) {              // the duration is just the slider's value
            it.d = ch.dur; fxs(l).property(instName(it)).property(1).setValue(ch.dur); setMeta(l, meta);
            return true;
        }
        var tm = instTiming(l, it), o = { n: it.n, v: it.v, dur: tm ? tm[1] - tm[0] : it.d };
        for (k in ch) o[k] = ch[k];
        return updateInst(l, id, o);
    }
    function removeInst(l, id) {       // id = null: all
        var meta = getMeta(l), ids = meta.list.map(function (x) { return x.i; }), n = 0;
        for (var i = 0; i < ids.length; i++) if (id === null || ids[i] === id) { dropInst(l, meta, ids[i]); n++; }
        if (n) finish(l, meta);
        return n;
    }

    // Panel colors: accent, second, third
    var COLORS = ["#4f7cff", "#ff5c8a", "#ffc93c"];
