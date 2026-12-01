#!/usr/bin/env node
/**
 * Minimal static-site build for the Huang Lab website.
 * No dependencies: edit src/partials or src/pages, then run `node build.mjs`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.join(root, "src", "pages");
const partialsDir = path.join(root, "src", "partials");

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const header = read("src/partials/header.html");
const footerTemplate = read("src/partials/footer.html");
const footer = footerTemplate.replace("{{YEAR}}", String(new Date().getFullYear()));

const pages = fs
  .readdirSync(pagesDir)
  .filter((file) => file.endsWith(".html"))
  .sort();

for (const file of pages) {
  const source = fs.readFileSync(path.join(pagesDir, file), "utf8");
  const pageId = source.match(/<body[^>]*data-page="([^"]+)"/)?.[1] || "";

  const activeHeader = pageId
    ? header.replace(
        new RegExp(`<a href="([^"]+)" data-nav="${pageId}"`, "g"),
        `<a class="is-active" aria-current="page" href="$1" data-nav="${pageId}"`
      )
    : header;

  const output = source
    .replace("<!-- @header -->", activeHeader)
    .replace("<!-- @footer -->", footer)
    .replaceAll("{{YEAR}}", String(new Date().getFullYear()));

  fs.writeFileSync(path.join(root, file), output);
  console.log(`built ${file}${pageId ? ` (${pageId})` : ""}`);
}

console.log(`\nDone — ${pages.length} pages built.`);
