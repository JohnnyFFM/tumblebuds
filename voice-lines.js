// Collects every line the game can speak into voice/lines.json (read by make-voice.py).
// Usage: node voice-lines.js   then   python make-voice.py
// ids: m<n> movie lines (0-32 The Journey Home, 33-58 The Dino Egg), o<n>/e<n> level opening and ending lines, d_o<n>/d_e<n> the same for The Dino Egg, c_<card> card names.
const fs = require('fs'), path = require('path');
const s = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const grab = (a, b) => { const i = s.indexOf(a) + a.length, j = s.indexOf(b, i); return s.slice(i, j); };
const LTXT = JSON.parse(grab('const LTXT=', '};\nconst LTXT2=') + '}');
const LTXT2 = JSON.parse(grab('const LTXT2=', '};\nconst LT=') + '}');
const MTXT2 = JSON.parse(grab('const MTXT2=', '};\n') + '}');
const MTXT = (new Function('return ' + grab('const MTXT=', '};') + '}'))();
const TXT = JSON.parse(s.match(/const TXT=(\{.*\});\n/)[1]);
const LANGS = ['en', 'de'];                       // languages that get a voice so far
const BUD = new Set([3, 7, 14, 20, 23, 27, 28, 29, 30, 36, 38, 46, 51, 55, 58]);   // movie lines spoken by the Buds (a child's voice)
const INV = new Set([26]);                        // spoken by the inventor
const SKIP = new Set([15, 47]);                       // text on the signpost, not spoken
const CARDS = { stop: 10, build: 11, dig: 12, bash: 13, float: 14, tramp: 67, jet: 68, run: 69, bomb: 70, bub: 71, climb: 72, swim: 78, glide: 79, mine: 80 };
const SPOKEN = { en: { c_swim: ['Swim ring', 'bud'] }, de: { c_swim: ['Schwimmring', 'bud'] } };   // spoken in full; the card label is the short "Ring"
const out = {};
for (const l of LANGS) {
  const o = out[l] = {};
  MTXT[l].slice(0, 33).concat(MTXT2[l]).forEach((t, i) => { if (!SKIP.has(i)) o['m' + i] = [t, BUD.has(i) ? 'bud' : INV.has(i) ? 'inv' : 'nar']; });
  LTXT[l].o.forEach((t, i) => { o['o' + i] = [t, 'nar']; });
  LTXT[l].e.forEach((t, i) => { o['e' + i] = [t, 'nar']; });
  LTXT2[l].o.forEach((t, i) => { o['d_o' + i] = [t, 'nar']; });
  LTXT2[l].e.forEach((t, i) => { o['d_e' + i] = [t, 'nar']; });
  for (const k in CARDS) o['c_' + k] = [TXT[l][CARDS[k]], 'bud'];
  Object.assign(o, SPOKEN[l]);
}
fs.mkdirSync(path.join(__dirname, 'voice'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'voice', 'lines.json'), JSON.stringify(out, null, 1));
console.log(LANGS.map(l => l + ': ' + Object.keys(out[l]).length + ' lines').join(', '));
