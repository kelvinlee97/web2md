import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'script' },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-regex-spaces': 'off',
      'no-undef': 'off',
      'no-unused-vars': ['error', { vars: 'local' }],
    },
  },
];
