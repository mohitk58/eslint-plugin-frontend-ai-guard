import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import noConsoleLog from "../src/rules/no-console-log.js";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
});

describe("no-console-log", () => {
  it("should detect console.log calls", () => {
    ruleTester.run("no-console-log", noConsoleLog, {
      valid: [
        'console.error("Something went wrong");',
        'console.warn("Warning");',
        'console.info("Information");',
        'const message = "console.log";',
      ],

      invalid: [
        {
          code: 'console.log("Hello");',
          errors: [{ messageId: "unexpectedConsoleLog" }],
        },
        {
          code: 'console.log("API response", response);',
          errors: [{ messageId: "unexpectedConsoleLog" }],
        },
        {
          code: 'console.log({ user: "Mohit" });',
          errors: [{ messageId: "unexpectedConsoleLog" }],
        },
      ],
    });
  });
});
