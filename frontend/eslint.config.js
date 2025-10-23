import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/'] },

  // Base configurations
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // React Hooks configuration
  reactHooks.configs.recommended,

  // Project-specific configuration
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      'react-refresh': reactRefresh,
    },
    rules: {
      // react-hooks rules are already included from reactHooks.configs.recommended
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // You can add or override other rules here
    },
  }
);