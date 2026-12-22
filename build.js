// Joins src/*.js into <NAME>.jsx and installs it as an EffectCraft panel:  node build.js
// The panel's name is set here and nowhere else.
const NAME = 'TitleCraft';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const out = path.join(__dirname, NAME + '.jsx');
const src = ['1_presets.js', '2_engine.js', '3_builders.js', '3_callouts.js', '4_panel.js'].map(f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8').replace(/^\uFEFF/, ''));

// Scripts in EffectCraft cannot list fonts, so the list of installed fonts is taken from EffectCraft
// itself now and written into the panel. Install new fonts? Run this again.
function fonts() {
  const cli = 'C:\\Program Files\\ArtCraft\\EffectCraft\\effectcraft-cli.exe';
  if (!fs.existsSync(cli)) return null;
  const msg = [{ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'build', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'list_fonts', arguments: {} } }];
  const r = spawnSync(cli, ['mcp'], { input: msg.map(m => JSON.stringify(m)).join('\n') + '\n', encoding: 'utf8', timeout: 30000, maxBuffer: 64 << 20 });
  for (const line of (r.stdout || '').split('\n')) {
    try {
      const m = JSON.parse(line); if (m.id !== 2) continue;
      const data = JSON.parse(m.result.content.find(c => c.type === 'text').text);
      return data.families.map(f => [f.family, f.styles]).sort((a, b) => a[0].localeCompare(b[0]));
    } catch (e) {}
  }
  return null;
}
const list = process.argv.includes('--no-fonts') ? null : fonts();     // --no-fonts: a build to share (the short built-in list)
console.log(list ? 'Fonts: ' + list.length + ' families' : 'Fonts: could not read them, the panel uses a short built-in list');

fs.writeFileSync(out, `// ${NAME} - animation preset panel for EffectCraft (workflow inspired by Atom / AtomX, original presets)\n` +
  `// Generated from src/ by build.js - edit src, not this file.\n(function ${NAME}(thisObj) {\n    var APP = "${NAME}";\n` +
  `    var FONTS_BUILT = ${JSON.stringify(list)};\n` + src.join('\n') + '\n})(this);\n');
console.log('Built ' + out);
if (!process.argv.includes('--no-install')) {
  const dir = path.join(process.env.APPDATA, 'EffectCraft', 'Scripts', 'ScriptUI Panels');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(out, path.join(dir, NAME + '.jsx'));
  console.log('Installed to ' + dir);
}
