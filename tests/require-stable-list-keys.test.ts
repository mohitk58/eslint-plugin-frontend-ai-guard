import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import requireStableListKeys from "../src/rules/require-stable-list-keys.js";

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

describe("require-stable-list-keys", () => {
  it("should allow stable keys", () => {
    ruleTester.run("require-stable-list-keys", requireStableListKeys, {
      valid: [
        // Direct property
        "items.map(item => <li key={item.id}>{item.name}</li>)",

        // Nested property
        "items.map(item => <li key={item.user.id}>{item.name}</li>)",

        // Function expression
        "items.map(function(item) { return <li key={item.id}>{item.name}</li>; })",

        // Index parameter exists but is not used as key
        "items.map((item, index) => <li key={item.id}>{item.name}</li>)",

        // JSX outside map
        "function App() { return <div><h1>Hello</h1></div>; }",

        // Keyed React fragment
        "items.map(item => <React.Fragment key={item.id}><li>{item.name}</li></React.Fragment>)",

        // Computed stable property access
        'items.map((item, index) => <li key={item["id"]} />)',
      ],
      invalid: [
        {
          // Missing key
          code: "items.map(item => <li>{item.name}</li>)",
          errors: [{ messageId: "missingKey" }],
        },
        {
          // Index used as key
          code: "items.map((item, index) => <li key={index}>{item.name}</li>)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          // Index alias
          code: "items.map((item, i) => <li key={i}>{item.name}</li>)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          // Conditional JSX return
          code: "items.map(item => item.active ? <li>{item.name}</li> : null)",
          errors: [{ messageId: "missingKey" }],
        },
        {
          // Unkeyed React fragment
          code: "items.map(item => <><li>{item.name}</li></>)",
          errors: [{ messageId: "missingKey" }],
        },
        {
          code: `
            items.map((item) => {
              if (item.active) {
                return <li>{item.name}</li>;
              }

              return <span>{item.name}</span>;
            })
          `,
          errors: [{ messageId: "missingKey" }, { messageId: "missingKey" }],
        },
        {
          code: `
    items.map((item) => {
      switch (item.type) {
        case "user":
          return <li>{item.name}</li>;
        case "admin":
          return <span>{item.name}</span>;
        default:
          return <div>{item.name}</div>;
      }
    })
  `,
          errors: [
            { messageId: "missingKey" },
            { messageId: "missingKey" },
            { messageId: "missingKey" },
          ],
        },
        {
          code: `
    items.map((item) => {
      try {
        return <li>{item.name}</li>;
      } catch (error) {
        return <span>{item.name}</span>;
      }
    })
  `,
          errors: [{ messageId: "missingKey" }, { messageId: "missingKey" }],
        },
        {
          code: "items.map((item, index) => <li key={index + 1} />)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          code: "items.map((item, index) => <li key={index * 2} />)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          code: "items.map((item, index) => <li key={index ? item.id : item.name} />)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          code: "items.map((item, index) => <li key={getKey(index)} />)",
          errors: [{ messageId: "unstableKey" }],
        },
        {
          code: "items.map((item, index) => <li key={index.toString()} />)",
          errors: [{ messageId: "unstableKey" }],
        },
      ],
    });
  });
});
