import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { handle } from "./worker/game.mjs";
const db = new DatabaseSync(process.env.GAME_DB || "milk67.db");
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000");
if (
  !db.prepare("select name from sqlite_master where name='front_state'").get()
) {
  db.exec(
    readFileSync(
      "drizzle/" + readdirSync("drizzle").find((x) => x.endsWith(".sql")),
      "utf8",
    ),
  );
}
const api = {
  prepare(q) {
    const st = db.prepare(q);
    return {
      bind(...args) {
        return {
          all() {
            return { results: st.all(...args) };
          },
          run() {
            return st.run(...args);
          },
        };
      },
    };
  },
  batch(ops) {
    db.exec("BEGIN IMMEDIATE");
    try {
      let results = ops.map((x) => x.run());
      db.exec("COMMIT");
      return results;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  },
};
const types = {
  html: "text/html;charset=UTF-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css;charset=utf-8",
  json: "application/json",
  mp3: "audio/mpeg",
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/game") {
      let body = "";
      for await (let x of req) {
        body += x;
        if (body.length > 2000) throw Error("bad body");
      }
      const r = await handle(
        new Request(url, {
          headers: req.headers,
          method: req.method,
          body: req.method === "GET" ? undefined : body,
        }),
        api,
      );
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(await r.text());
      return;
    }
    const f = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!/^\/[a-z0-9_.-]+$/.test(f) || !types[f.split(".").pop()])
      throw Error("bad path");
    const buf = readFileSync("public" + f);
    res.writeHead(200, {
      "Content-Type": types[f.split(".").pop()],
      "Cache-Control": "no-cache",
    });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(Number(process.env.PORT || 6767), "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + (process.env.PORT || 6767)),
);
