// SEO för WoW Forever-guiden (ah/quest, ah/npc, ah/beast, ah/zone, ah/guide.html).
// Sidorna genereras utanför det här repot; det här skriptet putsar <title>, beskrivning,
// brödsmulan och sidfoten i efterhand så att de matchar hur folk faktiskt söker
// ("<quest> wow forever"). Kör: node tools/ah-seo.js   (idempotent – kan köras igen)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'ah');
const MAX = 158;
const ent = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const unent = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const strip = (s) => unent(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
function clip(s, max) {
  if (s.length <= max) return s;
  let cut = s.slice(0, max - 1);
  const dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  if (dot > max * 0.6) return cut.slice(0, dot + 1);
  cut = cut.slice(0, cut.lastIndexOf(' '));
  return cut.replace(/[,;:–-]$/, '') + '…';
}
function questDesc(html) {
  const name = strip((html.match(/<h1>([^<]*)<\/h1>/) || [])[1] || '');
  const sub = strip((html.match(/<div class="sub">([^<]*)<\/div>/) || [])[1] || '').split(' · ');
  const zone = sub[1] || '', faction = sub[2] || '', elite = sub[3] ? ' (elite)' : '';
  const fact = (k) => strip((html.match(new RegExp('<b>' + k + '</b>\s*([^<]*)')) || [])[1] || '');
  const level = fact('Level'), xp = fact('XP'), money = fact('Money');
  const giver = (html.match(/<h2>Quest giver<\/h2><ul><li>([\s\S]*?)<\/li>/) || [])[1];
  const giverName = giver ? strip(giver.split('<code')[0]) : '';
  const giverZone = giver ? strip((giver.match(/<span class="dim">([^<]*)/) || [])[1] || '') : '';
  const coords = giver ? strip((giver.match(/<code[^>]*>([^<]*)<\/code>/) || [])[1] || '') : '';
  const objective = strip((html.match(/<p><b>Objective:<\/b>([\s\S]*?)<\/p>/) || [])[1] || '');
  const rewards = [...html.matchAll(/<h2>Rewards<\/h2><ul>([\s\S]*?)<\/ul>/g)].map((m) => m[1].match(/<li>[\s\S]*?<\/li>/g) || []).flat().map(strip);
  const lvl = /^\d+$/.test(level) ? 'level ' + level + ' ' : '';
  let d = `${name}: ${lvl}${faction} quest in ${zone}${elite}, WoW Forever.`;
  if (objective) d += ' ' + objective.replace(/\s*$/, '').replace(/[^.!?]$/, '$&.');
  if (giverName) d += ` Quest giver: ${giverName}${coords ? ' (' + (giverZone || zone) + ' ' + coords + ')' : ''}.`;
  const extras = [];
  if (rewards.length) extras.push('Rewards: ' + rewards.slice(0, 3).join(', ') + '.');
  if (xp) extras.push(xp + ' XP' + (money ? ', ' + money : '') + '.');
  if (!objective) d += ' ' + extras.join(' ');
  d += ' Map, coordinates and quest text.';
  return clip(d.replace(/\s+/g, ' ').trim(), MAX);
}
let n = 0;
function patch(file, kind) {
  let html = fs.readFileSync(file, 'utf8'), out = html;
  // Titlar: "– Forever quest guide" -> "– WoW Forever quest guide" osv.
  out = out.replace(/(<title>|og:title" content=")([^<"]*?)( – | – tameable [^,]*, |, )Forever /g, (m, a, b, c) => `${a}${b}${c}WoW Forever `);
  out = out.replace(/<title>Forever guide/, '<title>WoW Forever guide').replace(/og:title" content="Forever guide/, 'og:title" content="WoW Forever guide');
  out = out.replace(/Every Forever quest/g, 'Every WoW Forever quest');
  out = out.replace(/>Forever guide<\/a>/g, '>WoW Forever guide</a>');
  out = out.replace(/<div class="sub">Forever zone guide/g, '<div class="sub">WoW Forever zone guide');
  if (kind === 'quest') {
    out = out.replace(/\n<div class="card">\n<\/div>\n/g, '\n');
    const d = ent(questDesc(out));
    out = out.replace(/name="description" content="[^"]*"/, `name="description" content="${d}"`)
             .replace(/og:description" content="[^"]*"/, `og:description" content="${d}"`);
  }
  out = out.replace(/<footer>Data from/, '<footer><a href="https://www.chriswhippit.com/">chriswhippit.com</a> · Data from');
  if (out !== html) { fs.writeFileSync(file, out); n++; }
}
for (const dir of ['quest', 'npc', 'beast', 'zone']) {
  const d = path.join(root, dir);
  for (const f of fs.readdirSync(d)) if (f.endsWith('.html')) patch(path.join(d, f), dir);
}
patch(path.join(root, 'guide.html'), 'guide');
const today = new Date().toISOString().slice(0, 10);
const sm = path.join(root, 'sitemap.xml');
if (n && fs.existsSync(sm)) fs.writeFileSync(sm, fs.readFileSync(sm, 'utf8').replace(/<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/g, `<lastmod>${today}</lastmod>`));
console.log('ah-seo: ' + n + ' sidor ändrade' + (n ? ', sitemap lastmod ' + today : ''));
