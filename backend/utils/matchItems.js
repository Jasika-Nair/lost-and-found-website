// Suggests possible matches only. It never approves or resolves anything.
const STOP = new Set(['the', 'and', 'with', 'for', 'a', 'an', 'of', 'in', 'my']);

const words = (text = '') =>
  new Set(String(text).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)));

const overlap = (a, b) => [...words(a)].filter((w) => words(b).has(w));
const same = (a, b) => Boolean(a && b) && a.trim().toLowerCase() === b.trim().toLowerCase();

// `report` and `item` are normalised to: name, category, colour, brand, location, date
function score(report, item) {
  let points = 0;
  const reasons = [];
  const add = (n, why) => { points += n; reasons.push(why); };

  const nameHits = overlap(report.name, item.name);
  if (nameHits.length) add(Math.min(30, nameHits.length * 20), `name: ${nameHits.join(', ')}`);
  if (report.category === item.category) add(25, 'same category');
  if (same(report.colour, item.colour)) add(15, 'same colour');
  if (same(report.brand, item.brand)) add(15, 'same brand');
  if (overlap(report.location, item.location).length) add(10, 'similar location');
  const days = Math.abs(new Date(report.date) - new Date(item.date)) / 86400000;
  if (days <= 7) add(5, 'close dates');

  return { score: Math.min(points, 100), reasons };
}

const fromLost = (r) => ({ name: r.itemName, category: r.category, colour: r.colour, brand: r.brand, location: r.lastSeenLocation, date: r.lastSeenDate });
const fromFound = (r) => ({ name: r.itemName, category: r.category, colour: r.colour, brand: '', location: r.foundLocation, date: r.foundDate });
const fromItem = (i) => ({ name: i.name, category: i.category, colour: i.colour, brand: i.brand, location: i.foundLocation, date: i.foundDate });

function rank(target, items, min = 40, top = 5) {
  return items
    .map((item) => ({ item, ...score(target, fromItem(item)) }))
    .filter((m) => m.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, top);
}

module.exports = { score, rank, fromLost, fromFound, fromItem };
