import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + process.argv[2] + "/api/game";
const makeClient = async () => {
  let cookie, packet;
  const call = async (op, id, n = 1) => {
    const r = await fetch(url, {
      method: op ? "POST" : "GET",
      headers: {
        cookie: cookie || "",
        "Content-Type": "application/json",
        "X-67": "play",
      },
      body: op
        ? JSON.stringify({ op, id, n, z: packet?.p.z, rev: packet?.rev })
        : undefined,
    });
    if (r.headers.get("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    const d = await r.json();
    if (r.ok) packet = d;
    if (r.status >= 500) console.log(r.status, d);
    return { d, status: r.status };
  };
  await call("join", 2);
  return call;
};
const [a, b] = await Promise.all([makeClient(), makeClient()]);
const pre = (await b()).d.zones[2];
const r = await Promise.all([a("pack"), a("pack"), b("pack")]);
console.log(
  "concurrent pack",
  r.map((q) => q.status),
);
assert.equal(r.filter((q) => q.status === 200).length, 2);
assert.equal((await a()).d.p.gold, 12);
const rr = await Promise.all([a("give", 0, 10), b("give", 0, 11)]);
console.log(
  "concurrent give",
  rr.map((q) => q.status),
);
assert.equal(rr.filter((q) => q.status === 200).length, 2);
assert.equal((await a()).d.zones[2].gold, (pre.gold + 21) % 670);
assert.equal((await a()).d.p.gold, 2);
assert.equal((await b()).d.p.gold, 1);
await a("rare", 7);
await a("play", 7);
assert.equal((await b()).d.zones[2].u[7], pre.u[7] + 1);
assert.equal((await b("rare", 13)).status, 200);
await b("play", 13);
assert.equal((await a()).d.zones[2].six, (pre.six + 1) % 67);
console.log(
  "PASS: separate wallets, shared units, pooled gold, concurrent actions",
);
