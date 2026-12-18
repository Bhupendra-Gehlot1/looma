/**
 * The page types ("layouts") an editor can pick, with generic names. One entry per type: what the
 * collection is called in the editor and the fields it has. The public pages (src/pages/Public) and
 * the content repository's validator (looma-templates/scripts/validate-pages.mjs) know the same
 * `layout` values and list names: change them in all three places together.
 *
 * Every layout has a title and a page name (slug). `list` is the repeating part, when there is one.
 */
type Field = Record<string, unknown>;

const https = ['^https://', 'Must start with https://'];
const text = (label: string, name: string, extra: Field = {}): Field => ({
  label,
  name,
  widget: 'string',
  ...extra,
});
const longText = (label: string, name: string, extra: Field = {}): Field => ({
  label,
  name,
  widget: 'text',
  ...extra,
});
const address = (label: string, name: string, extra: Field = {}): Field =>
  text(label, name, { pattern: https, hint: 'A https address.', ...extra });

export interface LayoutDef {
  layout: string;
  /** Collection name in the editor (prefixed `my-` for a person's own folder). */
  name: string;
  label: string;
  singular: string;
  /** Markdown text above the list (or the whole page, for the text layout). */
  body?: boolean;
  list?: { name: string; label: string; summary: string; fields: Field[] };
}

export const LAYOUTS: LayoutDef[] = [
  { layout: 'article', name: 'pages', label: 'text pages', singular: 'text page', body: true },
  {
    layout: 'table',
    name: 'tables',
    label: 'table pages',
    singular: 'table page',
    body: true,
    list: {
      name: 'rows',
      label: 'Rows',
      summary: '{{fields.cells}}',
      fields: [
        {
          label: 'Cells',
          name: 'cells',
          widget: 'list',
          field: text('Cell', 'cell'),
          hint: 'One value per column, in the same order as the column names.',
        },
      ],
    },
  },
  {
    layout: 'gallery',
    name: 'galleries',
    label: 'image galleries',
    singular: 'image gallery',
    body: true,
    list: {
      name: 'images',
      label: 'Images',
      summary: '{{fields.caption}}',
      fields: [
        address('Image address', 'image'),
        text('Caption', 'caption', { required: false }),
        text('Description for screen readers', 'alt', { required: false }),
      ],
    },
  },
  {
    layout: 'sections',
    name: 'sections',
    label: 'image and text pages',
    singular: 'image and text page',
    list: {
      name: 'sections',
      label: 'Sections',
      summary: '{{fields.heading}}',
      fields: [
        text('Heading', 'heading'),
        longText('Text', 'text'),
        address('Image address', 'image', { required: false }),
        {
          label: 'Image side',
          name: 'side',
          widget: 'select',
          options: ['left', 'right'],
          default: 'left',
        },
      ],
    },
  },
  {
    layout: 'cards',
    name: 'cards',
    label: 'card pages',
    singular: 'card page',
    body: true,
    list: {
      name: 'cards',
      label: 'Cards',
      summary: '{{fields.title}}',
      fields: [
        text('Title', 'title'),
        longText('Text', 'text', { required: false }),
        address('Image address', 'image', { required: false }),
        address('Link address', 'url', { required: false }),
      ],
    },
  },
  {
    layout: 'people',
    name: 'humans',
    label: 'people pages',
    singular: 'people page',
    list: {
      name: 'people',
      label: 'People',
      summary: '{{fields.name}}, {{fields.role}}',
      fields: [
        text('Name', 'name'),
        text('Role', 'role'),
        longText('Quote', 'quote', { required: false }),
        address('Photo address', 'image', {
          required: false,
          hint: 'A https address, 720 by 512 pixels.',
        }),
      ],
    },
  },
  {
    layout: 'faq',
    name: 'faq',
    label: 'FAQ pages',
    singular: 'FAQ page',
    list: {
      name: 'faqs',
      label: 'Questions',
      summary: '{{fields.question}}',
      fields: [text('Question', 'question'), longText('Answer', 'answer')],
    },
  },
  {
    layout: 'steps',
    name: 'steps',
    label: 'step-by-step guides',
    singular: 'step-by-step guide',
    body: true,
    list: {
      name: 'steps',
      label: 'Steps',
      summary: '{{fields.title}}',
      fields: [
        text('Title', 'title'),
        longText('Details', 'text', { required: false }),
        address('Image address', 'image', { required: false }),
      ],
    },
  },
  {
    layout: 'timeline',
    name: 'timelines',
    label: 'timelines',
    singular: 'timeline',
    list: {
      name: 'events',
      label: 'Events',
      summary: '{{fields.date}} · {{fields.title}}',
      fields: [
        text('Date', 'date', { hint: 'Like 2026-12-19 or Q4 2026.' }),
        text('Title', 'title'),
        longText('Details', 'text', { required: false }),
      ],
    },
  },
  {
    layout: 'changelog',
    name: 'changelog',
    label: 'changelogs',
    singular: 'changelog',
    list: {
      name: 'releases',
      label: 'Releases',
      summary: '{{fields.version}} · {{fields.date}}',
      fields: [
        text('Version', 'version', { hint: 'Like 1.4.0 or October update.' }),
        text('Date', 'date', { required: false, hint: 'Like 2026-12-19.' }),
        longText('What changed', 'notes', { hint: 'One change per line.' }),
      ],
    },
  },
  {
    layout: 'checklist',
    name: 'checklists',
    label: 'checklists',
    singular: 'checklist',
    body: true,
    list: {
      name: 'items',
      label: 'Items',
      summary: '{{fields.text}}',
      fields: [
        text('Item', 'text'),
        { label: 'Done', name: 'done', widget: 'boolean', default: false, required: false },
      ],
    },
  },
  {
    layout: 'quotes',
    name: 'quotes',
    label: 'quote pages',
    singular: 'quote page',
    list: {
      name: 'quotes',
      label: 'Quotes',
      summary: '{{fields.author}}',
      fields: [
        longText('Quote', 'text'),
        text('Author', 'author', { required: false }),
        text('Role or source', 'role', { required: false }),
      ],
    },
  },
  {
    layout: 'stats',
    name: 'stats',
    label: 'number highlights',
    singular: 'number highlights page',
    body: true,
    list: {
      name: 'stats',
      label: 'Numbers',
      summary: '{{fields.value}} {{fields.label}}',
      fields: [text('Number', 'value', { hint: 'Like 12k or 99.9%.' }), text('Label', 'label')],
    },
  },
  {
    layout: 'links',
    name: 'links',
    label: 'link lists',
    singular: 'link list',
    body: true,
    list: {
      name: 'links',
      label: 'Links',
      summary: '{{fields.label}}',
      fields: [
        text('Label', 'label'),
        address('Address', 'url'),
        text('Description', 'description', { required: false }),
      ],
    },
  },
  {
    layout: 'contact',
    name: 'contacts',
    label: 'contact pages',
    singular: 'contact page',
    body: true,
    list: {
      name: 'contacts',
      label: 'Ways to reach us',
      summary: '{{fields.label}}',
      fields: [
        text('Label', 'label', { hint: 'Like Email or Office.' }),
        text('Value', 'value'),
        address('Link address', 'url', { required: false }),
      ],
    },
  },
];
