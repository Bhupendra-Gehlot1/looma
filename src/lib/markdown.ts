import DOMPurify from 'dompurify';
import { marked } from 'marked';

/** Tags the public site keeps too. Anything else, including scripts and styles, is dropped. */
const ALLOWED_TAGS = [
  'a',
  'blockquote',
  'br',
  'code',
  'del',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'img',
  'li',
  'ol',
  'p',
  'pre',
  'strong',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul',
];

// Images may only load over https from an absolute URL: no http, no protocol-relative
// `//host`, so a page author cannot make a reviewer's browser fetch from anywhere insecure.
DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
  if (data.attrName === 'src' && !/^https:\/\/[^/]/i.test(data.attrValue)) data.keepAttr = false;
});

/** Markdown to safe HTML for the editor's preview. Never inject `marked` output directly. */
export function renderMarkdown(source: string): string {
  const html = marked.parse(source, { async: false, gfm: true }) as string;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ['href', 'title', 'src', 'alt'],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|#|\/)/i,
  });
}
