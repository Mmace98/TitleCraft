# TitleCraft - animation preset panel for EffectCraft

A workflow like Atom / AtomX (panel, live preview, IN/OUT, customizer), with original presets made for EffectCraft.

243 presets: 61 motion, 86 text (whole layer, by word, by letter), 24 loops, 25 transitions, 27 call outs and 20 titles. No keyframes: every animation follows the layer's in and out point, and every setting stays editable after it is applied.

## Installation
Made and tested with EffectCraft 0.27 on Windows.
1. Download [`TitleCraft.jsx`](TitleCraft.jsx).
2. In EffectCraft: **File → Scripts → Install ScriptUI Panel…** and choose it. Or copy it to `%APPDATA%\EffectCraft\Scripts\ScriptUI Panels\`.
3. Restart EffectCraft if it was running.

To build it yourself from `src/` (and get the fonts installed on your computer in the font menus), install [Node.js](https://nodejs.org) and run `node build.js` in this folder.

## Opening
**Window → TitleCraft.jsx** (at the bottom of the menu). It docks like any other panel.
If EffectCraft was running during the installation and the panel is missing, restart it.

## Using it
1. Select one or more layers.
2. Pick a tab. Hover a card to see the animation.
3. Double-click the card, or click it and press **Apply**.

Browsing the cards: rest the pointer on **▲** or **▼** under the grid and the list scrolls one row at a time until you move away. A click on ▲ / ▼ jumps a whole page. You can also drag the bar on the right, or click anywhere on it. The mouse wheel does not work: EffectCraft 0.27 does not pass wheel events to script panels.

| Tab | What it does |
|---|---|
| Motion | entrance / exit for any layer |
| Text → Whole Layer | the whole text layer moves as one |
| Text → By Word | word by word |
| Text → By Letter | letter by letter |
| Loop | continuous movement |
| Transitions | at the playhead, or on the cut when two layers are selected |
| Call Outs | a line from a null in 3D space to a title and text |
| Titles | ready-made titles (a precomp with editable text) |
| ★ Mine | favorites and saved settings |

## Editing
- **Timeline:** IN starts where the layer starts and OUT ends where the layer ends. Trim or move the layer and the animations follow. On a layer too short for both, each gets at most half of it.
- **Duration:** the `TC1 ▸ …` slider in Effect Controls is the duration in seconds.
- **Sliders:** Duration, Intensity, Speed, Spread and Layer offset change the applied preset by themselves, a moment after you stop dragging. Layer offset is the delay between several selected layers, so it does nothing on one.
- **Direction, curve, order, colors:** they change the applied preset by themselves too. There is no Update button: everything in the panel acts on the chosen animation at once.
- **IN / OUT:** clicking one selects the preset already applied there on the selected layer and loads its settings. A preset you just picked and have not applied yet stays selected if that side is empty.
- **Transitions:** trim the layer to change the speed.
- **Loop:** the `TC…` slider is the intensity (100 = full) and can be keyframed.
- **Remove / Remove all** brings back your own keys and expressions. The anchor stays centered, which does not change the look.

## Call Outs
1. Type the null's name in **Null name** (or select the null and click **Pick**).
2. Type the **Title** and **Text**. Text may stay empty.
3. Put the playhead where it should start and double-click a style.

Styles (27):

| Group | Styles |
|---|---|
| Minimal | Clean Line, Side Line, Right Angle, Pulse Point, Curved Link, **Cross Hair** (ticks close in on the target, text slides in from the line), **Diamond Point** (a spinning diamond, words pop in), **Focus Line** (text comes into focus from a blur), **Target Lock** (two rings, letters close up from wide spacing) |
| Type | Big Type, Caps Label, **Wide Track** (big caps that close up), **Pop Headline** (large words that pop in), **Blur Caption** (curved line, text from a blur) |
| Cards | Glass Card, Pill Tag, Accent Card, Light Card, **Solid Tag** (a solid accent box), **Outline Card** (a box drawn as an outline only), **Dark Pop Card** (dark card, words pop in) |
| Tech | HUD Frame, HUD Line, Data Link, **Scan Target** (dashed line, rings, decoding caps), **Cross Frame** (HUD corners and a cross hair), **Outline Data** (outline box, brackets, decoding text) |

- The line starts at the null's anchor point and follows it through the camera, also when the null is renamed or moved in the timeline. The null has to be in the same comp. With no null, move the `Point` control.
- Select a call out to change it: name, texts, size, duration, direction and color apply by themselves. Another style: click it while the call out is selected (colors, widths and fonts stay). **Add call out** adds a new one.
- **Side of the text** (next to the direction pad), two rows: **◀ Left / Right ▶** and **▲ Top / Bottom ▼** put the text and the line on that side of the null, for every style, in any mix (for example bottom left). A selected call out is mirrored and keeps its distance and any hand tuning of `Label Offset`. An arrow on the pad sets both rows (a straight arrow leaves the other row on Auto). **Auto** places it from the pad again, or (pad in the middle) on the side of the frame with more room.
- **Line length** (under *Text moves with the null*): the length of the line from the marker to its first bend, in pixels (at 1080p and 100 % Size). The direction stays and the text moves with the end of that piece. In Right Angle and HUD Line it is the straight drop from the marker. `Auto` (all the way left) = the length from the direction and **Distance**. A selected call out changes as you drag. A call out made before this option is built again in its own style the first time you move the slider.
- **Text moves with the null** off: the text stays in place, only the line follows.
- **Text anim:** how the title and the text come in and go out. `From style` is the style's own reveal; any other entry is a preset from the Text tab (whole layer, by word or by letter). The title starts when the line has arrived and the text a moment later; both go out the same way before the end, and follow the call out's Duration. The choice stays when you change the style.
- **Text on/off:** the checkbox next to the Text field switches the text off (title only) and back on. The box and the line close around what is left. In the timeline it is just the eye of the `Call Out … Text` layer.
- **Colors and widths:** choose a part (the menu lists only the parts the selected call out, or the chosen style, has), then click the swatch next to the color code to open the **Color Picker** (as in After Effects: square for saturation and brightness, strip for hue, new color over the current one, H/S/B, R/G/B and # fields; the call out changes as you pick, **OK** keeps it, **Cancel** or the close box puts the old color back), or type `#rrggbb`. **Width** sets the thickness of Marker, Line and Border, **Font** the font and style of Title and Text. They change the selected call out and are used for the next ones you add. **Reset** goes back to the style's own. Box and Border exist only in the styles with a box (Cards, HUD Frame, Cross Frame, Outline Data). Call outs made before this version share one color for Marker and Border: click a style to give them all the parts.
- Fine tuning is on the `Call Out … Line` layer in Effect Controls: `Label Offset` (where the text is) and the same colors and widths. Trim all layers of the call out together.

- The marker is always drawn above the line. **Width** of the Marker is the size of its dot and the thickness of its rings and corners. Only the part and the setting you change are applied, and only to the selected call outs. Call outs made by earlier versions get this, and color controls for their title and text, by themselves when their comp is opened with the panel open (one undo step, "update call outs").
- The font list is read from EffectCraft when the panel is installed. After installing new fonts run `node build.js` again.

### More options (Call Outs and Titles)
Tick **More options** under the part menu (the panel remembers it):
- **Animate out** off: no exit animation, the call out or title stays on screen to its end.
- **ALL CAPS**: the title in capitals. What you typed stays as it is, so switching it off gives your letters back.
- **Tracking**: space between the letters of the title and the text (−50 to 300).
- **Opacity** of the whole call out or title.
- **Distance** (Call Outs): how far the text is from the null, 30–300 %. The direction stays.
- **Margin** (Titles): space to the frame edge when a direction is chosen on the pad, in % of the width.

They change the selected call out or title, and are used for the next one. Picking a new style sets them back (Animate out on, no caps, tracking 0, 100 %). A call out made before these options is built again in its own style the first time you change Animate out, Distance or Opacity; its texts, null, place, colors and fonts stay.

### Titles
The Titles tab has the same options as Call Outs (without the null). Styles (20):

| Group | Styles |
|---|---|
| Lower Third | Lower Third Line, Lower Third Box, Lower Third Minimal, Social Handle, **Name Tag** (dark tag with an accent bar on its edge), **News Bar** (title on an accent bar, subtitle on a white strip), **Corner Bracket** (two corners draw themselves around the text), **Split Lower** (title and subtitle side by side on two boxes) |
| Title | Clean Center, Big Stack, Kinetic Slam, Framed, Glitch Title, Chapter, Quote, **Split Line** (a line opens, the title rises out of it, the subtitle drops below), **Underline Pop** (letters pop in, a thick bar sweeps under them), **Boxed Title** (an accent box opens, the title rises inside), **Type On** (typed letter by letter, a blinking cursor), **Neon Glow** (a glowing title flickers on like a sign) |

1. Type the **Title** and **Subtitle**. The checkbox next to Subtitle (or an empty Subtitle) gives a title only; lines, boxes and frames close around it. Social Handle has no subtitle.
2. **Text anim:** `From style` or any Text preset (whole layer, by word, by letter), used for the title and the subtitle, in and out.
3. **Duration** (up to 20 s, never past the end of your comp), **Size**, and the **direction pad** for the place: the middle is the style's own place, the others put that side of the title at the edge of the frame.
4. **Part menu** (Title, Subtitle, Accent, Box: only the ones the title really has; with the subtitle off or empty there is no Subtitle, nor the box under it, and Big Stack with one word has no Accent): color with the swatch (Color Picker) or the code, **Width** for the Accent line or frame, **Font** and **Font style** for the title and the subtitle. **Reset** = the style's own colors, widths and fonts.
4b. **Side of the text** (next to the pad) sets the orientation; the pad still sets the place. **Right ▶** mirrors the layout: the text lines up on the right and the accent line, box or icon goes to the right side (a lower third becomes a lower-right third). **▲ Top** turns the stack over: the subtitle goes above the title and lines and boxes to the other side (a lower third becomes an upper third; centered titles get the subtitle above). The two mix (upper right). **Left / Bottom / Auto** = the style's own. The words of Big Stack keep their order and the quote mark stays above the quote. With a direction on the pad the title then goes to that edge as before.
5. **Insert title** (or double-click a style) puts it at the playhead as a precomp `TC …`.
- Select the title layer: the panel shows its settings and every change applies by itself. Clicking another style changes the selected title (texts, colors, fonts, size and place stay). **Remove** deletes the title and its precomp.
- A title is built again when its settings change, so changes made by hand inside its precomp are not kept. Size and place are set on the layer in your comp; if you move that layer yourself, it keeps your offset. A layer whose position, anchor or scale you animated is not moved.
- Titles inserted by earlier versions are read from their precomp (texts, length, accent color, place) and can be changed the same way; the first change builds them again with the new fonts.
- A title also works when its precomp is open in the viewer. With no title selected, the settings are for the next title (the status line says so).

## Good to know
- The list of animations is stored in the layer comment after `⟦TitleCraft⟧`. Do not delete that part.
- Do not rename the `TC…` sliders, the expressions find them by name.
- 3D presets switch the layer to 3D.
- Animations made before this version have a slider with 2 keys and stay at those keys. Change any of their settings (or apply the preset again) to make them follow the layer.
- Layers animated with the earlier AtomCraft version keep working and can be updated or removed here. Transitions added with it keep the old, slow effects: add them again to get the fast ones.

## Changing presets or the name
Presets are plain lists in `src/1_presets.js`. The panel's name is `NAME` in `build.js`. After a change run:

```powershell
node build.js
```

`node build.js` joins `src/*.js` into `TitleCraft.jsx`, reads the fonts installed on your computer from EffectCraft (the font menus list them) and installs the panel. `--no-install` only builds; `--no-fonts` leaves the font list out (the panel then offers a short built-in list), which is how the `TitleCraft.jsx` in this repository is built.

Manual installation: **File → Scripts → Install ScriptUI Panel…** and choose `TitleCraft.jsx`.
