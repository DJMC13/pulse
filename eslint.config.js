import js from '@eslint/js'
import globals from 'globals'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'

const unusedVars = ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_' }]

export default [
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { react },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
      'react/prop-types': 'off',
      'no-unused-vars': unusedVars,
    },
  },
  { files: ['src/**/*.{js,jsx}'], ...reactHooks.configs.flat.recommended },
  {
    files: ['api/**/*.js', 'scripts/**/*.js', '*.js'],
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': unusedVars },
  },
]
