import {
  names,
  advance,
  readZone,
  newZone,
  newPlayer,
  move,
  GameError,
  ZERO,
} from "../public/rules.mjs";
const zoneKeys = names.map((_, i) => "z" + i);
const rowSql =
  "SELECT id,rev,value FROM front_state WHERE id IN (?,?,?,?,?,?,?,?)";
const changeSql =
  "INSERT INTO front_state(id,rev,value) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,rev=CASE WHEN front_state.rev=excluded.rev-1 THEN excluded.rev ELSE NULL END";
const reply = (body, status = 200, token = "", secure = true) => {
  const h = new Headers({
    "Content-Type": "application/json;charset=utf-8",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (token)
    h.set(
      "Set-Cookie",
      "milk67=" +
        token +
        "; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000" +
        (secure ? "; Secure" : ""),
    );
  return new Response(JSON.stringify(body), { status, headers: h });
};
export async function handle(request, db) {
  const post = request.method === "POST";
  if (!post && request.method !== "GET") return reply({}, 405);
  let input = {};
  if (post) {
    if (
      request.headers.get("X-67") !== "play" ||
      Number(request.headers.get("Content-Length")) > 1000
    )
      return reply({}, 403);
    try {
      input = await request.json();
    } catch {
      return reply({}, 400);
    }
    if (!input || typeof input.op !== "string") return reply({}, 400);
  }
  let token = request.headers
    .get("Cookie")
    ?.match(/(?:^|;\s*)milk67=([a-f0-9]{64})(?:;|$)/)?.[1];
  const gen = () => crypto.randomUUID().replaceAll("-", "");
  const key = token ? "p" + token : "-";
  for (let k = 0; k < 6; k++) {
    const { results } = await db
      .prepare(rowSql)
      .bind(...zoneKeys, key)
      .all();
    let index = Object.fromEntries(results.map((o) => [o.id, o])),
      t = Date.now();
    let row = index[key],
      p = row ? JSON.parse(row.value) : null;
    const zones = zoneKeys.map((id) =>
      advance(index[id] ? JSON.parse(index[id].value) : newZone(t), t),
    );
    let result = {},
      out = "",
      pid = key;
    if (post) {
      if (!p) {
        if (input.op !== "join")
          return reply({ error: "请先选择战区", expired: true }, 401);
        out = gen() + gen();
        pid = "p" + out;
        p = newPlayer(input.id);
      } else if (row.rev !== input.rev)
        return reply({ error: "状态已变化，已刷新，请再试一次" }, 409);
      if (input.op !== "join" && input.z !== p.z)
        return reply({ error: "战区已经切换" }, 409);
      try {
        result = move(p, zones[p.z], input, t);
      } catch (e) {
        if (e instanceof GameError) return reply({ error: e.message }, 400);
        throw e;
      }
      const save = (id, obj) =>
        db
          .prepare(changeSql)
          .bind(id, (index[id]?.rev ?? 0) + 1, JSON.stringify(obj));
      const ops = [save(pid, p)];
      if (input.op === "give" || input.op === "play")
        ops.push(save(zoneKeys[p.z], zones[p.z]));
      try {
        await db.batch(ops);
      } catch (e) {
        if (
          /NOT NULL constraint failed: front_state.rev|busy|locked/i.test(
            String(e),
          )
        ) {
          continue;
        }
        throw e;
      }
    }
    return reply(
      {
        now: t,
        end: ZERO,
        rev: (row?.rev || 0) + (post ? 1 : 0),
        p,
        zones: zones.map((a, i) => readZone(a, i, t)),
        ...result,
      },
      200,
      out,
      new URL(request.url).protocol === "https:",
    );
  }
  return reply({ error: "战区繁忙，请重试" }, 409);
}
