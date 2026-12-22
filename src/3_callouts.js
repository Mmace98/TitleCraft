    // =====================================================================================
    //  3b. CALL OUTS
    //  A call out is a shape layer (marker, line, box; it holds all the controls) with one or two
    //  text layers parented to it. The line starts at the layer chosen in the "Target" control, read
    //  through the camera with toComp(), so it follows a null in 3D space. No keys: the entrance is
    //  counted from the layer's in point and the exit back from its out point.
    // =====================================================================================

    var CALLTAG = "\u27E6" + APP + " Call Out\u27E7", OLDCALLTAG = "\u27E6TiteCraft Call Out\u27E7";
    function ctag(c) { c = c || ""; return c.indexOf(CALLTAG) >= 0 ? CALLTAG : c.indexOf(OLDCALLTAG) >= 0 ? OLDCALLTAG : ""; }   // the tag a call out carries (also one made under the earlier name)
    var CALLVER = "\u27E6v5\u27E7";   // v5: marker on top, Marker Width sizes the dot, title and text take their color from the call out, text can be switched off
    // size of the dot on the target: Marker Width makes it bigger (2.5 = the style's own size)
    function dotSize(d) { return d.mark === "ring" || d.mark === "cross" || d.mark === "target" ?"(4+2.4*C('Marker Width').value)*U*K(0,0.25)" : d.mark === "bracket" ? "(2+2*C('Marker Width').value)*U*K(0,0.25)" : "(6+3.6*C('Marker Width').value)*U*K(0,0.25)"; }

    // Shared head of the expressions. R: the shape layer with the controls. An empty
    // Target reads as the layer itself: then the Point control is used. Gives
    // P target point, B where the label begins, s side (1 right, -1 left), U unit, p progress 0..1,
    // K(a,b) eased part of p, w1/w2 text widths, LW label width, LH label height, X label's left edge, CY its middle.
    function callHead(root, d, u) {
        return MARK + "var R=" + root + ";function C(n){return R.effect(n)(1);}" +
            "var P0=C('Point').value,P=[P0[0],P0[1]];try{var T=C('Target'),q=T.index===R.index?[NaN,0]:T.toComp(T.anchorPoint);if(isFinite(q[0]+q[1]))P=[q[0],q[1]];}catch(e){}" +
            // Distance scales the label's offset; Animate Out off: it stays on to the end (call outs made before v6 have neither)
            "var DS=1,AO=1;try{DS=C('Distance').value/100;AO=C('Animate Out').value;}catch(e){}" +
            "var U=" + num(u) + "*C('Size').value/100,O0=C('Label Offset').value,O=[O0[0]*DS,O0[1]*DS],s=O[0]<0?-1:1;" +
            // Line Length (px, 0 = from the offset): the first piece of the line, marker to the first bend, gets that length; its angle stays
            "var LL=0;try{LL=C('Line Length').value*U;}catch(e){}if(LL>0){" + lineLeg(d) + "}" +
            "var F=C('Label Follows').value?P:P0,B=[F[0]+O[0],F[1]+O[1]];" +
            "var I=Math.max(0,R.inPoint),Z=Math.min(R.outPoint,thisComp.duration),D=Math.max(0.01,Math.min(C('Duration').value,AO?(Z-I)/2:Z-I)),p=Math.max(0,Math.min(1,AO?Math.min((time-I)/D,(Z-time)/D):(time-I)/D));" +
            "function K(a,b){var x=Math.max(0,Math.min(1,(p-a)/(b-a)));return 1-Math.pow(1-x,4);}";
    }
    // A light head for the parts that need only the unit U and the progress p (K), and with mark the target point P:
    // widths, opacities, trims, markers. EffectCraft's cost grows much faster than the number of different controls an
    // expression reads (1 read 0.4 ms, 5 reads 5.7 ms, the full head about 10 ms), so these read 3 or 5 instead of 11.
    function callMini(root, u, mark) {
        return MARK + "var R=" + root + ";function C(n){return R.effect(n)(1);}var AO=1;try{AO=C('Animate Out').value;}catch(e){}var U=" + num(u) + "*C('Size').value/100;" +
            "var I=Math.max(0,R.inPoint),Z=Math.min(R.outPoint,thisComp.duration),D=Math.max(0.01,Math.min(C('Duration').value,AO?(Z-I)/2:Z-I)),p=Math.max(0,Math.min(1,AO?Math.min((time-I)/D,(Z-time)/D):(time-I)/D));" +
            "function K(a,b){var x=Math.max(0,Math.min(1,(p-a)/(b-a)));return 1-Math.pow(1-x,4);}" +
            (mark ? "var P0=C('Point').value,P=[P0[0],P0[1]];try{var T=C('Target'),q=T.index===R.index?[NaN,0]:T.toComp(T.anchorPoint);if(isFinite(q[0]+q[1]))P=[q[0],q[1]];}catch(e){}" : "");
    }
    // Sets O so that the line from the marker to its first bend is LL long (expression text; matches "mid" in addCallout)
    function lineLeg(d) {
        if (d.path === "right") return "O=[O[0],(O[1]>0?1:-1)*LL];";                                     // a straight drop, then along the text
        if (d.box && d.path !== "curve" && d.path !== "straight")                                       // the bend sits a little before the box
            return "var k=1,q=Math.sqrt(O[0]*O[0]+O[1]*O[1])||1;k=LL/q;for(var it=0;it<5;it++){var lx=O[0]*k-s*Math.min(70*U,Math.abs(O[0])*k*0.5),ly=O[1]*k,lg=Math.sqrt(lx*lx+ly*ly)||1;k*=LL/lg;}O=[O[0]*k,O[1]*k];";
        return "var q=Math.sqrt(O[0]*O[0]+O[1]*O[1])||1;O=[O[0]*LL/q,O[1]*LL/q];";
    }
    function callLabel(d, u) {
        var f1 = num(d.f1), f2 = num(d.f2);
        return "function S(n){try{var L=C(n);if(!L.enabled)return [0,0];var r=L.sourceRectAtTime((I+Z)/2,false);return r.width>0?[r.width,r.top+r.height]:[0,0];}catch(e){return [0,0];}}" +
            "var g=U/" + num(u) + ",r1=S('Title Layer'),r2=S('Text Layer'),w1=r1[0]*g,w2=r2[0]*g,LW=Math.max(w1,w2);" +
            // cap heights; more lines push the height
            "var h1=" + f1 + "*U*0.72+(r1[1]>" + num(d.f1 * u * 0.6) + "?r1[1]*g:0),h2=w2?" + f2 + "*U*0.72+(r2[1]>" + num(d.f2 * u * 0.6) + "?r2[1]*g:0):0,gp=w2?" + num(d.f2 * 0.75) + "*U:0,LH=h1+gp+h2;" +
            "var pad=" + (d.box ? "26*U" : "0") + ",gap=" + (d.path === "under" || d.path === "right" ? "0" : d.box ? "pad" : (d.path === "side" ? "64*U" : "18*U")) + ";" +
            "var X=s>0?B[0]+gap:B[0]-gap-LW,CY=B[1];";
    }
    // The parts of a call out: [name, color control, width control]
    var CALL_EL = [["Marker", "Marker Color", "Marker Width"], ["Line", "Line Color", "Line Width"], ["Box", "Box Color", null], ["Border", "Border Color", "Border Width"], ["Title", "Title Color", null], ["Text", "Text Color", null]];
    // made before the parts had their own colors: one Accent for marker and border
    var CALL_OLD = { "Marker Color": "Accent", "Border Color": "Accent" };
    function callDefaults(d) {
        var acc = hex(COLORS[0]), wh = [1, 1, 1], light = d.box === "light";
        return {
            Marker: { c: acc, w: 2.5 }, Line: { c: d.accLine ? acc : wh, w: d.lw || 3 },
            Box: { c: d.box === "pill" || d.box === "hud" || d.box === "solid" ? acc : d.box === "card" ? [0.07, 0.08, 0.11] : wh },
            Border: { c: d.box === "glass" ? wh : acc, w: { glass: 1.5, hud: d.lw || 2, card: 6, outline: d.lw || 2 }[d.box] || 0 },
            Title: { c: light ? [0.06, 0.07, 0.1] : wh }, Text: { c: light ? [0.35, 0.38, 0.45] : onAcc(d) ? wh : [0.78, 0.81, 0.87] }
        };
    }
    function onAcc(d) { return d.box === "pill" || d.box === "solid"; }     // text set on the accent color: white
    function textDoc(l) { return l.property("ADBE Text Properties").property("ADBE Text Document"); }
    function setFont(l, f, st) {           // family and style, as EffectCraft lists them
        var p = textDoc(l), v = p.value;
        if (v.font === f && (v.fontStyle || "Regular") === (st || "Regular") && !v.fauxBold) return;
        v.font = f; v.fontStyle = st || "Regular"; try { v.fauxBold = false; } catch (e) {}
        p.setValue(v);
    }
    // ALL CAPS (the text itself keeps its letters) and letter spacing; undefined = leave as it is
    function textStyle(l, caps, trk) {
        var p = textDoc(l), v = p.value, ch = false;
        if (caps !== undefined && !!v.allCaps !== !!caps) { v.allCaps = !!caps; ch = true; }
        if (trk !== undefined && (v.tracking || 0) !== trk) { v.tracking = trk; ch = true; }
        if (ch) p.setValue(v);
    }
    function toHex(c) { var s = "#"; for (var i = 0; i < 3; i++) { var x = Math.round(Math.max(0, Math.min(1, c[i])) * 255).toString(16); s += x.length < 2 ? "0" + x : x; } return s; }
    function control(l, match, name, v) { var e = addFx(l, match, name); if (v !== undefined) e.property(1).setValue(v); return e; }

    // Four corner strokes around a rectangle: c = "[x,y]", hw/hh half sizes, n corner length (all expression text)
    function corners(g, H, c, hw, hh, n) {
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
            g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").expression = H + "var c=" + c + ",a=" + hw + ",b=" + hh + ",n=" + n + ",x=c[0]+(" + k[0] + ")*a,y=c[1]+(" + k[1] + ")*b;createPath([[x-(" + k[0] + ")*n,y],[x,y],[x,y-(" + k[1] + ")*n]],[],[],false)";
        });
    }
    function paint(g, H, what, color, opacity, width) {       // what: "Fill" | "Stroke"; color: control name or [r,g,b]
        var p = g.addProperty("ADBE Vector Graphic - " + what), cp = p.property("ADBE Vector " + what + " Color");
        if (typeof color === "string") cp.expression = MARK + "effect(" + JSON.stringify(color) + ")(1)"; else cp.setValue(color.concat([1]));
        if (typeof opacity === "string") p.property("ADBE Vector " + what + " Opacity").expression = H + opacity; else if (opacity !== undefined) p.property("ADBE Vector " + what + " Opacity").setValue(opacity);
        if (what === "Stroke") { p.property("ADBE Vector Stroke Width").expression = H + (width || "C('Line Width').value*U"); p.property("ADBE Vector Stroke Line Cap").setValue(2); p.property("ADBE Vector Stroke Line Join").setValue(2); }
        return p;
    }
    function ellipse(g, H, size, at) {
        var e = g.addProperty("ADBE Vector Shape - Ellipse");
        e.property("ADBE Vector Ellipse Size").expression = H + "var x=Math.max(0," + size + ");[x,x]";
        e.property("ADBE Vector Ellipse Position").expression = H + (at || "P");
    }

    // The layer the line follows: exact name first, then ignoring case
    function findTarget(c, name) {
        name = (name || "").replace(/^\s+|\s+$/g, "");
        var i, l, loose = null;
        for (i = 1; name && i <= c.numLayers; i++) { l = c.layer(i); if (l.name === name) return l; if (!loose && l.name.toLowerCase() === name.toLowerCase()) loose = l; }
        return loose;
    }
    // Label offset for a direction in degrees; null = towards the emptier side of the frame
    function callOffset(c, P, a, side, vside) {   // side "left"/"right", vside "top"/"bottom": the text on that side of the null; otherwise from a, or from where the null is
        var u = Math.min(c.width, c.height) / 1080, x, y;
        if (a === null || a === undefined) { x = P[0] > c.width * 0.5 + 1 ? -1 : 1; y = P[1] < c.height * 0.3 ? 1 : -1; }
        else { x = Math.round(Math.cos(rad(a))); y = Math.round(Math.sin(rad(a))); }
        if (side === "left" || side === "right") x = side === "left" ? -1 : 1;
        if (vside === "top" || vside === "bottom") y = vside === "top" ? -1 : 1;
        return [x * (y ? 190 : 260) * u, y * (x ? 160 : 230) * u];
    }
    function targetPoint(c, l) {           // where the layer is on screen now
        var S0 = c.selectedLayers, s = c.layers.addShape(), p = tp(s, "pos"), v = null;
        try { p.expression = "var T=thisComp.layer(" + (l.index) + ");var q=T.toComp(T.anchorPoint);[q[0],q[1]]"; v = p.valueAtTime(c.time, false); } catch (e) {}
        s.remove(); S0.forEach(function (x) { x.selected = true; });
        return v && isFinite(v[0] + v[1]) ? [v[0], v[1]] : [c.width / 2, c.height / 2];
    }

    // o: {target (layer|null), t1, t2, a (direction|null), n (size), dur, follow, at (start time)}
    function addCallout(c, pr, o) {
        var d = pr.d, u = Math.min(c.width, c.height) / 1080, i, g, e, n = 1, at = o.at === undefined ? c.time : o.at, sel = c.selectedLayers;
        for (i = 1; i <= c.numLayers; i++) { var mm = /^Call Out (\d+) /.exec(c.layer(i).name); if (mm) n = Math.max(n, Number(mm[1]) + 1); }
        var nm = "Call Out " + n + " \u00B7 ", P = o.target ? targetPoint(c, o.target) : [c.width / 2, c.height / 2];
        for (i = 0; i < sel.length; i++) sel[i].selected = false;

        var s = c.layers.addShape(); s.name = nm + "Line"; tp(s, "pos").setValue([0, 0]); s.property(TR).property("ADBE Anchor Point").setValue([0, 0]);
        s.moveToBeginning();
        control(s, "ADBE Layer Control", "Target");
        control(s, "ADBE Point Control", "Point", P);
        control(s, "ADBE Point Control", "Label Offset", callOffset(c, P, o.a, o.side, o.vside));
        control(s, "ADBE Checkbox Control", "Label Follows", o.follow === false ? 0 : 1);
        control(s, "ADBE Slider Control", "Size", 100 * (o.n || 1));
        control(s, "ADBE Slider Control", "Duration", o.dur || d.t || 1.2);
        control(s, "ADBE Slider Control", "Distance", o.dist || 100);
        control(s, "ADBE Checkbox Control", "Animate Out", o.out === false ? 0 : 1);
        control(s, "ADBE Slider Control", "Opacity", o.op === undefined ? 100 : o.op);
        control(s, "ADBE Slider Control", "Line Length", o.len || 0);
        tp(s, "op").expression = MARK + "effect('Opacity')(1)";
        var df = callDefaults(d);
        CALL_EL.forEach(function (x) {          // a color and a width for every part; the panel's choices win over the style's
            var v = df[x[0]], w = o.el && o.el[x[0]] || {};
            if (x[0] === "Box" || x[0] === "Border") if (!d.box) return;
            control(s, "ADBE Color Control", x[1], (w.c ? hex(w.c) : v.c).concat([1]));
            if (x[2]) control(s, "ADBE Slider Control", x[2], w.w !== undefined ? w.w : v.w);
        });
        control(s, "ADBE Layer Control", "Title Layer"); control(s, "ADBE Layer Control", "Text Layer");

        // text layers
        function label(str, size, color, bold, name) {
            var l = text(c, str || " ", size * u, 0, 0, color, "l", bold); l.name = nm + name; l.parent = s; tp(l, "pos").setValue([0, 0]);
            textStyle(l, name === "Title" ? !!o.caps : undefined, o.trk || 0);
            tp(l, "op").expression = MARK + "parent.effect('Opacity')(1)";
            return l;
        }
        var dark = d.box === "light", T1 = label(d.caps ? (o.t1 || "").toUpperCase() : o.t1, d.f1, dark ? [0.06, 0.07, 0.1] : [1, 1, 1], 1, "Title");
        var T2 = label(o.t2, d.f2, dark ? [0.35, 0.38, 0.45] : onAcc(d) ? [1, 1, 1] : [0.78, 0.81, 0.87], 0, "Text");
        [T1, T2].forEach(function (l, j) { textColor(l, j ? "Text Color" : "Title Color"); var f = o.el && o.el[j ? "Text" : "Title"]; if (f && f.f) setFont(l, f.f, f.st); });
        if (o.show2 === false) T2.enabled = false;            // text switched off: title only
        var H = callHead("thisLayer", d, u), HP = callMini("thisLayer", u), HM = callMini("thisLayer", u, 1), HL = H + callLabel(d, u), TH = callHead("parent", d, u) + callLabel(d, u);
        var under = d.path === "under" || d.path === "right";
        [T1, T2].forEach(function (l, j) {
            var y = under ? (j ? "B[1]+18*U+" + num(d.f2 * 0.72) + "*U" : "B[1]-18*U-(h1-" + num(d.f1 * 0.72) + "*U)") : (j ? "CY-LH/2+h1+gp+" + num(d.f2 * 0.72) + "*U" : "CY-LH/2+" + num(d.f1 * 0.72) + "*U");
            // on the left side the lines of text end at the line, on the right they begin there
            tp(l, "pos").expression = TH + "[" + (d.box ? "X" : "s>0?X:X+LW-" + (j ? "w2" : "w1")) + "," + y + "]";
            tp(l, "scale").expression = MARK + "var x=parent.effect('Size')(1).value;[x,x]";
            callText(l, d, H, j, u);
        });

        // box behind the label
        if (d.box) {
            var bw = "(LW+2*pad)", bh = "(LH+" + (d.box === "pill" ? "36" : "48") + "*U)", bk = "K(0.4,0.8)", bx = "[B[0]+s*" + bw + "*k/2,B[1]]";
            if (d.box === "hud") {
                g = shapeGroup(s, "Frame"); corners(g, HL + "var k=" + bk + ";", bx, bw + "*k/2", bh + "/2", "Math.min(14*U," + bw + "*k/2)"); paint(g, HP, "Stroke", "Border Color", "100*K(0.4,0.5)", "C('Border Width').value*U");
                g = shapeGroup(s, "Back"); e = g;
            } else e = shapeGroup(s, "Box");
            if (d.box === "card") {
                g = shapeGroup(s, "Bar"); i = g.addProperty("ADBE Vector Shape - Rect"); i.property("ADBE Vector Rect Size").expression = HL + "[C('Border Width').value*U," + bh + "*K(0.35,0.6)]"; i.property("ADBE Vector Rect Position").expression = H + "[B[0]+s*C('Border Width').value*U/2,B[1]]"; paint(g, HP, "Fill", "Border Color"); g.parentProperty.moveTo(1);
            }
            i = e.addProperty("ADBE Vector Shape - Rect");
            i.property("ADBE Vector Rect Size").expression = HL + "var k=" + bk + ";[" + bw + "*k," + bh + "]"; i.property("ADBE Vector Rect Position").expression = HL + "var k=" + bk + ";" + bx;
            if (d.box === "pill") i.property("ADBE Vector Rect Roundness").expression = HL + bh + "/2"; else if (d.box === "glass" || d.box === "light") i.property("ADBE Vector Rect Roundness").expression = HP + "18*U"; else if (d.box === "solid" || d.box === "outline") i.property("ADBE Vector Rect Roundness").expression = HP + (d.box === "solid" ? "4*U" : "10*U");
            var vis = "K(0.4,0.5)*";
            if (d.box !== "hud" && d.box !== "card") paint(e, HP, "Stroke", "Border Color", vis + (d.box === "glass" ? "45" : "100"), "C('Border Width').value*U");
            paint(e, HP, "Fill", "Box Color", vis + { pill: 100, hud: 14, card: 88, glass: 16, light: 96, solid: 100, outline: 0 }[d.box]);
            if (d.box === "glass") glass(c, s, nm, HL + "var k=" + bk + ",x0=Math.min(B[0],B[0]+s*" + bw + "*k),x1=Math.max(B[0],B[0]+s*" + bw + "*k),y0=B[1]-" + bh + "/2,y1=B[1]+" + bh + "/2;", HP, u, at);
        }

        // line: from the marker's edge to the label
        g = shapeGroup(s, "Line");
        var mid = d.path === "right" ? "[P[0],B[1]]" : d.path === "straight" || d.path === "curve" ? "null" : d.box ? "[B[0]-s*Math.min(70*U,Math.abs(O[0])*0.5),B[1]]" : "B";
        var end = under ? "[B[0]+s*Math.max(LW,40*U),B[1]]" : d.path === "side" && !d.box ? "[B[0]+s*48*U,B[1]]" : "B", rad0 = { ring: "34*U", bracket: "40*U", cross: "30*U", target: "54*U", diamond: "20*U" }[d.mark] || "0";
        var body = "var M=" + mid + ",E=" + end + ",A=M||E,dx=A[0]-P[0],dy=A[1]-P[1],L=Math.sqrt(dx*dx+dy*dy)||1,G=Math.min(L," + rad0 + "),S0=[P[0]+dx/L*G,P[1]+dy/L*G];";
        e = g.addProperty("ADBE Vector Shape - Group");
        e.property("ADBE Vector Shape").expression = HL + body + (d.path === "curve" ? "var vx=E[0]-S0[0],vy=E[1]-S0[1];createPath([S0,E],[[0,0],[-vx*0.65,0]],[[0,vy*0.75],[0,0]],false)" : "createPath(M?[S0,M,E]:[S0,E],[],[],false)");
        if (!d.dash) {
            e = g.addProperty("ADBE Vector Filter - Trim"); e.property("ADBE Vector Trim End").expression = HP + "100*K(0.08,0.62)";
            paint(g, HP, "Stroke", "Line Color", "p>0.08?100:0");
        } else {       // dashes that keep moving towards the label
            e = g.addProperty("ADBE Vector Filter - Trim"); e.property("ADBE Vector Trim End").expression = HP + "100*K(0.08,0.62)";
            e = paint(g, HP, "Stroke", "Line Color", "p>0.08?100:0").property("ADBE Vector Stroke Dashes");
            e.addProperty("ADBE Vector Stroke Dash 1").expression = HP + "10*U"; e.addProperty("ADBE Vector Stroke Gap 1").expression = HP + "9*U"; e.addProperty("ADBE Vector Stroke Offset").expression = HP + "-24*U*time";
        }
        if (d.tip) { g = shapeGroup(s, "Tip"); ellipse(g, HL + body, "(7+C('Line Width').value)*U*K(0.5,0.7)", "E"); paint(g, HP, "Fill", "Marker Color"); }

        // marker on the target
        if (/^(dot|pulse|ring|cross|target)$/.test(d.mark)) { g = shapeGroup(s, "Dot"); ellipse(g, HM, dotSize(d)); paint(g, HP, "Fill", "Marker Color"); }
        if (d.mark === "ring" || d.mark === "target") { g = shapeGroup(s, "Ring"); ellipse(g, HM, "68*U*K(0,0.35)"); paint(g, HP, "Stroke", "Marker Color", "p>0?100:0", "C('Marker Width').value*U"); }
        if (d.mark === "target") { g = shapeGroup(s, "Ring 2"); ellipse(g, HM, "108*U*K(0.08,0.42)"); paint(g, HP, "Stroke", "Marker Color", "55*K(0.08,0.2)", "C('Marker Width').value*0.6*U"); }
        if (d.mark === "cross") {            // four short ticks that close in on the target and turn a quarter
            g = shapeGroup(s, "Cross");
            [0, 1, 2, 3].forEach(function (k) {
                g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").expression = HM + "var a=(" + (k * 90) + "+90*(1-K(0,0.4)))*Math.PI/180,r0=(14+30*(1-K(0,0.4)))*U,r1=r0+16*U,c=Math.cos(a),n=Math.sin(a);createPath([[P[0]+c*r0,P[1]+n*r0],[P[0]+c*r1,P[1]+n*r1]],[],[],false)";
            });
            paint(g, HP, "Stroke", "Marker Color", "100*K(0,0.15)", "C('Marker Width').value*U");
        }
        if (d.mark === "diamond") {          // a square on its corner that spins in; Marker Width makes it bigger
            g = shapeGroup(s, "Diamond");
            g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").expression = HM + "var r=(5+3.2*C('Marker Width').value)*U*K(0,0.3),a=(180*(1-K(0,0.4)))*Math.PI/180,v=[];for(var k=0;k<4;k++){var b=a+k*Math.PI/2;v.push([P[0]+Math.cos(b)*r,P[1]+Math.sin(b)*r]);}createPath(v,[],[],true)";
            paint(g, HP, "Fill", "Marker Color");
            g = shapeGroup(s, "Diamond Ring");
            g.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").expression = HM + "var r=(24+26*(1-K(0.05,0.45)))*U,a=(-90*(1-K(0.05,0.45)))*Math.PI/180,v=[];for(var k=0;k<4;k++){var b=a+k*Math.PI/2;v.push([P[0]+Math.cos(b)*r,P[1]+Math.sin(b)*r]);}createPath(v,[],[],true)";
            paint(g, HP, "Stroke", "Marker Color", "100*K(0.05,0.2)", "C('Marker Width').value*0.7*U");
        }
        if (d.mark === "pulse") for (i = 0; i < 2; i++) {
            var ph = "var f=((time-I)*0.6+" + (i * 0.5) + ")%1;";
            g = shapeGroup(s, "Pulse " + (i + 1)); ellipse(g, HM + ph, "(15+75*f)*U"); paint(g, HM + ph, "Stroke", "Marker Color", "90*(1-f)*(1-f)*K(0.1,0.4)", "C('Marker Width').value*U");
        }
        if (d.mark === "bracket") {
            g = shapeGroup(s, "Brackets"); corners(g, HM, "P", "(34+26*(1-K(0,0.35)))*U", "(34+26*(1-K(0,0.35)))*U", "16*U"); paint(g, HP, "Stroke", "Marker Color", "100*K(0,0.15)", "C('Marker Width').value*U");
            g = shapeGroup(s, "Dot"); ellipse(g, HM, dotSize(d)); paint(g, HP, "Fill", "Marker Color");
        }

        // marker groups go on top (the first group is drawn last), so the line never covers them
        var G = s.property("ADBE Root Vectors Group"), top = [];
        for (i = 1; i <= G.numProperties; i++) if (/^(Dot|Ring|Pulse|Brackets|Cross|Diamond)/.test(G.property(i).name)) top.push(G.property(i).name);
        for (i = top.length - 1; i >= 0; i--) G.property(top[i]).moveTo(1);
        fxs(s).property("Title Layer").property(1).setValue(T1.index); fxs(s).property("Text Layer").property(1).setValue(T2.index);
        if (o.target) fxs(s).property("Target").property(1).setValue(o.target.index);
        callLayers(s).forEach(function (l) { l.inPoint = at; l.outPoint = c.duration; l.label = 14; l.comment = CALLTAG + pr.name + CALLVER; l.selected = false; });
        if (o.tanim) setCallText(s, o.tanim);
        s.selected = true;
        return s;
    }
    // Text animation of a call out: "" is the style's own reveal, otherwise a Text preset of the panel (its id).
    // The title comes in when the line has arrived and the text a moment later; both go out the same way before the end.
    function callTextAnim(s) { var l = ctlLayer(s, "Title Layer"); if (!l || !isText(l) || l.index === s.index) return ""; var m = getMeta(l).list; return m.length && BYID[m[0].p] ? m[0].p : ""; }
    function setCallText(s, id) {
        var c = s.containingComp, pr = BYID["call:" + callName(s)], np = id ? BYID[id] : null, u = Math.min(c.width, c.height) / 1080, D = ctl(s, "Duration").value, out = callOut(s);
        ["Title Layer", "Text Layer"].forEach(function (n, j) {
            var l = ctlLayer(s, n); if (!l || !isText(l) || l.index === s.index) return;
            removeInst(l, null);
            var rv = l.property("ADBE Text Properties").property("ADBE Text Animators").property("Call Out Reveal");
            if (np) {
                if (rv) rv.remove();
                var meta = getMeta(l), w = (j ? 0.62 : 0.5) * D, o = { dur: Math.max(0.2, 0.5 * D), n: 1, center: false };
                makeInst(l, meta, np, "in", o, w); if (out) makeInst(l, meta, np, "out", o, w); finish(l, meta);
            } else if (!rv && pr) callText(l, pr.d, "", j, u);
        });
    }
    // Letters or words come in one after another once the line has arrived
    function callText(l, d, H, j, u) {
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"), sel, P, a0 = j ? 0.62 : 0.5, a1 = j ? 1 : 0.9;
        an.name = "Call Out Reveal";
        sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");       // a range that passes over the text: one expression per frame, not per letter
        var adv = sel.property("advanced"); adv.property("basedOn").setValue(d.tx === "words" || d.tx === "pop" ? 3 : 1); adv.property("shape").setValue(2);
        sel.property("ADBE Text Percent Offset").expression = MARK + "var R=parent,AO=1;try{AO=R.effect('Animate Out')(1).value;}catch(e){}var I=Math.max(0,R.inPoint),Z=Math.min(R.outPoint,thisComp.duration),D=Math.max(0.01,Math.min(R.effect('Duration')(1).value,AO?(Z-I)/2:Z-I)),p=AO?Math.min((time-I)/D,(Z-time)/D):(time-I)/D,x=Math.max(0,Math.min(1,(p-" + a0 + ")/" + num(a1 - a0) + "));-100+200*(1-Math.pow(1-x,2))";
        P = an.property("ADBE Text Animator Properties");
        P.addProperty("ADBE Text Opacity").setValue(0);
        var fs = (j ? d.f2 : d.f1) * u;
        if (d.tx === "letters" || d.tx === "words") P.addProperty("ADBE Text Position 3D").setValue([0, (j ? -0.5 : 0.6) * fs, 0]);
        if (d.tx === "slide") P.addProperty("ADBE Text Position 3D").expression = MARK + "var o=1;try{o=parent.effect('Label Offset')(1).value[0];}catch(e){}[(o<0?1:-1)*" + num(1.1 * fs) + ",0,0]";   // in from the line's side
        if (d.tx === "blur") { P.addProperty("ADBE Text Blur").setValue([0.45 * fs, 0.45 * fs]); P.addProperty("ADBE Text Scale 3D").setValue([118, 118, 100]); }
        if (d.tx === "pop") P.addProperty("ADBE Text Scale 3D").setValue([0, 0, 100]);
        if (d.tx === "track") { P.addProperty("ADBE Text Tracking Amount").setValue(j ? 25 : 40); P.addProperty("ADBE Text Blur").setValue([0.12 * fs, 0]); }
        if (d.tx === "decode") P.addProperty("ADBE Text Character Offset").expression = MARK + RND + "1+Math.floor(24*R(Math.floor(time*20)))";
    }
    // Text color from the control on the call out (an animator that covers the whole text)
    function textColor(l, name) {
        var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "Call Out Color";
        an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").expression = MARK + "parent.effect(" + JSON.stringify(name) + ")(1)";
    }
    // Frosted glass: an adjustment layer that blurs what is behind the card
    function glass(c, s, nm, HB, H, u, at) {
        var a = newSolid(c, [1, 1, 1], nm + "Glass", c.width, c.height, at, c.duration); a.adjustmentLayer = true; a.moveAfter(s); a.parent = s;
        var e = addFx(a, "ADBE Gaussian Blur 2", "Frost"); e.property("Blurriness").setValue(36 * u); e.property("Repeat Edge Pixels").setValue(1);
        var m = a.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.name = "Card";
        m.property("ADBE Mask Shape").expression = HB.replace("var R=thisLayer", "var R=parent") + "var r=Math.min(18*U,(x1-x0)/2,(y1-y0)/2),t=r*0.5523;" +
            "createPath([[x0+r,y0],[x1-r,y0],[x1,y0+r],[x1,y1-r],[x1-r,y1],[x0+r,y1],[x0,y1-r],[x0,y0+r]],[[-t,0],[0,0],[0,-t],[0,0],[t,0],[0,0],[0,t],[0,0]],[[0,0],[t,0],[0,0],[0,t],[0,0],[-t,0],[0,0],[0,-t]],true)";
        tp(a, "op").expression = H.replace("var R=thisLayer", "var R=parent") + "var op=100;try{op=C('Opacity').value;}catch(e){}p>0.4?op:0";
    }

    // --- working with a call out that is already there ---
    function calloutOf(l) {                // the shape layer with the controls, from any of its layers
        if (!l || !ctag(l.comment)) return null;
        if (l.parent && ctag(l.parent.comment)) l = l.parent;
        return fxs(l) && fxs(l).property("Label Offset") ? l : null;
    }
    function callLayers(s) {
        var c = s.containingComp, out = [s];
        for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).index !== s.index && c.layer(i).parent && c.layer(i).parent.index === s.index && /^Call Out \d+ /.test(c.layer(i).name)) out.push(c.layer(i));
        return out;
    }
    function ctl(s, n) { return fxs(s).property(n).property(1); }
    function has(s, n) { return !!fxs(s).property(n); }
    function callName(s) { var t = ctag(s.comment); return s.comment.substr(s.comment.indexOf(t) + t.length).split("\u27E6")[0]; }
    function callOut(s) { return has(s, "Animate Out") ? !!ctl(s, "Animate Out").value : true; }
    function ctlLayer(s, n) { var i = ctl(s, n).value; return i > 0 && i <= s.containingComp.numLayers ? s.containingComp.layer(i) : null; }
    function readCallout(s) {
        var t = ctlLayer(s, "Target");
        function str(n) { var l = ctlLayer(s, n); return l && isText(l) ? l.property("ADBE Text Properties").property("ADBE Text Document").value.text.replace(/^ $/, "") : ""; }
        var l1 = ctlLayer(s, "Title Layer"), v1 = l1 && isText(l1) && l1.index !== s.index ? textDoc(l1).value : null;
        return { target: t ? t.name : "", t1: str("Title Layer"), t2: str("Text Layer"), tanim: callTextAnim(s), show2: (function () { var l = ctlLayer(s, "Text Layer"); return !l || l.index === s.index || l.enabled; })(), n: ctl(s, "Size").value / 100, dur: ctl(s, "Duration").value, follow: !!ctl(s, "Label Follows").value, el: readParts(s), name: callName(s),
            caps: !!(v1 && v1.allCaps), trk: v1 ? v1.tracking || 0 : 0, out: callOut(s), dist: has(s, "Distance") ? ctl(s, "Distance").value : 100, op: has(s, "Opacity") ? ctl(s, "Opacity").value : 100, len: has(s, "Line Length") ? ctl(s, "Line Length").value : 0, side: (function (v) { return Math.abs(v) < 1 ? null : v < 0 ? "left" : "right"; })(ctl(s, "Label Offset").value[0]), vside: (function (v) { return Math.abs(v) < 1 ? null : v > 0 ? "bottom" : "top"; })(ctl(s, "Label Offset").value[1]) };   // straight across or straight up: that row reads Auto
    }
    function part(s, n) { var p = fxs(s).property(n) || (CALL_OLD[n] && fxs(s).property(CALL_OLD[n])); return p ? p.property(1) : null; }
    function readParts(s) {          // {Marker: {c: "#rrggbb", w}, ...}: only the parts this call out has
        var out = {}, nm = callName(s), pr = BYID["call:" + nm], box = !pr || !!pr.d.box;
        CALL_EL.forEach(function (x) { if (!box && (x[0] === "Box" || x[0] === "Border")) return; var c = part(s, x[1]), w = x[2] && part(s, x[2]); if (!c && !w) return; out[x[0]] = {}; if (c) out[x[0]].c = toHex(c.value); if (w) out[x[0]].w = w.value; });
        ["Title", "Text"].forEach(function (k) { var l = ctlLayer(s, k + " Layer"); if (!l || !isText(l)) return; var v = textDoc(l).value; out[k] = out[k] || {}; out[k].f = v.font || "Inter"; out[k].st = v.fauxBold && (!v.fontStyle || v.fontStyle === "Regular") ? "Bold" : v.fontStyle || "Regular"; });
        return out;
    }
    function updateCallout(s, o) {         // only the fields present in o
        function str(n, v) {
            var l = ctlLayer(s, n); if (!l || !isText(l)) return;
            var p = l.property("ADBE Text Properties").property("ADBE Text Document"), t = p.value; v = v || " ";
            if (t.text !== v) { t.text = v; p.setValue(t); }
        }
        var pr = BYID["call:" + callName(s)];
        // made before Distance, Animate Out and Opacity existed: built again in its own style (everything else stays)
        if ((o.out !== undefined || o.dist !== undefined || o.op !== undefined || o.len !== undefined) && !has(s, "Line Length") && pr) s = restyleCallout(s, pr, {});
        if (o.t1 !== undefined) str("Title Layer", pr && pr.d.caps ? o.t1.toUpperCase() : o.t1);
        if (o.t2 !== undefined) str("Text Layer", o.t2);
        if (o.n !== undefined) ctl(s, "Size").setValue(o.n * 100);
        if (o.dur !== undefined) ctl(s, "Duration").setValue(o.dur);
        if (o.out !== undefined && has(s, "Animate Out")) ctl(s, "Animate Out").setValue(o.out ? 1 : 0);
        if (o.dist !== undefined && has(s, "Distance")) ctl(s, "Distance").setValue(o.dist);
        if (o.op !== undefined && has(s, "Opacity")) ctl(s, "Opacity").setValue(o.op);
        if (o.len !== undefined && has(s, "Line Length")) ctl(s, "Line Length").setValue(o.len);
        if (o.caps !== undefined || o.trk !== undefined) ["Title Layer", "Text Layer"].forEach(function (n) { var l = ctlLayer(s, n); if (l && isText(l) && l.index !== s.index) textStyle(l, n === "Title Layer" ? o.caps : undefined, o.trk); });
        if (o.tanim !== undefined) setCallText(s, o.tanim); else if ((o.dur !== undefined || o.out !== undefined) && callTextAnim(s)) setCallText(s, callTextAnim(s));   // a preset follows the new duration
        if (o.follow !== undefined) ctl(s, "Label Follows").setValue(o.follow ? 1 : 0);
        if (o.show2 !== undefined) { var l2 = ctlLayer(s, "Text Layer"); if (l2 && l2.index !== s.index && l2.enabled !== !!o.show2) l2.enabled = !!o.show2; }
        if (o.c && fxs(s).property("Accent")) ctl(s, "Accent").setValue(hex(o.c).concat([1]));
        if (o.el) CALL_EL.forEach(function (x) {
            var v = o.el[x[0]], p; if (!v) return;
            if (v.c && (p = part(s, x[1]))) p.setValue(hex(v.c).concat([1]));
            if (v.w !== undefined && x[2] && (p = part(s, x[2]))) p.setValue(v.w);
            if (v.f && (x[0] === "Title" || x[0] === "Text")) { var l = ctlLayer(s, x[0] + " Layer"); if (l && isText(l)) setFont(l, v.f, v.st); }
        });
        if (o.target !== undefined) { if (o.target) ctl(s, "Point").setValue(targetPoint(s.containingComp, o.target)); ctl(s, "Target").setValue(o.target ? o.target.index : 0); }
        if (o.a !== undefined) { var t = ctlLayer(s, "Target"); ctl(s, "Label Offset").setValue(callOffset(s.containingComp, t ? targetPoint(s.containingComp, t) : ctl(s, "Point").value, o.a, o.side, o.vside)); }
        else if (/^(left|right)$/.test(o.side) || /^(top|bottom)$/.test(o.vside)) {      // only the side: mirrored, distance and hand tuning stay
            var lo = ctl(s, "Label Offset"), v = lo.value, u = Math.min(s.containingComp.width, s.containingComp.height) / 1080, nv = [v[0], v[1]];
            if (/^(left|right)$/.test(o.side)) nv[0] = (o.side === "left" ? -1 : 1) * (Math.abs(v[0]) || 190 * u);
            if (/^(top|bottom)$/.test(o.vside)) nv[1] = (o.vside === "top" ? -1 : 1) * (Math.abs(v[1]) || 160 * u);
            if (lo.numKeys === 0 && (nv[0] !== v[0] || nv[1] !== v[1])) lo.setValue(nv);
        }
        return s;
    }
    // Same call out in another style: target, place, length and colors stay
    function restyleCallout(s, pr, o) {
        var c = s.containingComp, old = callLayers(s), a = s.inPoint, z = s.outPoint, nm = /^Call Out \d+ /.exec(s.name), keep = {}, i;
        ["Point", "Label Offset"].forEach(function (k) { keep[k] = ctl(s, k).value; });
        var had = readParts(s), el = o.el || {};       // colors and widths carry over; ones set in the panel win
        for (i in had) { el[i] = el[i] || {}; if (!el[i].c) el[i].c = had[i].c; if (el[i].w === undefined && had[i].w !== undefined) el[i].w = had[i].w; if (!el[i].f && had[i].f) { el[i].f = had[i].f; el[i].st = had[i].st; } }
        o.target = ctlLayer(s, "Target"); o.at = a; o.el = el;
        var r0 = readCallout(s);
        ["t1", "t2", "n", "dur", "follow", "show2", "tanim", "caps", "trk", "out", "dist", "op", "len"].forEach(function (k) { if (o[k] === undefined) o[k] = r0[k]; });
        var n = addCallout(c, pr, o), L = callLayers(n);
        for (i in keep) ctl(n, i).setValue(keep[i]);
        L.forEach(function (l) { l.outPoint = z; });
        removeCallout(s, old);
        if (nm) L.forEach(function (l) { l.name = l.name.replace(/^Call Out \d+ /, nm[0]); });
        n.selected = true;
        return n;
    }
    // Call outs made by earlier versions: the marker goes on top of the line, Marker Width works, and the title and
    // the text get a color control (starting at the color they have now). Everything else stays as you left it.
    function upgradeCallout(s) {
        if (s.comment.indexOf(CALLVER) >= 0) return false;
        var c = s.containingComp, pr = BYID["call:" + callName(s)], G = s.property("ADBE Root Vectors Group"), i, k, top = [];
        if (!pr) return false;
        var d = pr.d, u = Math.min(c.width, c.height) / 1080, H = callHead("thisLayer", d, u);
        if (!fxs(s).property("Marker Width")) {
            var e = control(s, "ADBE Slider Control", "Marker Width", 2.5), at = (fxs(s).property("Marker Color") || fxs(s).property("Accent"));
            if (at) e.moveTo(at.propertyIndex + 1);
        }
        for (i = 1; i <= G.numProperties; i++) {
            var g = G.property(i), n = g.name; if (!/^(Dot|Ring|Pulse|Brackets)/.test(n)) continue;
            top.push(n);
            var V = g.property("ADBE Vectors Group");
            for (k = 1; k <= V.numProperties; k++) {
                var q = V.property(k);
                if (n === "Dot" && q.matchName === "ADBE Vector Shape - Ellipse") q.property("ADBE Vector Ellipse Size").expression = H + "var x=Math.max(0," + dotSize(d) + ");[x,x]";
                if (q.matchName === "ADBE Vector Graphic - Stroke") { var w = q.property("ADBE Vector Stroke Width"), ph = n.indexOf("Pulse") === 0 ? "var f=((time-I)*0.6+" + (n === "Pulse 2" ? 0.5 : 0) + ")%1;" : ""; w.expression = H + ph + "C('Marker Width').value*U"; }
            }
        }
        for (i = top.length - 1; i >= 0; i--) G.property(top[i]).moveTo(1);
        ["Title", "Text"].forEach(function (k) {
            var nm = k + " Color", l = ctlLayer(s, k + " Layer"); if (!l || !isText(l) || l.index === s.index) return;
            if (!fxs(s).property(nm)) { var fc = textDoc(l).value.fillColor || [1, 1, 1]; control(s, "ADBE Color Control", nm, [fc[0], fc[1], fc[2], 1]); }
            if (!l.property("ADBE Text Properties").property("ADBE Text Animators").property("Call Out Color")) textColor(l, nm);
        });
        callLayers(s).forEach(function (l) { (function walk(p) { for (var j = 1; j <= p.numProperties; j++) { var q = p.property(j); if (q.numProperties) walk(q); else { try { if (q.expression && q.expression.indexOf("function S(n){try{var r=C(n).sourceRectAtTime((I+Z)/2,false);") >= 0) q.expression = q.expression.split("function S(n){try{var r=C(n).sourceRectAtTime((I+Z)/2,false);").join("function S(n){try{var L=C(n);if(!L.enabled)return [0,0];var r=L.sourceRectAtTime((I+Z)/2,false);"); } catch (e) {} } } })(l); });
        callLayers(s).forEach(function (l) { var cm = l.comment.replace(/\u27E6v\d+\u27E7/g, ""); if (ctag(cm) || l.index === s.index) { var ti = tagAt(cm); l.comment = ti >= 0 ? cm.substr(0, ti) + CALLVER + cm.substr(ti) : cm + CALLVER; } });
        return true;
    }
    function upgradeAll(c) {               // every call out in the comp; returns how many changed
        var n = 0, seen = {};
        for (var i = 1; i <= c.numLayers; i++) { var s = calloutOf(c.layer(i)); if (s && !seen[s.index]) { seen[s.index] = 1; try { if (upgradeCallout(s)) n++; } catch (e) {} } }
        return n;
    }
    function removeCallout(s, L) { L = L || callLayers(s); for (var i = L.length - 1; i > 0; i--) L[i].remove(); s.remove(); }
