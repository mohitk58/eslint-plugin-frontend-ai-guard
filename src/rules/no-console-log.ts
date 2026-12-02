import type { Rule } from "eslint";

const noConsoleLog: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow console.log statements in frontend source code",
    },
    schema: [],
    messages: {
      unexpectedConsoleLog:
        "Unexpected console.log(). Remove it before shipping production code.",
    },
  },

  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;

        if (
          callee.type === "MemberExpression" &&
          !callee.computed &&
          callee.object.type === "Identifier" &&
          callee.object.name === "console" &&
          callee.property.type === "Identifier" &&
          callee.property.name === "log"
        ) {
          context.report({
            node,
            messageId: "unexpectedConsoleLog",
          });
        }
      },
    };
  },
};

export default noConsoleLog;
