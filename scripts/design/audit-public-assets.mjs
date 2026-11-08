// Read-only inventory. Declaring an alias or a manifest entry does not count as usage.
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "@typescript/typescript6";

const root = fileURLToPath(new URL("../../", import.meta.url));
const aliasFile = path.join(root, "src/config/storefront/assets.ts");

async function filesIn(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await filesIn(name)));
    else if (entry.isFile()) files.push(name);
  }
  return files;
}

function literal(node) {
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node))
    return literal(node.expression);
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken)
    return -literal(node.operand);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map((property) => {
        if (!ts.isPropertyAssignment(property)) throw Error("Unsupported asset declaration");
        return [property.name.text, literal(property.initializer)];
      }),
    );
  throw Error("Asset aliases must remain static literals");
}

function collectPaths(value) {
  if (typeof value === "string") return value.startsWith("/") ? [value] : [];
  if (!value || typeof value !== "object") return [];
  return Object.values(value).flatMap(collectPaths);
}

export async function auditPublicAssets() {
  const publicFiles = await filesIn(path.join(root, "public"));
  const urls = new Set(
    publicFiles.map(
      (file) => "/" + path.relative(path.join(root, "public"), file).replaceAll("\\", "/"),
    ),
  );
  const sourceFiles = (await filesIn(path.join(root, "src"))).filter((file) =>
    /\.(tsx?|css|json)$/.test(file),
  );
  const config = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
  if (config.error) throw Error("Cannot read TypeScript config");
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const program = ts.createProgram(
    sourceFiles.filter((file) => /\.tsx?$/.test(file)),
    parsed.options,
  );
  const checker = program.getTypeChecker();
  const aliasSource = program.getSourceFile(aliasFile);
  let aliases;
  function findAliases(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(aliasSource) === "storefrontAssets")
      aliases = literal(node.initializer);
    ts.forEachChild(node, findAliases);
  }
  findAliases(aliasSource);
  if (!aliases) throw Error("Missing storefront asset registry");
  const runtime = new Map(),
    tooling = new Map(),
    dynamic = [];
  const remember = (map, url, origin) => {
    const reasons = map.get(url) ?? new Set();
    reasons.add(origin);
    map.set(url, reasons);
  };
  const direct = (text, map, origin) => {
    const clean = text.replaceAll("\\", "/").split(/[?#]/)[0];
    const url = clean.includes("public/") ? "/" + clean.split("public/").at(-1) : clean;
    if (
      urls.has(url) ||
      /^\/(images|svg|fonts)\/.+\.(png|svg|ttf|woff2?|webp|jpe?g|avif)$/i.test(url)
    )
      remember(map, url, origin);
  };
  function typeKeys(node) {
    if (ts.isStringLiteralLike(node) || ts.isNumericLiteral(node)) return [node.text];
    const type = checker.getTypeAtLocation(node);
    const values = type.isUnion() ? type.types : [type];
    return values.every((value) => value.isStringLiteral() || value.isNumberLiteral())
      ? values.map((value) => String(value.value))
      : null;
  }
  function chain(node, bindings) {
    if (ts.isIdentifier(node)) return bindings.has(node.text) ? [] : undefined;
    if (ts.isPropertyAccessExpression(node)) {
      const before = chain(node.expression, bindings);
      return before && [...before, [node.name.text]];
    }
    if (ts.isElementAccessExpression(node)) {
      const before = chain(node.expression, bindings);
      return before && [...before, typeKeys(node.argumentExpression)];
    }
  }
  function select(value, selectors) {
    if (!selectors.length) return collectPaths(value);
    if (!value || typeof value !== "object") return [];
    const [keys, ...rest] = selectors;
    return (keys ?? Object.keys(value)).flatMap((key) => select(value[key], rest));
  }
  function inType(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (ts.isTypeNode(parent)) return true;
      if (ts.isStatement(parent)) return false;
    }
    return false;
  }
  function inspect(source, map, isRuntime) {
    const origin = path.relative(root, source.fileName).replaceAll("\\", "/");
    const bindings = new Set();
    for (const statement of source.statements) {
      if (
        !ts.isImportDeclaration(statement) ||
        (!statement.moduleSpecifier.text.endsWith("/assets") &&
          statement.moduleSpecifier.text !== "./assets")
      )
        continue;
      const imports = statement.importClause?.namedBindings;
      if (imports && ts.isNamedImports(imports))
        imports.elements.forEach((entry) => {
          if ((entry.propertyName ?? entry.name).text === "storefrontAssets")
            bindings.add(entry.name.text);
        });
    }
    function visit(node) {
      if (ts.isStringLiteralLike(node) && !inType(node)) direct(node.text, map, origin);
      if (ts.isTemplateExpression(node)) {
        const text =
          node.head.text + node.templateSpans.map((span) => "*" + span.literal.text).join("");
        const clean = text.split(/[?#]/)[0].replace(/^.*?public\//, "/");
        if (/^\/(images|svg|fonts)\//.test(clean)) {
          const pattern = new RegExp(
            "^" +
              clean
                .split("*")
                .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
                .join(".*") +
              "$",
          );
          for (const url of urls) if (pattern.test(url)) remember(map, url, origin);
        }
      }
      if (
        isRuntime &&
        (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) &&
        !inType(node)
      ) {
        const parent = node.parent;
        if (!(
          (ts.isPropertyAccessExpression(parent) || ts.isElementAccessExpression(parent)) &&
          parent.expression === node
        )) {
          const selectors = chain(node, bindings);
          if (selectors) {
            if (selectors.some((keys) => keys === null))
              dynamic.push({ file: origin, expression: node.getText(source) });
            select(aliases, selectors).forEach((url) => remember(map, url, origin));
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  for (const file of sourceFiles) {
    if (file === aliasFile) continue;
    if (/\.tsx?$/.test(file)) inspect(program.getSourceFile(file), runtime, true);
    else if (file.endsWith(".css")) {
      const text = await readFile(file, "utf8");
      for (const match of text.matchAll(/url\(\s*["']?([^\s)"']+)/g))
        direct(match[1], runtime, path.relative(root, file));
    } else
      collectPaths(JSON.parse(await readFile(file, "utf8"))).forEach((url) =>
        direct(url, runtime, path.relative(root, file)),
      );
  }
  // Retain source assets consumed by the design import pipeline, not every manifest entry.
  for (const file of await filesIn(path.join(root, "scripts/design"))) {
    if (
      !file.endsWith(".mjs") ||
      /(?:audit-public-assets|check-storefront-assets)\.mjs$/.test(file)
    )
      continue;
    inspect(
      ts.createSourceFile(
        file,
        await readFile(file, "utf8"),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.JS,
      ),
      tooling,
      false,
    );
  }
  const rows = [];
  for (const file of publicFiles) {
    const url = "/" + path.relative(path.join(root, "public"), file).replaceAll("\\", "/");
    const bytes = await readFile(file);
    const fontProvenance =
      /\/fonts\/.*\/(OFL\.txt|LICENSE\.txt|METADATA\.pb)$/.test(url) &&
      [...runtime.keys()].some(
        (font) =>
          /\.(ttf|woff2?)$/.test(font) && path.posix.dirname(font) === path.posix.dirname(url),
      );
    rows.push({
      path: url,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
      status: runtime.has(url)
        ? "runtime"
        : tooling.has(url)
          ? "design-source"
          : fontProvenance
            ? "font-provenance"
            : "unused",
      references: [...(runtime.get(url) ?? tooling.get(url) ?? [])],
    });
  }
  const hashes = new Map();
  rows.forEach((row) => hashes.set(row.sha256, [...(hashes.get(row.sha256) ?? []), row.path]));
  return {
    files: rows.length,
    bytes: rows.reduce((sum, row) => sum + row.bytes, 0),
    dynamicAccesses: dynamic,
    duplicates: [...hashes.values()].filter((group) => group.length > 1),
    missingReferences: [
      ...new Set([...runtime.keys(), ...tooling.keys(), ...collectPaths(aliases)]),
    ].filter((url) => !urls.has(url)),
    assets: rows.sort((a, b) => b.bytes - a.bytes),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await auditPublicAssets(), null, 2));
}
