import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/.turbo/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  // CommonJS files that run on Node, not in the browser bundle: the static-file
  // server, and the Tailwind/PostCSS configs (which must be .cjs because
  // apps/admin is an ESM package).
  {
    files: ['server.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        require: 'readonly',
        __dirname: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  // The shadcn primitives. Each of these files exports its component plus the
  // `cva` variant function beside it (`buttonVariants`, `badgeVariants`) — that
  // is upstream's shape, and components added later with `npx shadcn add`
  // import those functions by name, so dropping the export would break them.
  // The cost is losing fast-refresh on these twelve files, which is the right
  // trade: they change almost never, and the screens that do change keep it.
  {
    files: ['src/components/ui/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  prettier,
);
