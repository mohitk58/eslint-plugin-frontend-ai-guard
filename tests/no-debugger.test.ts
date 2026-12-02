import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import noDebugger from "../src/rules/no-debugger.js";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
});

describe("no-debugger", () => {
  it("should detect debugger statements", () => {
    ruleTester.run("no-debugger", noDebugger, {
      valid: [
        'const message = "debugger";',
        'console.error("Something went wrong");',
        "function fetchUsers() { return fetch('/api/users'); }",
      ],

      invalid: [
        {
          code: "debugger;",
          errors: [{ messageId: "unexpectedDebugger" }],
        },
        {
          code: "function test() { debugger; }",
          errors: [{ messageId: "unexpectedDebugger" }],
        },
        {
          code: "if (error) { debugger; }",
          errors: [{ messageId: "unexpectedDebugger" }],
        },
        {
          code: "for (;;) { debugger; break; }",
          errors: [{ messageId: "unexpectedDebugger" }],
        },
      ],
    });
  });
});
