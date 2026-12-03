import type { ESLint } from "eslint";

import noHardcodedApiUrl from "./rules/no-hardcoded-api-url.js";
import noConsoleLog from "./rules/no-console-log.js";
import noDebugger from "./rules/no-debugger.js";
import noUnsafeTargetBlank from "./rules/no-unsafe-target-blank.js";
import requireStableListKeys from "./rules/require-stable-list-keys.js";

const plugin = {
  meta: {
    name: "eslint-plugin-frontend-ai-guard",
    version: "1.0.0",
  },

  rules: {
    "no-hardcoded-api-url": noHardcodedApiUrl,
    "no-console-log": noConsoleLog,
    "no-debugger": noDebugger,
    "no-unsafe-target-blank": noUnsafeTargetBlank,
    "require-stable-list-keys": requireStableListKeys,
  },
} satisfies ESLint.Plugin;

export default plugin;
