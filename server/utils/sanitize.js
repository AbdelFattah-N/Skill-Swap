const sanitizeHtml = require('sanitize-html');

/**
 * Strip all HTML tags/attributes without HTML-encoding stored text
 * (React escapes text on render, so characters like &, <3, and quotes stay intact).
 */
const sanitizeText = (value) => {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return '';

  const stripped = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  });

  return stripped
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
};

module.exports = { sanitizeText };
