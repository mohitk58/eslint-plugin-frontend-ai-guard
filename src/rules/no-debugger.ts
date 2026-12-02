import type { Rule } from "eslint";

const noDebugger: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow debugger statements in frontend source code",
    },
    schema: [],
    messages: {
      unexpectedDebugger:
        "Unexpected debugger statement. Remove it before shipping production code.",
    },
  },

  create(context) {
    return {
      DebuggerStatement(node) {
        context.report({
          node,
          messageId: "unexpectedDebugger",
        });
      },
    };
  },
};

export default noDebugger;
