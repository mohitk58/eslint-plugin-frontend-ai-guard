# eslint-plugin-frontend-ai-guard

[![npm version](https://img.shields.io/npm/v/eslint-plugin-frontend-ai-guard.svg)](https://www.npmjs.com/package/eslint-plugin-frontend-ai-guard)
[![license](https://img.shields.io/npm/l/eslint-plugin-frontend-ai-guard.svg)](https://github.com/mohitk58/eslint-plugin-frontend-ai-guard/blob/main/LICENSE)

Production-readiness ESLint rules for AI-assisted frontend development.

AI coding tools can generate frontend code quickly, but generated code may introduce hardcoded API URLs and other maintainability or production-readiness issues.

`eslint-plugin-frontend-ai-guard` helps frontend developers identify these issues early through ESLint.

## Features

- Detect hardcoded API URLs.
- Allow relative API paths.
- Allow environment-based API configuration.
- Allow localhost URLs for local development.
- Avoid flagging ordinary website URLs.
- Support JavaScript and TypeScript source files.
- Compatible with ESLint flat configuration.
- Detect accidental `console.log()` statements.
- Detect accidental `debugger` statements.
- Detect unsafe links using `target="_blank"`.
- Require stable keys for JSX returned from `.map()` callbacks and flag keys that use the callback index.

## Installation

```bash
npm install -D eslint-plugin-frontend-ai-guard
```

ESLint 9 or later is required.

Node.js 18 or later is recommended.

## Quick start

Create or update `eslint.config.js`:

```js
import frontendAiGuard from "eslint-plugin-frontend-ai-guard";

export default [
  {
    plugins: {
      "frontend-ai-guard": frontendAiGuard,
    },
    rules: {
      "frontend-ai-guard/no-hardcoded-api-url": "error",
      "frontend-ai-guard/no-console-log": "error",
      "frontend-ai-guard/no-debugger": "error",
      "frontend-ai-guard/no-unsafe-target-blank": "error",
      "frontend-ai-guard/require-stable-list-keys": "error",
    },
  },
];
```

Then run ESLint:

```bash
npx eslint .
```

## Configuration

This plugin supports ESLint flat configuration.

Add the following to your `eslint.config.js`:

```js
import frontendAiGuard from "eslint-plugin-frontend-ai-guard";

export default [
  {
    plugins: {
      "frontend-ai-guard": frontendAiGuard,
    },
    rules: {
      "frontend-ai-guard/no-hardcoded-api-url": "error",
    },
  },
];
```

## Available Rules

| Rule                       | Description                                                  | Recommended |
| -------------------------- | ------------------------------------------------------------ | ----------- |
| `no-hardcoded-api-url`     | Detects hardcoded API URLs in frontend code.                 | Yes         |
| `no-console-log`           | Disallows `console.log()` statements.                        | Yes         |
| `no-debugger`              | Disallows `debugger` statements.                             | Yes         |
| `no-unsafe-target-blank`   | Requires safe `rel` attributes on links opened in a new tab. | Yes         |
| `require-stable-list-keys` | Requires stable keys for elements rendered by array maps.    | Yes         |

## Rule Documentation

### no-hardcoded-api-url

Prevents hardcoded API URLs in frontend source code.

**Incorrect:**

```js
fetch("https://api.example.com/users");

const API_URL = "https://backend.example.com";
```

**Correct:**

```js
fetch("/api/users");

const API_URL = import.meta.env.VITE_API_URL;
```

Local development URLs are also allowed:

```js
const API_URL = "http://localhost:3000/api";
```

Ordinary website URLs are not reported by the current hostname-based detection:

```js
const documentation = "https://react.dev";
```

**Detection limitation:** The current detection focuses on hostnames beginning with `api`, `backend`, or `graphql`. It does not identify every possible API endpoint. For example, `https://example.com/v1/users` is not currently detected.

### no-console-log

Prevents accidental `console.log()` statements from being shipped to production.

**Incorrect:**

```js
console.log("API response");

console.log(user);

function fetchUsers() {
  console.log("Fetching users...");
}
```

**Correct:**

```js
function fetchUsers() {
  return fetch("/api/users");
}
```

### no-debugger

Prevents accidental `debugger` statements from being shipped to production.

**Incorrect:**

```js
function fetchUsers() {
  debugger;

  return fetch("/api/users");
}
```

**Correct:**

```js
function fetchUsers() {
  return fetch("/api/users");
}
```

This rule detects `debugger` statements anywhere in frontend source code, including functions, conditional blocks, and loops.

### no-unsafe-target-blank

Requires links using `target="_blank"` to include a safe `rel` attribute.

**Incorrect:**

```jsx
<a href="https://example.com" target="_blank">
  Open website
</a>
```

**Correct:**

```jsx
<a href="https://example.com" target="_blank" rel="noopener noreferrer">
  Open website
</a>
```

This rule accepts either `noopener` or `noreferrer`.

`noopener` prevents the newly opened page from accessing the original page through `window.opener`. `noreferrer` also provides this protection while preventing the browser from sending referrer information.

**Detection limitation:** This rule currently checks static `target="_blank"` values on standard JSX anchor elements (`<a>`). Dynamic target values such as `target={linkTarget}` are not currently detected.

### require-stable-list-keys

Requires JSX elements returned from `.map()` callbacks to have a `key` prop. It also reports keys that use the callback's index parameter, since indexes can lead to incorrect component state when a list changes.

**Incorrect:**

```jsx
items.map((item, index) => <li key={index}>{item.name}</li>);

items.map((item) => <li>{item.name}</li>);
```

**Correct:**

```jsx
items.map((item) => <li key={item.id}>{item.name}</li>);
```

The rule checks JSX returned directly, through conditional expressions, or from nested return statements. It flags unkeyed fragments (`<>...</>`). Use a keyed `React.Fragment` when a list item needs to return multiple elements:

```jsx
items.map((item) => (
  <React.Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.definition}</dd>
  </React.Fragment>
));
```

## Why use this plugin?

AI-generated code should not automatically be considered production-ready.

This plugin aims to help developers:

- Catch common frontend code-quality issues.
- Reduce hardcoded configuration.
- Improve maintainability.
- Establish consistent frontend development practices.
- Add an additional layer of static analysis to AI-assisted workflows.

## Development

Clone the repository:

```bash
git clone https://github.com/mohitk58/eslint-plugin-frontend-ai-guard.git
cd eslint-plugin-frontend-ai-guard
```

Install dependencies:

```bash
npm install
```

Run tests:

```bash
npm test
```

Run TypeScript checks:

```bash
npm run typecheck
```

Build:

```bash
npm run build
```

## Publishing to npm

Before publishing, make sure you are logged in to npm and have publishing rights for the package:

```bash
npm login
npm whoami
```

Update the version using npm (this updates `package.json` and `package-lock.json`):

```bash
npm version patch
# Or: npm version minor
# Or: npm version major
```

Validate and publish:

```bash
npm run typecheck
npm test
npm run build
npm publish --access public
```

You can preview the files included in the npm package before publishing:

```bash
npm pack --dry-run
```

After publishing, verify the release:

```bash
npm view eslint-plugin-frontend-ai-guard version
npm view eslint-plugin-frontend-ai-guard dist-tags
npm info eslint-plugin-frontend-ai-guard
```

## Contributing

Contributions, issues, and feature requests are welcome.

Please open an issue or submit a pull request.

## License

MIT
