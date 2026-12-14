import { locales, localizedPath, validateRegistry } from '../i18n/locales.mjs';

const fields = Object.freeze([
  'brandTitle', 'brandSubtitle', 'headingLine1', 'headingLine2', 'editorTitle',
  'commentModel', 'commentRead', 'commentWrite', 'commentParse', 'commentServe',
  'commentCurrent', 'progress', 'verified', 'footer',
]);

/** Build-only, flat text schema. Translations never select markup or files. */
export function validateConceptCopy(copy) {
  if (!copy || typeof copy !== 'object' || Array.isArray(copy)
    || Object.keys(copy).length !== fields.length
    || fields.some(field => !Object.hasOwn(copy, field))) {
    throw new Error('Concept artwork requires every registered text field');
  }
  for (const field of fields) {
    const value = copy[field];
    if (typeof value !== 'string' || !value.trim() || value.length > 160
      || !value.isWellFormed() || /[\u0000-\u001f\u007f]|\{\{|\}\}/u.test(value)) {
      throw new Error(`Invalid concept artwork text: ${field}`);
    }
  }
  return copy;
}

const xmlText = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character]);

/** The template is fixed repository content; placeholders only accept XML text. */
export function renderConceptArtwork(template, copy) {
  validateConceptCopy(copy);
  if (typeof template !== 'string' || template.length > 100000) throw new Error('Invalid concept template');
  const used = new Set();
  const result = template.replace(/\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g, (_, field) => {
    if (!fields.includes(field)) throw new Error('Unknown concept template placeholder');
    used.add(field);
    return xmlText(copy[field]);
  });
  if (used.size !== fields.length || /\{\{|\}\}/u.test(result)) {
    throw new Error('Unresolved concept template placeholders');
  }
  return result;
}

export function conceptRoutes(entries = locales) {
  validateRegistry(entries);
  return entries.map(({ code }) => ({ locale: code, filename: `dapu-concept.${code}.svg` }));
}

export function conceptImagePath(code, base = '/dapu-web/') {
  localizedPath(code, 'home', base); // Validate the registered locale and base together.
  return `${base}images/dapu-concept.${code}.svg`;
}
