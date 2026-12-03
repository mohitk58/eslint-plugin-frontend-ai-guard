import type { Rule } from "eslint";
import type * as ESTree from "estree";
import type { TSESTree } from "@typescript-eslint/types";

const requireStableListKeys: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require stable keys for JSX elements rendered inside array map callbacks",
    },
    schema: [],
    messages: {
      missingKey:
        "Missing key prop. Add a unique and stable key when rendering lists.",
      unstableKey:
        "Array index should not be used as a key. Use a stable identifier instead.",
    },
  },

  create(context) {
    const usesIndexAsKey = (
      expression: TSESTree.Expression,
      indexName: string,
    ): boolean => {
      if (expression.type === "Identifier" && expression.name === indexName) {
        return true;
      }

      if (
        expression.type === "BinaryExpression" &&
        expression.left.type !== "PrivateIdentifier"
      ) {
        return (
          usesIndexAsKey(expression.left, indexName) ||
          usesIndexAsKey(expression.right, indexName)
        );
      }

      if (expression.type === "ConditionalExpression") {
        return (
          usesIndexAsKey(expression.test, indexName) ||
          usesIndexAsKey(expression.consequent, indexName) ||
          usesIndexAsKey(expression.alternate, indexName)
        );
      }

      if (expression.type === "TemplateLiteral") {
        return expression.expressions.some(
          (item) => item.type === "Identifier" && item.name === indexName,
        );
      }

      if (expression.type === "CallExpression") {
        return (
          (expression.callee.type === "MemberExpression" &&
            usesIndexAsKey(expression.callee, indexName)) ||
          expression.arguments.some(
            (argument) =>
              argument.type !== "SpreadElement" &&
              usesIndexAsKey(argument, indexName),
          )
        );
      }

      if (expression.type === "MemberExpression") {
        return (
          usesIndexAsKey(expression.object, indexName) ||
          (expression.computed &&
            usesIndexAsKey(expression.property, indexName))
        );
      }

      return false;
    };
    return {
      CallExpression(node) {
        if (
          node.callee.type !== "MemberExpression" ||
          node.callee.property.type !== "Identifier" ||
          node.callee.property.name !== "map"
        ) {
          return;
        }

        const callback = node.arguments[0];

        if (
          !callback ||
          (callback.type !== "ArrowFunctionExpression" &&
            callback.type !== "FunctionExpression")
        ) {
          return;
        }

        const indexParam = callback.params[1];

        const indexName =
          indexParam?.type === "Identifier" ? indexParam.name : null;

        const inspectJSX = (
          jsxNode: TSESTree.JSXElement | TSESTree.JSXFragment,
        ) => {
          if (jsxNode.type === "JSXElement") {
            const keyAttribute = jsxNode.openingElement.attributes.find(
              (attribute) =>
                attribute.type === "JSXAttribute" &&
                attribute.name.type === "JSXIdentifier" &&
                attribute.name.name === "key",
            );

            if (!keyAttribute) {
              context.report({
                node: jsxNode,
                messageId: "missingKey",
              });
              return;
            }

            if (
              indexName &&
              keyAttribute.type === "JSXAttribute" &&
              keyAttribute.value?.type === "JSXExpressionContainer" &&
              keyAttribute.value.expression.type !== "JSXEmptyExpression" &&
              usesIndexAsKey(keyAttribute.value.expression, indexName)
            ) {
              context.report({
                node: keyAttribute,
                messageId: "unstableKey",
              });
            }

            return;
          }

          if (jsxNode.type === "JSXFragment") {
            context.report({
              node: jsxNode,
              messageId: "missingKey",
            });
          }
        };

        const inspectReturnedNode = (body: TSESTree.Expression): void => {
          switch (body.type) {
            case "JSXElement":
            case "JSXFragment":
              inspectJSX(body);
              break;

            case "ConditionalExpression":
              // Check both possible JSX return branches.
              inspectReturnedNode(body.consequent);
              inspectReturnedNode(body.alternate);
              break;

            case "LogicalExpression":
              // For patterns like condition && <li />.
              inspectReturnedNode(body.right);
              break;

            case "SequenceExpression": {
              // The last expression determines the returned value.
              const lastExpression = body.expressions.at(-1);

              if (lastExpression) {
                inspectReturnedNode(lastExpression);
              }
              break;
            }

            default:
              break;
          }
        };

        const inspectStatement = (statement: ESTree.Statement): void => {
          switch (statement.type) {
            case "ReturnStatement":
              if (statement.argument) {
                inspectReturnedNode(
                  statement.argument as unknown as TSESTree.Expression,
                );
              }
              break;

            case "BlockStatement":
              for (const child of statement.body) {
                inspectStatement(child);
              }
              break;

            case "IfStatement":
              inspectStatement(statement.consequent);

              if (statement.alternate) {
                inspectStatement(statement.alternate);
              }
              break;

            case "SwitchStatement":
              for (const switchCase of statement.cases) {
                for (const child of switchCase.consequent) {
                  inspectStatement(child);
                }
              }
              break;

            case "TryStatement":
              // Inspect the try block.
              inspectStatement(statement.block);

              // Inspect the catch block, if present.
              if (statement.handler) {
                inspectStatement(statement.handler.body);
              }

              // Inspect the finally block, if present.
              if (statement.finalizer) {
                inspectStatement(statement.finalizer);
              }
              break;

            default:
              break;
          }
        };

        if (callback.body.type === "BlockStatement") {
          for (const statement of callback.body.body) {
            inspectStatement(statement);
          }
        } else {
          inspectReturnedNode(callback.body as unknown as TSESTree.Expression);
        }
      },
    };
  },
};

export default requireStableListKeys;
