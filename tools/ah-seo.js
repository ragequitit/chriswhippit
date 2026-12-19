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
  if (!objective) {
    d += ' ' + extras.join(' ');
    // Inget mål i datan: visa början av questtexten i stället.
    const text = strip((html.match(/<p class="text">([\s\S]*?)<\/p>/) || [])[1] || '').replace(/[<>]/g, '').replace(/\{(race|class|name)\}/g, 'adventurer').trim()
      .replace(/^(name|adventurer)[,!.]+\s*/i, '').replace(/^[a-z]/, (c) => c.toUpperCase());
    if (text) {
      const full = (d.trim() + ' ' + text).replace(/\s+/g, ' ').trim();
      if (full.length <= MAX) return full;
      return full.slice(0, MAX - 1).replace(/\s+\S*$/, '').replace(/[,;:.–-]$/, '') + '…';
    }
  }
  // Lova bara karta och koordinater när sidan faktiskt har dem.
  if (hasCoords(html)) d += ' Map, coordinates and quest text.';
  return clip(d.replace(/\s+/g, ' ').trim(), MAX);
}
const hasCoords = (html) => html.includes('<code');
const plural = (c, one, many) => c + ' ' + (c === 1 ? one : many);
function zoneFix(html) {
  const name = strip((html.match(/<h1>([^<]*)<\/h1>/) || [])[1] || '');
  const sub = (html.match(/<div class="sub">([^<]*)<\/div>/) || [])[1] || '';
  const num = (re) => +((sub.match(re) || [])[1] || 0);
  const q = num(/(\d+) quests?/), npc = num(/(\d+) NPCs?/), b = num(/(\d+) tameable/);
  if (!name || !(q + npc + b)) return html;
  const counts = [q && plural(q, 'quest', 'quests'), npc && plural(npc, 'NPC', 'NPCs'), b && plural(b, 'tameable beast', 'tameable beasts')].filter(Boolean);
  const kinds = [q && 'quests', npc && 'NPCs', b && 'hunter pets'].filter(Boolean);
  const join = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1] : a[0];
  const names = [...new Set([...html.matchAll(/\/ah\/quest\/[^"]*">([^<]*)<\/a>/g)].map((m) => strip(m[1])))].slice(0, 4);
  const title = ent(name + ' – WoW Forever zone guide: ' + join(kinds));
  let d = name + ' in WoW Forever: ' + join(counts) + (npc ? ' with maps and coordinates.' : '.');
  if (names.length) d += ' Quests include ' + names.join(', ').replace(/[^.!?]$/, '$&.');
  d = ent(clip(d, MAX));
  return html.replace(/<title>[^<]*/, () => '<title>' + title).replace(/og:title" content="[^"]*"/, () => 'og:title" content="' + title + '"')
    .replace(/name="description" content="[^"]*"/, () => 'name="description" content="' + d + '"')
    .replace(/og:description" content="[^"]*"/, () => 'og:description" content="' + d + '"')
    .replace(/<div class="sub">[^<]*<\/div>/, () => '<div class="sub">WoW Forever zone guide: ' + counts.join(', ') + '</div>');
}
// Quests per zon, för rutan "More quests in <zon>" (interna länkar).
const byZone = {};
function readZones() {
  const dir = path.join(root, 'quest');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
    const h = fs.readFileSync(path.join(dir, f), 'utf8');
    const z = (h.match(/› <a href="[^"]*\/zone\/([^"]*)">([^<]*)/) || []);
    if (!z[1]) continue;
    const level = +((h.match(/<b>Level<\/b> ~?(\d+)/) || [])[1] || 999);
    (byZone[z[1]] = byZone[z[1]] || { name: z[2], list: [] }).list.push({ f, level, id: parseInt(f, 10), h1: (h.match(/<h1>([^<]*)/) || [])[1] });
  }
  for (const k in byZone) byZone[k].list.sort((a, b) => a.level - b.level || a.id - b.id);
}
function moreQuests(html, file) {
  html = html.replace(/<div class="card more">[\s\S]*?<\/div>\n/, '');
  const z = byZone[(html.match(/› <a href="[^"]*\/zone\/([^"]*)">/) || [])[1]];
  if (!z) return html;
  const i = z.list.findIndex((x) => x.f === path.basename(file)), self = z.list[i];
  const near = z.list.map((x, j) => [Math.abs(j - i), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const seen = new Set([self.h1]), pick = [];
  for (const x of near) if (pick.length < 8 && !seen.has(x.h1)) { seen.add(x.h1); pick.push(x); }
  if (!pick.length) return html;
  const box = '<div class="card more"><h2>More quests in ' + z.name + '</h2><ul>' + pick.map((x) => '<li><a href="https://www.chriswhippit.com/ah/quest/' + x.f + '">' + x.h1 + '</a></li>').join('') + '</ul></div>\n';
  return html.replace('<a class="btn"', () => box + '<a class="btn"');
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
    // Okända värden ("Level ?", "Required –") säger inget – bort med dem.
    out = out.replace(/<span><b>Level<\/b> \?<\/span>/, '').replace(/<span><b>Required<\/b> –<\/span>/, '').replace(/<div class="card facts"><\/div>\n/, '');
    if (!hasCoords(out)) out = out.replace(/(– WoW Forever quest guide), map &amp; coordinates/g, '$1');
    out = moreQuests(out, file);
    const d = ent(questDesc(out));
    out = out.replace(/name="description" content="[^"]*"/, () => `name="description" content="${d}"`)
             .replace(/og:description" content="[^"]*"/, () => `og:description" content="${d}"`);
  }
  if (kind === 'zone') out = zoneFix(out);
  out = out.replace(/<footer>Data from/, '<footer><a href="https://www.chriswhippit.com/">chriswhippit.com</a> · Data from');
  if (out !== html) { fs.writeFileSync(file, out); n++; }
}
readZones();
for (const dir of ['quest', 'npc', 'beast', 'zone']) {
  const d = path.join(root, dir);
  for (const f of fs.readdirSync(d)) if (f.endsWith('.html')) patch(path.join(d, f), dir);
}
patch(path.join(root, 'guide.html'), 'guide');
const today = new Date().toISOString().slice(0, 10);
const sm = path.join(root, 'sitemap.xml');
if (n && fs.existsSync(sm)) fs.writeFileSync(sm, fs.readFileSync(sm, 'utf8').replace(/<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/g, `<lastmod>${today}</lastmod>`));
console.log('ah-seo: ' + n + ' sidor ändrade' + (n ? ', sitemap lastmod ' + today : ''));
