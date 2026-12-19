import { LAYOUTS, type LayoutDef } from './layouts';

const API = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

/** Where guest pages and each person's own pages live in the content repository. */
const GUEST_DIR = 'content/pages';
const USERS_DIR = 'content/users';

/**
 * Every page is a file in a folder with front matter. Two page types share a folder and are
 * told apart by the hidden `layout` field (see layouts.ts).
 *
 * Collections named `my-*` are the signed-in person's own folder (`content/users/<username>`):
 * everyone gets those. The plain ones are the guest pages, visible to everyone, and only admins
 * can write them (looma-service refuses anyone else).
 *
 * The folders, the extension and the `layout` values are also what looma-service and
 * the public site rely on: change them in all places together.
 */
const slug = {
  label: 'Page name',
  name: 'slug',
  widget: 'string',
  required: false,
  pattern: [
    '^[a-z0-9]+(?:-[a-z0-9]+)*$',
    'Lowercase letters, numbers and dashes, like legal-privacy',
  ],
  hint: 'The address of the page, like legal-privacy. Only used when you create a page.',
} as const;

const body = {
  label: 'Content',
  name: 'body',
  widget: 'markdown',
  required: false,
  hint: 'Headings, lists, tables, links and images are written in Markdown. Images must be https addresses.',
};

function fieldsOf(def: LayoutDef) {
  const list = def.list;
  const table =
    def.layout === 'table'
      ? [
          {
            label: 'Column names',
            name: 'headers',
            widget: 'list',
            field: { label: 'Column', name: 'column', widget: 'string' },
            hint: 'The table header, left to right.',
          },
        ]
      : [];
  return [
    { label: 'Layout', name: 'layout', widget: 'hidden', default: def.layout },
    slug,
    { label: 'Title', name: 'title', widget: 'string' },
    ...(def.body ? [def.layout === 'article' ? { ...body, required: true } : body] : []),
    ...table,
    ...(list
      ? [
          {
            label: list.label,
            name: list.name,
            widget: 'list',
            summary: list.summary,
            fields: list.fields,
          },
        ]
      : []),
  ];
}

function collections(prefix: string, folder: string, labelPrefix: string) {
  return LAYOUTS.map((def) => ({
    name: `${prefix}${def.name}`,
    label: `${labelPrefix}${def.label}`,
    label_singular: def.singular,
    folder,
    extension: 'md',
    format: 'frontmatter',
    create: true,
    delete: false,
    slug: '{{fields.slug}}',
    identifier_field: 'title',
    summary: '{{title}}',
    filter: { field: 'layout', value: def.layout },
    fields: fieldsOf(def),
  }));
}

/** The editor's setup for this person: their own folder, plus the guest pages for admins. */
export function buildDecapConfig(me: { username: string; admin: boolean; guest?: boolean }) {
  return {
    load_config_file: false,
    backend: {
      name: 'proxy',
      proxy_url: `${API}/admin/decap`,
      branch: import.meta.env.VITE_PAGES_BASE_BRANCH ?? 'main',
    },
    publish_mode: 'editorial_workflow',
    // The editor cannot upload files (images are addresses), but Decap wants a folder.
    media_folder: 'content/media',
    site_url: '/',
    locale: 'en',
    collections: [
      // A guest has no folder of their own: they can only add guest pages.
      ...(me.guest ? [] : collections('my-', `${USERS_DIR}/${me.username}`, 'My ')),
      ...(me.admin || me.guest ? collections('', GUEST_DIR, 'Guest ') : []),
    ],
  };
}
