import { readFileSync, readdirSync } from 'node:fs';
import { locales, validateRegistry } from '../src/i18n/locales.mjs';
import { validateMessages } from '../src/i18n/validate.mjs';
import { validateConceptCopy } from '../src/lib/concept-artwork.mjs';

validateRegistry();
const directory = new URL('../src/i18n/messages/', import.meta.url);
const files = readdirSync(directory).filter(file => file.endsWith('.json')).sort();
const expected = locales.map(locale => `${locale.code}.json`).sort();
if (JSON.stringify(files) !== JSON.stringify(expected)) throw new Error('Message files must match the published locale registry');
const read = code => {
  const raw = readFileSync(new URL(`${code}.json`, directory), 'utf8');
  if (raw.length > 500000) throw new Error('Translation file exceeds size limit');
  return JSON.parse(raw);
};
const reference = read('en');
for (const locale of locales) {
  const content = read(locale.code);
  validateMessages(reference, content, locale.code);
  validateConceptCopy(content.conceptArtwork);
}
console.log(`Validated complete translations: ${locales.map(locale => locale.code).join(', ')}`);
