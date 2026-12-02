import type { Rule } from "eslint";

const noUnsafeTargetBlank: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description: "Require safe rel attributes on links opening in a new tab",
    },
    schema: [],
    messages: {
      unsafeTargetBlank:
        'Links with target="_blank" must include rel="noopener" or rel="noreferrer".',
    },
  },

  create(context) {
    return {
      JSXOpeningElement(node: any) {
        // Only inspect anchor elements.
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "a") {
          return;
        }

        const targetAttribute = node.attributes.find(
          (attribute: any) =>
            attribute.type === "JSXAttribute" &&
            attribute.name.type === "JSXIdentifier" &&
            attribute.name.name === "target",
        );

        if (!targetAttribute) {
          return;
        }

        const targetValue =
          targetAttribute.value?.type === "Literal" &&
          typeof targetAttribute.value.value === "string"
            ? targetAttribute.value.value
            : targetAttribute.value?.type === "JSXExpressionContainer" &&
                targetAttribute.value.expression.type === "Literal" &&
                typeof targetAttribute.value.expression.value === "string"
              ? targetAttribute.value.expression.value
              : null;

        if (targetValue !== "_blank") {
          return;
        }

        const relAttribute = node.attributes.find(
          (attribute: any) =>
            attribute.type === "JSXAttribute" &&
            attribute.name.type === "JSXIdentifier" &&
            attribute.name.name === "rel",
        );

        const relValue =
          relAttribute?.type === "JSXAttribute" &&
          relAttribute.value?.type === "Literal" &&
          typeof relAttribute.value.value === "string"
            ? relAttribute.value.value
            : relAttribute?.type === "JSXAttribute" &&
                relAttribute.value?.type === "JSXExpressionContainer" &&
                relAttribute.value.expression.type === "Literal" &&
                typeof relAttribute.value.expression.value === "string"
              ? relAttribute.value.expression.value
              : "";

        const relValues = relValue.split(/\s+/);

        if (
          !relValues.includes("noopener") &&
          !relValues.includes("noreferrer")
        ) {
          context.report({
            node: targetAttribute,
            messageId: "unsafeTargetBlank",
          });
        }
      },
    };
  },
};

export default noUnsafeTargetBlank;
