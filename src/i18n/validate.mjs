export function validateMessages(reference, translated, location = 'messages', depth = 0) {
  if (depth > 20) throw new Error(`Translation nesting exceeds limit: ${location}`);
  if (typeof reference === 'string') {
    if (typeof translated !== 'string' || !translated.trim()) throw new Error(`Missing translated text: ${location}`);
    return;
  }
  if (Array.isArray(reference)) {
    if (!Array.isArray(translated) || translated.length !== reference.length) throw new Error(`Translation list differs: ${location}`);
    reference.forEach((item, index) => validateMessages(item, translated[index], `${location}[${index}]`, depth + 1));
    return;
  }
  if (!reference || typeof reference !== 'object' || !translated || typeof translated !== 'object' || Array.isArray(translated)) {
    throw new Error(`Invalid translation value: ${location}`);
  }
  const expected = Object.keys(reference).sort();
  const actual = Object.keys(translated).sort();
  if (expected.length !== actual.length || expected.some((key, index) => key !== actual[index])) throw new Error(`Translation keys differ: ${location}`);
  for (const key of expected) validateMessages(reference[key], translated[key], `${location}.${key}`, depth + 1);
}
