// TitleCraft - animation preset panel for EffectCraft (workflow inspired by Atom / AtomX, original presets)
// Generated from src/ by build.js - edit src, not this file.
(function TitleCraft(thisObj) {
    var APP = "TitleCraft";
    var FONTS_BUILT = null;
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

})(this);
