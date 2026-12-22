    // =====================================================================================
    //  1. PRESET LIBRARY - data only. The same data drives the expressions and the panel previews.
    // =====================================================================================

    // Curves. "p" goes 0..1. The same text goes into the expression and the preview.
    var EASE = {
        linear:  "p",
        smooth:  "1-Math.pow(1-p,3)",
        expo:    "p>=1?1:1-Math.pow(2,-10*p)",
        inout:   "p<0.5?4*p*p*p:1-Math.pow(2-2*p,3)/2",
        back:    "1+2.70158*Math.pow(p-1,3)+1.70158*Math.pow(p-1,2)",
        elastic: "p<=0?0:p>=1?1:Math.pow(2,-10*p)*Math.sin((p*10-0.75)*2.0943951)+1",
        bounce:  "p<0.363636?7.5625*p*p:p<0.727273?7.5625*(p-0.545455)*(p-0.545455)+0.75:p<0.909091?7.5625*(p-0.818182)*(p-0.818182)+0.9375:7.5625*(p-0.954545)*(p-0.954545)+0.984375",
        step:    "p>0?1:0"
    };
    var EASE_NAMES = ["smooth", "expo", "inout", "back", "elastic", "bounce", "linear"];
    var EASE_LABELS = ["Smooth", "Expo", "Ease In-Out", "Back (overshoot)", "Elastic", "Bounce", "Linear"];

    // --- MOTION (IN / OUT) ---------------------------------------------------------------
    // dir: travel direction in degrees (0 right, 90 down, 180 left, 270 up)
    // d: distance (fraction of comp height) or "off" = from outside the frame;  s: starting scale
    // r/rx/ry: rotation;  f: fade;  b: blur;  db: blur along the direction;  m: mask
    // fx: [effect, {parameter: number or expression using k (1 = hidden, 0 = at rest)}]
    var R = 0, D = 90, L = 180, U = 270;
    var MOTION = [
        ["Fade", "Fade", { f: 1, e: "smooth", t: 0.5 }],
        ["Fade Rise", "Fade", { f: 1, dir: U, d: 0.07, t: 0.7 }],
        ["Fade Drop", "Fade", { f: 1, dir: D, d: 0.07, t: 0.7 }],
        ["Fade Zoom In", "Fade", { f: 1, s: [0.85, 0.85], t: 0.7 }],
        ["Fade Zoom Out", "Fade", { f: 1, s: [1.2, 1.2], t: 0.7 }],
        ["Blur Fade", "Fade", { f: 1, b: 40, t: 0.7 }],
        ["Soft Focus", "Fade", { f: 1, b: 70, s: [1.1, 1.1], e: "expo", t: 1.1 }],
        ["Flicker On", "Fade", { flick: 1, e: "linear", t: 0.6 }],

        ["Slide Up", "Slide", { f: 1, dir: U, d: 0.25, t: 0.7 }],
        ["Slide Down", "Slide", { f: 1, dir: D, d: 0.25, t: 0.7 }],
        ["Slide Left", "Slide", { f: 1, dir: L, d: 0.3, t: 0.7 }],
        ["Slide Right", "Slide", { f: 1, dir: R, d: 0.3, t: 0.7 }],
        ["Fly Up", "Slide", { dir: U, d: "off", e: "expo", t: 0.9 }],
        ["Fly Down", "Slide", { dir: D, d: "off", e: "expo", t: 0.9 }],
        ["Fly Left", "Slide", { dir: L, d: "off", e: "expo", t: 0.9 }],
        ["Fly Right", "Slide", { dir: R, d: "off", e: "expo", t: 0.9 }],
        ["Whip Pan", "Slide", { dir: R, d: "off", db: 160, e: "expo", t: 0.7 }],
        ["Slide Overshoot", "Slide", { f: 1, dir: U, d: 0.3, e: "back", t: 0.7 }],
        ["Slide Elastic", "Slide", { f: 1, dir: R, d: 0.35, e: "elastic", t: 1.2 }],
        ["Drop Bounce", "Slide", { dir: D, d: "off", e: "bounce", t: 1.1 }],
        ["Skid Stop", "Slide", { dir: R, d: "off", r: -14, e: "back", t: 0.9 }],

        ["Pop", "Scale", { s: [0, 0], e: "back", t: 0.5 }],
        ["Pop Elastic", "Scale", { s: [0, 0], e: "elastic", t: 1.1 }],
        ["Pop Bounce", "Scale", { s: [0, 0], e: "bounce", t: 0.9 }],
        ["Grow", "Scale", { s: [0, 0], e: "expo", t: 0.8 }],
        ["Zoom Slam", "Scale", { f: 1, s: [3, 3], b: 18, e: "expo", t: 0.6 }],
        ["Zoom Crash", "Scale", { f: 1, s: [6, 6], b: 40, e: "smooth", t: 0.5 }],
        ["Stretch X", "Scale", { s: [0, 1], e: "back", t: 0.6 }],
        ["Stretch Y", "Scale", { s: [1, 0], e: "back", t: 0.6 }],
        ["Squash Pop", "Scale", { f: 1, s: [1.7, 0.15], e: "elastic", t: 1.1 }],
        ["TV On", "Scale", { s: [1.5, 0.01], f: 1, b: 12, e: "expo", t: 0.6 }],
        ["Rise & Grow", "Scale", { f: 1, s: [0.4, 0.4], dir: U, d: 0.2, e: "back", t: 0.8 }],

        ["Spin In", "Rotate", { f: 1, s: [0, 0], r: -180, e: "expo", t: 0.9 }],
        ["Spin Pop", "Rotate", { s: [0, 0], r: -90, e: "back", t: 0.7 }],
        ["Swing", "Rotate", { f: 1, r: -35, e: "elastic", t: 1.3 }],
        ["Tilt Rise", "Rotate", { f: 1, r: 12, dir: U, d: 0.2, e: "expo", t: 0.8 }],
        ["Roll In", "Rotate", { dir: R, d: "off", r: -360, e: "smooth", t: 1.0 }],
        ["Twist Zoom", "Rotate", { f: 1, s: [2.6, 2.6], r: 45, b: 20, e: "expo", t: 0.8 }],
        ["Hinge Drop", "Rotate", { f: 1, r: 60, dir: D, d: 0.3, e: "bounce", t: 1.1 }],

        ["Flip Y", "3D", { f: 1, ry: 90, e: "smooth", t: 0.7 }],
        ["Flip X", "3D", { f: 1, rx: 90, e: "smooth", t: 0.7 }],
        ["Flip Elastic", "3D", { f: 1, ry: 100, e: "elastic", t: 1.3 }],
        ["Double Flip", "3D", { f: 1, ry: 360, s: [0.4, 0.4], e: "expo", t: 1.1 }],
        ["Fold Up", "3D", { f: 1, rx: -85, dir: U, d: 0.12, e: "back", t: 0.8 }],
        ["Door Swing", "3D", { f: 1, ry: 75, dir: R, d: 0.25, e: "expo", t: 0.9 }],
        ["Tumble", "3D", { f: 1, rx: 140, ry: 50, s: [0.3, 0.3], e: "expo", t: 1.0 }],

        ["Wipe", "Reveal", { m: "wipe", dir: R, e: "expo", t: 0.8 }],
        ["Wipe Up", "Reveal", { m: "wipe", dir: U, e: "expo", t: 0.8 }],
        ["Open Horizontal", "Reveal", { m: "openx", e: "expo", t: 0.8 }],
        ["Open Vertical", "Reveal", { m: "openy", e: "expo", t: 0.8 }],
        ["Box Open", "Reveal", { m: "box", e: "expo", t: 0.8 }],
        ["Iris", "Reveal", { m: "iris", e: "smooth", t: 0.8 }],
        ["Rise from Mask", "Reveal", { m: "rise", dir: U, e: "expo", t: 0.9 }],
        ["Slide from Mask", "Reveal", { m: "rise", dir: R, e: "expo", t: 0.9 }],
        ["Wipe & Push", "Reveal", { m: "wipe", dir: R, d: 0.12, e: "expo", t: 0.9 }],

        ["Glitch In", "Stylized", { glitch: 1, e: "linear", t: 0.5 }],
        ["Pixelate", "Stylized", { f: 1, e: "smooth", t: 0.7, fx: [["ADBE Mosaic", { "Horizontal Blocks": "8+(Math.min(4000,thisComp.width)-8)*Math.pow(1-k,4)", "Vertical Blocks": "5+(Math.min(4000,thisComp.height)-5)*Math.pow(1-k,4)" }]], fxfade: 1 }],
        ["Dissolve", "Stylized", { e: "linear", t: 0.8, fx: [["ADBE Block Dissolve", { "Transition Completion": "100*k", "Block Width": 6, "Block Height": 6 }]] }],
        ["Liquid In", "Stylized", { f: 1, s: [0.8, 0.8], e: "smooth", t: 1.0, fx: [["ADBE Turbulent Displace", { "Amount": "160*k", "Size": 60, "Evolution": "200*k" }]] }],
        ["Wave In", "Stylized", { f: 1, e: "smooth", t: 1.0, fx: [["ADBE Wave Warp", { "Wave Height": "70*k", "Wave Width": 160, "Wave Speed": 1.5 }]] }],
        ["Glow In", "Stylized", { f: 1, s: [0.94, 0.94], e: "smooth", t: 0.9, fx: [["ADBE Glo2", { "Glow Threshold": 20, "Glow Radius": "10+90*k", "Glow Intensity": "1.1*k" }]] }]
    ];

    // --- LOOP ----------------------------------------------------------------------------
    // The code sets: x,y (px at 1080p), sx,sy (multiplier), r,rx,ry (degrees), o (multiplier).
    // t = seconds * speed,  A = intensity (1 = 100%),  R(n) = random number 0..1
    var LOOP = [
        ["Float", "Position", "y=-22*A*Math.sin(t*2.4)"],
        ["Sway", "Position", "x=30*A*Math.sin(t*2.2)"],
        ["Orbit", "Position", "x=28*A*Math.cos(t*3);y=28*A*Math.sin(t*3)"],
        ["Figure Eight", "Position", "x=40*A*Math.sin(t*2);y=20*A*Math.sin(t*4)"],
        ["Bouncing", "Position", "var j=(t*1.4)%1;y=-110*A*4*j*(1-j);var q=Math.max(0,1-Math.min(j,1-j)*12);sx=1+0.12*A*q;sy=1-0.14*A*q"],
        ["Drift", "Position", "x=30*A*(t-T0);"],
        ["Hover Tilt", "Position", "y=-16*A*Math.sin(t*2);r=3*A*Math.sin(t*2+1)"],
        ["Pulse", "Scale", "sx=sy=1+0.08*A*Math.sin(t*5)"],
        ["Breathe", "Scale", "sx=sy=1+0.04*A*(1-Math.cos(t*1.8))"],
        ["Heartbeat", "Scale", "var j=t%1;var q=Math.exp(-Math.pow((j-0.12)*14,2))+0.7*Math.exp(-Math.pow((j-0.34)*14,2));sx=sy=1+0.14*A*q"],
        ["Rubber", "Scale", "var q=0.09*A*Math.sin(t*6);sx=1+q;sy=1-q"],
        ["Slow Zoom", "Scale", "sx=sy=1+0.05*A*(t-T0)"],
        ["Swing", "Rotation", "r=12*A*Math.sin(t*3)"],
        ["Wobble", "Rotation", "r=5*A*Math.sin(t*9)*Math.cos(t*2.3)"],
        ["Spin", "Rotation", "r=90*A*t"],
        ["Spin Steps", "Rotation", "var j=t%1;var q=Math.min(1,j*2.2);r=90*(Math.floor(t)+1-Math.pow(1-q,4))"],
        ["Turn 3D", "Rotation", "ry=28*A*Math.sin(t*2)"],
        ["Shake", "Shake", "var n=Math.floor(t*24);x=14*A*(R(n)-0.5)*2;y=14*A*(R(n+91)-0.5)*2"],
        ["Earthquake", "Shake", "var n=Math.floor(t*24);x=36*A*(R(n)-0.5)*2;y=28*A*(R(n+91)-0.5)*2;r=3*A*(R(n+37)-0.5)*2"],
        ["Handheld", "Shake", "x=9*A*(Math.sin(t*1.7)+0.6*Math.sin(t*3.1+1)+0.3*Math.sin(t*5.3));y=8*A*(Math.sin(t*1.3+2)+0.6*Math.sin(t*2.9)+0.3*Math.sin(t*6.1));r=0.5*A*Math.sin(t*1.9)"],
        ["Stop Motion", "Shake", "var n=Math.floor(t*8);x=5*A*(R(n)-0.5)*2;y=5*A*(R(n+9)-0.5)*2;r=2.4*A*(R(n+5)-0.5)*2"],
        ["Blink", "Opacity", "o=(t*2)%1<0.5?1:1-A"],
        ["Fade Pulse", "Opacity", "o=1-0.35*A*(1-Math.cos(t*3))"],
        ["Lamp Flicker", "Opacity", "var n=Math.floor(t*18);o=R(n)>0.72?1-0.8*A*R(n+3):1"]
    ];

    // Not shown in the panel: the "Glitch Title" title uses it.
    var FX = [["RGB Glitch", "Glitch", { glitchfx: 1 }]];

    // --- TEXT ------------------------------------------------------------------------------
    // Three groups. "layer" moves the whole text layer (same fields as MOTION), "word" and "letter"
    // move the parts one after another:
    // by: 1 letter, 3 word;  od: fwd | rev | center | edges | random
    // x,y: offset in font sizes;  s, r, b, sk, tr, co (character change), col (accent color)
    // sp: how much the parts are spread out (0 = all together, 0.95 = one at a time)
    // ta: 1 = a "layer" preset made with a text animator
    var TEXT = { layer: [
        ["Soft Fade", "Fade", { f: 1, e: "smooth", t: 0.6 }],
        ["Fade Up", "Fade", { f: 1, dir: U, d: 0.06, t: 0.7 }],
        ["Fade Down", "Fade", { f: 1, dir: D, d: 0.06, t: 0.7 }],
        ["Blur In", "Fade", { f: 1, b: 45, t: 0.8 }],
        ["Focus Pull", "Fade", { f: 1, b: 70, s: [1.12, 1.12], e: "expo", t: 1.1 }],
        ["Flicker", "Fade", { flick: 1, e: "linear", t: 0.6 }],

        ["Push Up", "Slide", { f: 1, dir: U, d: 0.22, e: "expo", t: 0.8 }],
        ["Push Left", "Slide", { f: 1, dir: L, d: 0.3, e: "expo", t: 0.8 }],
        ["Push Right", "Slide", { f: 1, dir: R, d: 0.3, e: "expo", t: 0.8 }],
        ["From Edge", "Slide", { dir: R, d: "off", e: "expo", t: 0.9 }],
        ["Whip In", "Slide", { dir: R, d: "off", db: 150, e: "expo", t: 0.7 }],
        ["Overshoot Up", "Slide", { f: 1, dir: U, d: 0.25, e: "back", t: 0.7 }],
        ["Bounce In", "Slide", { dir: D, d: "off", e: "bounce", t: 1.1 }],

        ["Pop", "Scale", { s: [0, 0], e: "back", t: 0.5 }],
        ["Elastic Pop", "Scale", { s: [0, 0], e: "elastic", t: 1.1 }],
        ["Slam", "Scale", { f: 1, s: [3, 3], b: 16, e: "expo", t: 0.6 }],
        ["Slow Push", "Scale", { f: 1, s: [0.9, 0.9], e: "smooth", t: 1.4 }],
        ["Squash", "Scale", { f: 1, s: [1.6, 0.2], e: "elastic", t: 1.1 }],
        ["Tracking In", "Scale", { ta: 1, by: 1, sp: 0, tr: 45, e: "expo", t: 1.4 }],
        ["Tracking Out", "Scale", { ta: 1, by: 1, sp: 0, tr: -8, b: 14, e: "expo", t: 1.2 }],

        ["Swing In", "Rotate", { f: 1, r: -25, e: "elastic", t: 1.3 }],
        ["Tilt Up", "Rotate", { f: 1, r: 8, dir: U, d: 0.18, e: "expo", t: 0.8 }],
        ["Flip Up", "Rotate", { f: 1, rx: 90, e: "expo", t: 0.8 }],
        ["Turn In", "Rotate", { f: 1, ry: 90, e: "expo", t: 0.8 }],

        ["Wipe Reveal", "Reveal", { m: "wipe", dir: R, e: "expo", t: 0.8 }],
        ["Center Open", "Reveal", { m: "openx", e: "expo", t: 0.8 }],
        ["Line Rise", "Reveal", { m: "rise", dir: U, e: "expo", t: 0.9 }],
        ["Line Drop", "Reveal", { m: "rise", dir: D, e: "expo", t: 0.9 }],
        ["Line Slide", "Reveal", { m: "rise", dir: R, e: "expo", t: 0.9 }],
        ["Glitch", "Reveal", { glitch: 1, e: "linear", t: 0.5 }]
    ], word: [
        ["Fade Words", "Fade", { by: 3, sp: 0.6, e: "smooth", t: 1.0 }],
        ["Random Words", "Fade", { by: 3, sp: 0.65, od: "random", e: "smooth", t: 1.1 }],
        ["Center Words", "Fade", { by: 3, sp: 0.55, od: "center", s: [70, 70], e: "smooth", t: 1.0 }],
        ["Blur Words", "Fade", { by: 3, sp: 0.55, b: 40, y: 0.3, e: "smooth", t: 1.2 }],
        ["Focus Words", "Fade", { by: 3, sp: 0.6, b: 45, s: [130, 130], od: "random", e: "smooth", t: 1.3 }],

        ["Rise Words", "Slide", { by: 3, sp: 0.55, y: 0.8, e: "expo", t: 1.0 }],
        ["Drop Words", "Slide", { by: 3, sp: 0.55, y: -0.9, e: "back", t: 1.0 }],
        ["Bounce Words", "Slide", { by: 3, sp: 0.5, y: -1.8, e: "bounce", t: 1.4 }],
        ["Slide Words", "Slide", { by: 3, sp: 0.5, x: -1.6, e: "expo", t: 1.0 }],
        ["Skew Words", "Slide", { by: 3, sp: 0.5, x: -1.8, sk: 35, e: "expo", t: 1.0 }],
        ["Mask Rise Words", "Slide", { by: 3, sp: 0.5, y: 1.35, mask: 1, nf: 1, e: "expo", t: 1.0 }],
        ["Mask Drop Words", "Slide", { by: 3, sp: 0.5, y: -1.35, mask: 1, nf: 1, e: "expo", t: 1.0 }],

        ["Pop Words", "Scale", { by: 3, sp: 0.55, s: [0, 0], e: "back", t: 0.9 }],
        ["Elastic Words", "Scale", { by: 3, sp: 0.4, s: [0, 0], e: "elastic", t: 1.6 }],
        ["Word Slam", "Scale", { by: 3, sp: 0.6, s: [320, 320], b: 16, e: "expo", t: 1.1 }],
        ["Stretch Words", "Scale", { by: 3, sp: 0.55, s: [100, 0], e: "back", t: 1.0 }],
        ["Squeeze Words", "Scale", { by: 3, sp: 0.55, s: [0, 100], e: "expo", t: 1.0 }],

        ["Tilt Words", "Rotate", { by: 3, sp: 0.5, r: -14, y: 0.7, e: "back", t: 1.0 }],
        ["Swing Words", "Rotate", { by: 3, sp: 0.4, r: -35, e: "elastic", t: 1.7 }],
        ["Spin Words", "Rotate", { by: 3, sp: 0.5, r: -180, s: [0, 0], e: "back", t: 1.1 }],
        ["Scatter Words", "Rotate", { by: 3, sp: 0.35, od: "random", x: 4, y: 3, r: 90, rnd: 1, e: "expo", t: 1.3 }],

        ["Word by Word", "Type", { by: 3, sp: 1, e: "step", t: 1.2 }],
        ["Color Words", "Type", { by: 3, sp: 0.6, col: 1, y: 0.35, e: "smooth", t: 1.1 }],

        ["Pulse Words", "Loop", { by: 3, loop: "Math.pow(Math.max(0,Math.sin(t*3-i*0.9)),4)", s: [116, 116], t: 1 }],
        ["Wave Words", "Loop", { by: 3, loop: "Math.sin(t*3.2-i*0.9)", y: -0.14, t: 1 }],
        ["Highlight Words", "Loop", { by: 3, loop: "Math.pow(Math.max(0,Math.sin(t*2.6-i*0.9)),2)", col: 1, t: 1 }]
    ], letter: [
        ["Fade Letters", "Fade", { by: 1, sp: 0.7, e: "smooth", t: 1.0 }],
        ["Random Fade", "Fade", { by: 1, sp: 0.7, od: "random", e: "smooth", t: 1.0 }],
        ["Center Out", "Fade", { by: 1, sp: 0.6, od: "center", s: [60, 60], e: "smooth", t: 1.0 }],
        ["Blur Letters", "Fade", { by: 1, sp: 0.6, b: 30, e: "smooth", t: 1.2 }],
        ["Blur Random", "Fade", { by: 1, sp: 0.6, b: 35, od: "random", s: [140, 140], e: "smooth", t: 1.2 }],

        ["Rise Letters", "Slide", { by: 1, sp: 0.65, y: 0.8, e: "expo", t: 1.0 }],
        ["Drop Letters", "Slide", { by: 1, sp: 0.65, y: -0.9, e: "back", t: 1.0 }],
        ["Bounce Drop", "Slide", { by: 1, sp: 0.55, y: -1.8, e: "bounce", t: 1.5 }],
        ["Slide Letters", "Slide", { by: 1, sp: 0.6, x: 1.2, e: "expo", t: 1.0 }],
        ["Skew Slide", "Slide", { by: 1, sp: 0.6, x: -1.5, sk: 40, e: "expo", t: 1.0 }],
        ["Mask Rise", "Slide", { by: 1, sp: 0.55, y: 1.35, mask: 1, nf: 1, e: "expo", t: 1.1 }],
        ["Mask Drop", "Slide", { by: 1, sp: 0.55, y: -1.35, mask: 1, nf: 1, e: "expo", t: 1.1 }],

        ["Pop Letters", "Scale", { by: 1, sp: 0.65, s: [0, 0], e: "back", t: 1.0 }],
        ["Elastic Letters", "Scale", { by: 1, sp: 0.45, s: [0, 0], e: "elastic", t: 1.7 }],
        ["Center Pop", "Scale", { by: 1, sp: 0.55, od: "center", s: [0, 0], e: "back", t: 1.0 }],
        ["Letter Slam", "Scale", { by: 1, sp: 0.7, s: [300, 300], b: 10, e: "expo", t: 1.1 }],
        ["Stretch Up", "Scale", { by: 1, sp: 0.6, s: [100, 0], e: "back", t: 1.0 }],
        ["Squeeze", "Scale", { by: 1, sp: 0.6, s: [0, 100], e: "expo", t: 1.0 }],

        ["Spin Letters", "Rotate", { by: 1, sp: 0.6, r: -180, s: [0, 0], e: "back", t: 1.1 }],
        ["Swing Letters", "Rotate", { by: 1, sp: 0.4, r: -70, e: "elastic", t: 1.8 }],
        ["Twist Rise", "Rotate", { by: 1, sp: 0.6, r: 35, y: 0.9, e: "expo", t: 1.1 }],
        ["Scatter", "Rotate", { by: 1, sp: 0.35, od: "random", x: 5, y: 3.4, r: 200, rnd: 1, e: "expo", t: 1.3 }],

        ["Typewriter", "Type", { by: 1, sp: 1, e: "step", t: 1.2 }],
        ["Decode", "Type", { by: 1, sp: 0.75, co: 1, e: "linear", t: 1.3 }],
        ["Decode Random", "Type", { by: 1, sp: 0.75, co: 1, od: "random", e: "linear", t: 1.3 }],
        ["Color Flash", "Type", { by: 1, sp: 0.7, col: 1, y: 0.35, e: "smooth", t: 1.1 }],

        ["Wave Loop", "Loop", { by: 1, loop: "Math.sin(t*4-i*0.6)", y: -0.16, t: 1 }],
        ["Jitter Loop", "Loop", { by: 1, loop: "(R(Math.floor(t*10)+i*13)-0.5)*2", y: 0.05, r: 4, t: 1 }],
        ["Bounce Loop", "Loop", { by: 1, loop: "Math.pow(Math.max(0,Math.sin(t*3.2-i*0.45)),2)", y: -0.35, t: 1 }],
        ["Color Wave", "Loop", { by: 1, loop: "Math.pow(Math.max(0,Math.sin(t*2.6-i*0.4)),2)", col: 1, t: 1 }]
    ] };

    // --- TRANSITIONS -----------------------------------------------------------------------
    // adj: effects on an adjustment layer;  sol: colored plates. Expressions: p 0..1 (the cut is at 0.5),
    // q = p with a strong acceleration around the cut, h = bell (0 at the ends, 1 at the cut), W/H frame,
    // N = intensity.  Trim the layer to change the speed.
    // Speed: Motion Tile does the shifting and shrinking itself and never outputs more than the frame
    // needs. A 500% tile followed by a blur took seconds per HD frame, this takes a fraction of that.
    function push(dx, dy) {
        return [["ADBE Tile", { "Tile Center": "[W/2+" + (2 * dx) + "*W*q,H/2+" + (2 * dy) + "*H*q]", "Output Width": dx ? 112 : 100, "Output Height": dy ? 112 : 100, "Mirror Edges": 1 }],
            ["ADBE Gaussian Blur 2", { "Blurriness": "70*N*Math.pow(h,3)*H/1080", "Blur Dimensions": dx ? 2 : 3, "Repeat Edge Pixels": 1 }]];
    }
    var ZIN = "(q<0.5?100*Math.pow(4,2*q):100*Math.pow(4,2*q-2))", ZOUT = "(q<0.5?100*Math.pow(4,-2*q):100*Math.pow(4,2-2*q))";
    var SPIN = "(q<0.5?360*q:360*q-360)";
    function tile(scale, rot, out) {      // tiles shrink below 100%, the output grows only as much as the rotation needs
        var o = { "Mirror Edges": 1 };
        if (scale) o["Tile Width"] = o["Tile Height"] = "Math.min(100," + scale + ")";
        if (rot) {
            var a = "var a=" + rot + "*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));";
            o["Output Width"] = a + "Math.max(100,100*(c*W+s*H)/W+3)"; o["Output Height"] = a + "Math.max(100,100*(s*W+c*H)/H+3)";
        }
        if (out) o["Output Width"] = o["Output Height"] = out;
        return ["ADBE Tile", o];
    }
    function geo2(scale, rot) {
        var o = {};
        if (scale) o["Scale Height"] = "Math.max(100," + scale + ")";
        if (rot) o["Rotation"] = rot;
        return ["ADBE Geometry2", o];
    }
    var TRANS = [
        ["Push Left", "Camera", { adj: push(-1, 0), pv: { x: -1 } }],
        ["Push Right", "Camera", { adj: push(1, 0), pv: { x: 1 } }],
        ["Push Up", "Camera", { adj: push(0, -1), pv: { y: -1 } }],
        ["Push Down", "Camera", { adj: push(0, 1), pv: { y: 1 } }],
        ["Zoom In", "Camera", { adj: [tile(ZIN), geo2(ZIN), ["ec.blur.ccradialfast", { "Center": "[W/2,H/2]", "Amount": "55*N*h*h*h" }]], pv: { z: 1 } }],
        ["Zoom Out", "Camera", { adj: [tile(ZOUT), geo2(ZOUT), ["ec.blur.ccradialfast", { "Center": "[W/2,H/2]", "Amount": "55*N*h*h*h" }]], pv: { z: -1 } }],
        ["Spin", "Camera", { adj: [tile(null, SPIN), geo2(null, SPIN), ["ADBE Radial Blur", { "Amount": "40*N*h*h*h", "Center": "[W/2,H/2]" }]], pv: { r: 1 } }],
        ["Spin Zoom", "Camera", { adj: [tile(ZIN, SPIN), geo2(ZIN, SPIN), ["ADBE Radial Blur", { "Amount": "35*N*h*h*h", "Center": "[W/2,H/2]" }]], pv: { r: 1, z: 1 } }],
        ["Shake Cut", "Camera", { adj: [["ADBE Tile", { "Output Width": 135, "Output Height": 135, "Mirror Edges": 1 }], ["ADBE Geometry2", { "Position": "[W/2+W*0.05*N*h*(R(Math.floor(p*16))-0.5)*2,H/2+H*0.07*N*h*(R(Math.floor(p*16)+40)-0.5)*2]", "Rotation": "5*N*h*(R(Math.floor(p*16)+80)-0.5)*2", "Scale Height": "100+10*h" }], ["ADBE Motion Blur", { "Direction": "180*R(Math.floor(p*16)+7)", "Blur Length": "16*N*h" }]], pv: { sh: 1 } }],

        ["Blur Dissolve", "Optic", { adj: [["ADBE Gaussian Blur 2", { "Blurriness": "120*N*h*h", "Repeat Edge Pixels": 1 }]], pv: { b: 1 } }],
        ["Lens Warp", "Optic", { adj: [tile(ZIN, null, 170), geo2(ZIN), ["ADBE Optics Compensation", { "Field Of View (FOV)": "Math.min(150,120*N*h)", "Reverse Lens Distortion": 1 }]], pv: { z: 1, b: 1 } }],
        ["Twirl", "Optic", { adj: [["ADBE Tile", { "Output Width": "100*Math.sqrt(W*W+H*H)/W+5", "Output Height": "100*Math.sqrt(W*W+H*H)/H+5", "Mirror Edges": 1 }], ["ADBE Twirl", { "Angle": "260*N*(p<0.5?h*h:-h*h)", "Twirl Radius": 75 }]], pv: { r: 1 } }],
        ["Liquid", "Optic", { adj: [["ADBE Turbulent Displace", { "Amount": "200*N*h*h", "Size": 110, "Evolution": "p*260" }], ["ADBE Gaussian Blur 2", { "Blurriness": "14*h*h", "Repeat Edge Pixels": 1 }]], pv: { b: 1 } }],
        ["Pixelate", "Optic", { adj: [["ADBE Mosaic", { "Horizontal Blocks": "10+390*Math.pow(1-h,2)", "Vertical Blocks": "6+220*Math.pow(1-h,2)" }]], fade: 1, pv: { px: 1 } }],

        ["Flash White", "Light", { sol: [{ c: "#ffffff", o: "Math.pow(h,1.6)" }], pv: { fl: "#ffffff" } }],
        ["Dip to Black", "Light", { sol: [{ c: "#000000", o: "Math.min(1,h*1.1)" }], pv: { fl: "#000000" } }],
        ["Dip to Color", "Light", { sol: [{ c: 0, o: "Math.min(1,h*1.1)" }], pv: { fl: 0 } }],
        ["Light Leak", "Light", { sol: [
            { c: "#ff7a1a", w: "0.9", h: "2.4", x: "-0.6+2.2*p", rot: 20, o: "h", blur: 320, add: 1 },
            { c: "#ff2e63", w: "0.5", h: "2.4", x: "1.5-2*p", rot: -15, o: "0.8*h", blur: 260, add: 1 },
            { c: "#fff2cc", o: "Math.pow(h,4)*0.9", add: 1 }], pv: { fl: "#ff9a3c" } }],

        ["Color Wipe", "Shapes", { sol: [{ c: 0, w: "1.02", h: "1.02", x: "-0.55+2.1*q" }], pv: { bars: 1 } }],
        ["Triple Wipe", "Shapes", { sol: [
            { c: 1, w: "1.3", h: "1.02", x: "-0.68+2.36*Q(p,0.00,0.80)" },
            { c: 0, w: "1.3", h: "1.02", x: "-0.68+2.36*Q(p,0.10,0.90)" },
            { c: 2, w: "1.3", h: "1.02", x: "-0.68+2.36*Q(p,0.20,1.00)" }], pv: { bars: 3 } }],
        ["Diagonal Wipe", "Shapes", { sol: [
            { c: 0, w: "2.4", h: "1.9", x: "-1.35+3.7*Q(p,0.00,0.88)", rot: 25 },
            { c: 1, w: "2.4", h: "1.9", x: "-1.35+3.7*Q(p,0.12,1.00)", rot: 25 }], pv: { bars: 2, dg: 1 } }],
        ["Bars Horizontal", "Shapes", { bars: 6, axis: "x", pv: { hb: 5 } }],
        ["Bars Vertical", "Shapes", { bars: 8, axis: "y", pv: { vb: 6 } }],
        ["Shutter", "Shapes", { sol: [
            { c: 0, w: "1.02", h: "0.52", y: "-0.26+0.51*Math.min(1,h2*1.02)" },
            { c: 0, w: "1.02", h: "0.52", y: "1.26-0.51*Math.min(1,h2*1.02)" }], pv: { st: 1 } }],
        ["Circle Cover", "Shapes", { circ: 1, pv: { ci: 1 } }]
    ];

    // --- CALL OUTS (built by 3_callouts.js) --------------------------------------------------
    // path: under (line runs below the title) | right (up, then sideways) | side | straight | curve
    // mark (on the target): dot | pulse | ring | bracket | cross | diamond | target;  box: pill | glass | card | hud | light | solid | outline
    // f1, f2: title and text size at 1080p;  tx: letters | words | fade | decode | blur | pop | slide | track;  lw: line width
    var CALL = [
        ["Clean Line", "Minimal", { path: "under", mark: "dot", f1: 46, f2: 26, tx: "letters", t: 1.2 }],
        ["Side Line", "Minimal", { path: "side", mark: "dot", f1: 42, f2: 25, tx: "letters", t: 1.2 }],
        ["Right Angle", "Minimal", { path: "right", mark: "ring", f1: 44, f2: 25, tx: "words", lw: 2.5, t: 1.3 }],
        ["Pulse Point", "Minimal", { path: "straight", mark: "pulse", f1: 42, f2: 25, tx: "words", lw: 2, t: 1.2 }],
        ["Curved Link", "Minimal", { path: "curve", mark: "ring", tip: 1, f1: 42, f2: 25, tx: "fade", lw: 2.5, t: 1.3 }],
        ["Cross Hair", "Minimal", { path: "right", mark: "cross", f1: 42, f2: 25, tx: "slide", lw: 2, t: 1.3 }],
        ["Diamond Point", "Minimal", { path: "straight", mark: "diamond", f1: 42, f2: 25, tx: "pop", lw: 2.5, t: 1.3 }],
        ["Focus Line", "Minimal", { path: "under", mark: "dot", f1: 48, f2: 26, tx: "blur", lw: 2, t: 1.4 }],
        ["Target Lock", "Minimal", { path: "side", mark: "target", f1: 40, f2: 24, tx: "track", lw: 2, t: 1.4 }],
        ["Big Type", "Type", { path: "under", mark: "dot", f1: 104, f2: 28, tx: "letters", lw: 2.5, t: 1.4 }],
        ["Caps Label", "Type", { path: "side", mark: "ring", caps: 1, accLine: 1, f1: 34, f2: 23, tx: "words", lw: 2.5, t: 1.2 }],
        ["Wide Track", "Type", { path: "under", mark: "ring", caps: 1, f1: 58, f2: 24, tx: "track", lw: 2, t: 1.5 }],
        ["Pop Headline", "Type", { path: "side", mark: "dot", f1: 64, f2: 26, tx: "pop", lw: 3, t: 1.3 }],
        ["Blur Caption", "Type", { path: "curve", mark: "pulse", f1: 46, f2: 25, tx: "blur", lw: 2, t: 1.4 }],
        ["Glass Card", "Cards", { path: "side", mark: "pulse", box: "glass", f1: 38, f2: 24, tx: "words", lw: 2, t: 1.3 }],
        ["Pill Tag", "Cards", { path: "side", mark: "dot", box: "pill", f1: 32, f2: 21, tx: "words", accLine: 1, t: 1.1 }],
        ["Accent Card", "Cards", { path: "side", mark: "dot", box: "card", f1: 38, f2: 24, tx: "letters", t: 1.2 }],
        ["Light Card", "Cards", { path: "curve", mark: "ring", box: "light", f1: 36, f2: 23, tx: "words", lw: 2.5, t: 1.2 }],
        ["Solid Tag", "Cards", { path: "side", mark: "diamond", box: "solid", f1: 34, f2: 22, tx: "slide", t: 1.2 }],
        ["Outline Card", "Cards", { path: "side", mark: "ring", box: "outline", f1: 36, f2: 23, tx: "blur", lw: 2, t: 1.3 }],
        ["Dark Pop Card", "Cards", { path: "side", mark: "pulse", box: "card", f1: 38, f2: 24, tx: "pop", t: 1.3 }],
        ["HUD Frame", "Tech", { path: "side", mark: "bracket", box: "hud", caps: 1, accLine: 1, f1: 32, f2: 22, tx: "decode", lw: 2, t: 1.3 }],
        ["HUD Line", "Tech", { path: "right", mark: "bracket", caps: 1, accLine: 1, f1: 34, f2: 22, tx: "decode", lw: 2, t: 1.3 }],
        ["Data Link", "Tech", { path: "side", mark: "pulse", dash: 1, tip: 1, f1: 38, f2: 24, tx: "decode", lw: 2, t: 1.3 }],
        ["Scan Target", "Tech", { path: "right", mark: "target", dash: 1, caps: 1, accLine: 1, f1: 34, f2: 22, tx: "decode", lw: 2, t: 1.4 }],
        ["Cross Frame", "Tech", { path: "side", mark: "cross", box: "hud", caps: 1, accLine: 1, f1: 32, f2: 22, tx: "track", lw: 2, t: 1.4 }],
        ["Outline Data", "Tech", { path: "straight", mark: "bracket", box: "outline", caps: 1, tip: 1, f1: 32, f2: 22, tx: "decode", lw: 2, t: 1.3 }]
    ];

    // --- TITLES (built by the functions in 3_builders.js) ----------------------------
    var TITLES = [["Lower Third Line", "Lower Third"], ["Lower Third Box", "Lower Third"], ["Lower Third Minimal", "Lower Third"], ["Social Handle", "Lower Third"],
        ["Name Tag", "Lower Third"], ["News Bar", "Lower Third"], ["Corner Bracket", "Lower Third"], ["Split Lower", "Lower Third"],
        ["Clean Center", "Title"], ["Big Stack", "Title"], ["Kinetic Slam", "Title"], ["Framed", "Title"], ["Glitch Title", "Title"], ["Chapter", "Title"], ["Quote", "Title"],
        ["Split Line", "Title"], ["Underline Pop", "Title"], ["Boxed Title", "Title"], ["Type On", "Title"], ["Neon Glow", "Title"]];
