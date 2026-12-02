import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import noUnsafeTargetBlank from "../src/rules/no-unsafe-target-blank.js";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    parserOptions: {
      ecmaFeatures: {
        jsx: true,
      },
    },
  },
});

describe("no-unsafe-target-blank", () => {
  it("should detect unsafe target blank links", () => {
    ruleTester.run("no-unsafe-target-blank", noUnsafeTargetBlank, {
      valid: [
        '<a href="https://example.com">Open website</a>',

        '<a href="https://example.com" target="_self">Open website</a>',

        '<a href="https://example.com" target="_blank" rel="noopener">Open website</a>',

        '<a href="https://example.com" target="_blank" rel="noreferrer">Open website</a>',

        '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Open website</a>',

        '<button target="_blank">Click</button>',
      ],

      invalid: [
        {
          code: '<a href="https://example.com" target="_blank">Open website</a>',
          errors: [{ messageId: "unsafeTargetBlank" }],
        },
        {
          code: '<a href="https://example.com" target="_blank" rel="nofollow">Open website</a>',
          errors: [{ messageId: "unsafeTargetBlank" }],
        },
        {
          code: '<a href="https://example.com" target={"_blank"}>Open website</a>',
          errors: [{ messageId: "unsafeTargetBlank" }],
        },
      ],
    });
  });
});
