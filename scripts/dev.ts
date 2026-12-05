import { spawn } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import { watch } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const ignored = ["node_modules", "dist", ".git", ".cloudflare"];

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

const reloadScript = `<script>new EventSource("/__reload").onmessage = () => location.reload();</script>`;
const clients = new Set<ServerResponse>();

const runBuild = () =>
  new Promise<boolean>((resolve) => {
    spawn(process.execPath, [join(root, "scripts/build.ts")], { cwd: root, stdio: "inherit" }).on("exit", (code) =>
      resolve(code === 0),
    );
  });

// Builds never overlap: changes made during a build trigger exactly one more build after it.
let building = false;
let pending = false;
const rebuild = async () => {
  if (building) {
    pending = true;
    return;
  }
  building = true;
  do {
    pending = false;
    if (await runBuild()) {
      for (const client of clients) client.write("data: reload\n\n");
    } else {
      console.error("Build failed; keeping the previous page.");
    }
  } while (pending);
  building = false;
};

const serve = async (pathname: string, res: ServerResponse) => {
  const file = normalize(join(dist, decodeURIComponent(pathname)));
  if (file !== dist && !file.startsWith(dist + sep)) return send(res, 403, ".txt", "Forbidden");
  const target = await stat(file)
    .then((info) => (info.isDirectory() ? join(file, "index.html") : file))
    .catch(() => undefined);
  const body = target && (await readFile(target).catch(() => undefined));
  if (body) return send(res, 200, extname(target), body);
  const notFound = await readFile(join(dist, "404.html")).catch(() => "Not Found");
  send(res, 404, ".html", notFound);
};

const send = (res: ServerResponse, status: number, ext: string, body: Buffer | string) => {
  const type = types[ext] ?? "application/octet-stream";
  const payload = ext === ".html" ? body.toString().replace("</body>", `${reloadScript}</body>`) : body;
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" }).end(payload);
};

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  if (pathname === "/__reload") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  serve(pathname, res);
});

await rebuild();

let timer: NodeJS.Timeout | undefined;
watch(root, { recursive: true }, (_event, filename) => {
  if (!filename || ignored.some((dir) => filename === dir || filename.startsWith(dir + sep))) return;
  clearTimeout(timer);
  timer = setTimeout(rebuild, 100);
});

const port = Number(process.env.PORT ?? 4173);
server.on("error", (error: NodeJS.ErrnoException) => {
  // The default port may be taken by another worktree's dev server; fall back to any free port.
  if (error.code === "EADDRINUSE" && !process.env.PORT) server.listen(0, "127.0.0.1");
  else throw error;
});
server.on("listening", () => {
  const address = server.address();
  if (address && typeof address === "object") console.log(`Dev server: http://127.0.0.1:${address.port}/`);
});
server.listen(port, "127.0.0.1");
