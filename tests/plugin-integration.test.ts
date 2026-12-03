import { describe, it, expect } from "vitest";
import { Linter } from "eslint";
import plugin from "../src/index.js";

describe("frontend-ai-guard plugin integration", () => {
  const linter = new Linter();

  it("should detect hardcoded API URLs through plugin registration", () => {
    const messages = linter.verify('fetch("https://api.example.com/users");', [
      {
        plugins: {
          "frontend-ai-guard": plugin,
        },
        rules: {
          "frontend-ai-guard/no-hardcoded-api-url": "error",
        },
      },
    ]);

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("hardcodedUrl");
  });

  it("should allow safe URLs through plugin registration", () => {
    const messages = linter.verify('fetch("/api/users");', [
      {
        plugins: {
          "frontend-ai-guard": plugin,
        },
        rules: {
          "frontend-ai-guard/no-hardcoded-api-url": "error",
        },
      },
    ]);

    expect(messages).toHaveLength(0);
  });

  it("should detect console.log through plugin registration", () => {
    const messages = linter.verify('console.log("Debug message");', [
      {
        plugins: {
          "frontend-ai-guard": plugin,
        },
        rules: {
          "frontend-ai-guard/no-console-log": "error",
        },
      },
    ]);

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("unexpectedConsoleLog");
  });

  it("should allow console.error through plugin registration", () => {
    const messages = linter.verify('console.error("API failed");', [
      {
        plugins: {
          "frontend-ai-guard": plugin,
        },
        rules: {
          "frontend-ai-guard/no-console-log": "error",
        },
      },
    ]);

    expect(messages).toHaveLength(0);
  });

  it("should detect debugger through plugin registration", () => {
    const messages = linter.verify("function fetchUsers() { debugger; }", [
      {
        plugins: {
          "frontend-ai-guard": plugin,
        },
        rules: {
          "frontend-ai-guard/no-debugger": "error",
        },
      },
    ]);

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("unexpectedDebugger");
  });

  it("should allow code without debugger through plugin registration", () => {
    const messages = linter.verify(
      'function fetchUsers() { return fetch("/api/users"); }',
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          rules: {
            "frontend-ai-guard/no-debugger": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(0);
  });

  it("should detect unsafe target blank links through plugin registration", () => {
    const messages = linter.verify(
      '<a href="https://example.com" target="_blank">Open</a>',
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          languageOptions: {
            parserOptions: {
              ecmaFeatures: {
                jsx: true,
              },
            },
          },
          rules: {
            "frontend-ai-guard/no-unsafe-target-blank": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("unsafeTargetBlank");
  });

  it("should allow safe target blank links through plugin registration", () => {
    const messages = linter.verify(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Open</a>',
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          languageOptions: {
            parserOptions: {
              ecmaFeatures: {
                jsx: true,
              },
            },
          },
          rules: {
            "frontend-ai-guard/no-unsafe-target-blank": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(0);
  });

  it("should detect missing list keys through plugin registration", () => {
    const messages = linter.verify(
      "items.map((item) => <li>{item.name}</li>);",
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          languageOptions: {
            parserOptions: {
              ecmaFeatures: {
                jsx: true,
              },
            },
          },
          rules: {
            "frontend-ai-guard/require-stable-list-keys": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("missingKey");
  });

  it("should detect array index as list key through plugin registration", () => {
    const messages = linter.verify(
      "items.map((item, index) => <li key={index}>{item.name}</li>);",
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          languageOptions: {
            parserOptions: {
              ecmaFeatures: {
                jsx: true,
              },
            },
          },
          rules: {
            "frontend-ai-guard/require-stable-list-keys": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(1);
    expect(messages[0].messageId).toBe("unstableKey");
  });

  it("should allow stable list keys through plugin registration", () => {
    const messages = linter.verify(
      "items.map((item) => <li key={item.id}>{item.name}</li>);",
      [
        {
          plugins: {
            "frontend-ai-guard": plugin,
          },
          languageOptions: {
            parserOptions: {
              ecmaFeatures: {
                jsx: true,
              },
            },
          },
          rules: {
            "frontend-ai-guard/require-stable-list-keys": "error",
          },
        },
      ],
    );

    expect(messages).toHaveLength(0);
  });
});
