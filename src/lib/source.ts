// The text behind a page's hidden code. Build time only: it uses the file system.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

// The code without its comments, which explain things visitors should find for themselves.
// TypeScript's parser tells a comment from a "//" inside a string, a pattern or JSX text.
export function withoutComments(file: string, code: string): string {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  let out = "";
  let end = 0;
  const visit = (node: ts.Node) => {
    if (ts.isJSDoc(node) || (ts.isJsxExpression(node) && !node.expression)) return; // {/* a JSX comment */}
    const children = node.getChildren(tree);
    if (children.length) return children.forEach(visit);
    // JSX text owns all of its characters; anything else may have comments in front of it
    const start = node.kind === ts.SyntaxKind.JsxText ? node.pos : node.getStart(tree);
    if (start === node.end) return;
    if (start > end) out += " ";
    out += code.slice(start, node.end);
    end = node.end;
  };
  visit(tree);
  return out;
}

// `file` is relative to src/. Cut short so a page does not carry a whole program.
export function hiddenCode(file: string): string {
  const code = readFileSync(join(process.cwd(), "src", file), "utf8");
  return withoutComments(file, code).replace(/\s+/g, " ").slice(0, 6000);
}
