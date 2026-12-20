// Checks the place names in other languages against the deck: node build/check-names.mjs
import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url)));
const deck = read('deck');
const ids = new Set(deck.map((card) => card.id));
let problems = 0;
const problem = (text) => { problems++; console.log(text); };
for (const lang of ['fr', 'es', 'de']) {
  const names = read(`names-${lang}`);
  for (const card of deck) {
    for (const field of ['name', 'cap', 'note']) {
      if (Boolean(card[field]) !== Boolean(names[card.id]?.[field])) problem(`${lang}: ${card.id} (${card.name}): ${field} is missing or left over`);
    }
  }
  for (const id of Object.keys(names)) if (!ids.has(id)) problem(`${lang}: ${id} isn't in the deck`);
}
console.log(problems ? `${problems} problems.` : 'No problems.');
process.exitCode = problems ? 1 : 0;
