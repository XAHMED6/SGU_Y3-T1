/* Arabic-aware text normalization for search: unify ة/ه, ي/ى, hamza forms,
   strip diacritics/tatweel, fold Arabic-Indic digits, lowercase Latin.
   Applied to both the query and the indexed text, so «الذاكره» finds
   «الذاكرة» and "virtual memory" finds the English term in the شرح. */
export function normalizeSearch(s: string): string {
  return (s || '')
    .replace(/[ً-ٰٟ]/g, '')        // tanwin, harakat, superscript alef
    .replace(/ـ/g, '')                     // tatweel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export const searchTokens = (q: string): string[] =>
  normalizeSearch(q).split(' ').filter((t) => t.length > 1 || /[0-9a-z]/.test(t));
