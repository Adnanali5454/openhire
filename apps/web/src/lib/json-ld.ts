/** Structured data for a script tag. Escaping `<` stops a job or post text from closing the tag early. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
