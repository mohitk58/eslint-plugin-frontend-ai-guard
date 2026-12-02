import type { Rule } from "eslint";

const API_URL_PATTERN =
  /^https?:\/\/(?:[^/]+\.)?(?:api|backend|graphql)(?:[./:-]|$)/i;

const noHardcodedApiUrl: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow hardcoded API URLs in frontend source code",
    },
    schema: [],
    messages: {
      hardcodedUrl:
        "Avoid hardcoded API URLs. Use an environment variable or centralized API configuration.",
    },
  },

  create(context) {
    const isApiUrl = (value: string) => API_URL_PATTERN.test(value.trim());

    return {
      Literal(node) {
        if (typeof node.value === "string" && isApiUrl(node.value)) {
          context.report({
            node,
            messageId: "hardcodedUrl",
          });
        }
      },

      TemplateLiteral(node) {
        const hasHardcodedUrl = node.quasis.some((quasi) =>
          isApiUrl(quasi.value.raw),
        );

        if (hasHardcodedUrl) {
          context.report({
            node,
            messageId: "hardcodedUrl",
          });
        }
      },
    };
  },
};

export default noHardcodedApiUrl;
