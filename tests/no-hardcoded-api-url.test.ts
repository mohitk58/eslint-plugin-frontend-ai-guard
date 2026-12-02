import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import noHardcodedApiUrl from "../src/rules/no-hardcoded-api-url.js";

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
});

describe("no-hardcoded-api-url", () => {
  it("allows relative API URLs", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: ['const url = "/api/users";'],
      invalid: [],
    });
  });

  it("allows environment variables", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: ["const url = import.meta.env.VITE_API_URL;"],
      invalid: [],
    });
  });

  it("allows localhost URLs", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: [
        'const url = "http://localhost:3000/api";',
        'const url = "https://localhost/api";',
      ],
      invalid: [],
    });
  });

  it("allows ordinary website URLs", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: [
        'const url = "https://react.dev";',
        'const url = "https://github.com";',
        'const url = "https://example.com/documentation";',
      ],
      invalid: [],
    });
  });

  it("detects hardcoded API URLs", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: [],
      invalid: [
        {
          code: 'fetch("https://api.example.com/users");',
          errors: [{ messageId: "hardcodedUrl" }],
        },
        {
          code: 'fetch("https://backend.example.com/users");',
          errors: [{ messageId: "hardcodedUrl" }],
        },
        {
          code: 'fetch("https://graphql.example.com");',
          errors: [{ messageId: "hardcodedUrl" }],
        },
      ],
    });
  });

  it("detects API URLs inside template literals", () => {
    ruleTester.run("no-hardcoded-api-url", noHardcodedApiUrl, {
      valid: [],
      invalid: [
        {
          code: "const url = `https://api.example.com`;",
          errors: [{ messageId: "hardcodedUrl" }],
        },
        {
          code: "const url = `https://api.example.com/${userId}`;",
          errors: [{ messageId: "hardcodedUrl" }],
        },
      ],
    });
  });
});
