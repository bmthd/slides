import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Deck = { dir: string; file: string };

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const ignored = new Set(["node_modules", "dist", "scripts", ".git", ".github", ".vscode", ".cloudflare"]);
// Built and reachable by path, but not listed on the index page.
const unlisted = new Set(["template"]);

rmSync(dist, { recursive: true, force: true });

const files = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !ignored.has(entry.name))
  .flatMap((dir) => readdirSync(join(root, dir.name)).map((file) => ({ dir: dir.name, file })));

const frontMatterOf = (source: string) => source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
const read = ({ dir, file }: Deck) => readFileSync(join(root, dir, file), "utf8");

const decks = files.filter((deck) => deck.file.endsWith(".md") && /^marp:\s*true\s*$/m.test(frontMatterOf(read(deck))));
const themes = files
  .filter((css) => css.file.endsWith(".css") && read(css).includes("@theme"))
  .map(({ dir, file }) => join(root, dir, file));

const duplicated = decks.find((deck, i) => decks.findIndex((other) => other.dir === deck.dir) !== i);
if (duplicated) throw new Error(`Only one Marp deck per directory is supported: ${duplicated.dir}`);

for (const { dir, file } of decks) {
  const outDir = join(dist, dir);
  cpSync(join(root, dir), outDir, { recursive: true, filter: (src) => !src.endsWith(".md") });
  execFileSync(
    join(root, "node_modules/.bin/marp"),
    [
      join(root, dir, file),
      "--html",
      "--no-stdin",
      "-o",
      join(outDir, "index.html"),
      ...themes.flatMap((theme) => ["--theme-set", theme]),
    ],
    { stdio: "inherit" },
  );
}

const titleOf = ({ dir, file }: Deck) => {
  const source = read({ dir, file });
  const frontMatter = frontMatterOf(source);
  const title = frontMatter.match(/^title:\s*(.+)$/m)?.[1];
  const heading = source.slice(frontMatter.length).match(/^#{1,2}\s+(.+)$/m)?.[1];
  return (title ?? heading ?? dir).trim();
};

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (char) => entities[char]!);

const origin = "https://slides.bmth.dev";

const listed = decks
  .filter((deck) => !unlisted.has(deck.dir))
  .map((deck) => {
    const pdf = readdirSync(join(root, deck.dir)).find((file) => file.endsWith(".pdf"));
    return { dir: deck.dir, title: titleOf(deck), path: `/${deck.dir}/`, pdfPath: pdf ? `/${deck.dir}/${pdf}` : undefined };
  })
  .sort((a, b) => b.dir.localeCompare(a.dir));

const items = listed
  .map(({ title, path, pdfPath }) => {
    const pdfLink = pdfPath ? ` <a class="pdf" href="${pdfPath}">PDF</a>` : "";
    return `      <li><a href="${path}">${escape(title)}</a>${pdfLink}</li>`;
  })
  .join("\n");

const api = {
  slides: listed.map(({ title, path, pdfPath }) => ({
    title,
    url: origin + path,
    ...(pdfPath && { pdf: origin + pdfPath }),
  })),
};

const page = (body: string) => `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>slides.bmth.dev</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; line-height: 1.8; }
      .pdf { font-size: 0.8em; color: #666; margin-left: 0.5em; }
    </style>
  </head>
  <body>
${body}
  </body>
</html>
`;

writeFileSync(join(dist, "index.html"), page(`    <h1>Slides</h1>\n    <ul>\n${items}\n    </ul>`));
mkdirSync(join(dist, "api"), { recursive: true });
writeFileSync(join(dist, "api/slides.json"), `${JSON.stringify(api, null, 2)}\n`);
writeFileSync(join(dist, "_headers"), "/api/*\n  Access-Control-Allow-Origin: *\n");
writeFileSync(join(dist, "404.html"), page(`    <h1>Not Found</h1>\n    <p><a href="/">一覧へ戻る</a></p>`));

console.log(`Built ${decks.length} decks into dist/`);
