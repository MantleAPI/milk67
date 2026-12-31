const cp = require("child_process"),
  fs = require("fs");
process.chdir(__dirname);
cp.execFileSync("curl", [
  "-fsSL",
  "--max-time",
  "25",
  "-o",
  "summary.json",
  "https://api.wpcy.net/world-geojson/v1/summary.json",
]);
const queue = require("./summary.json").countries;
fs.mkdirSync("world", { recursive: true });
let n = 0;
async function load() {
  while (queue.length) {
    const { shard, iso3 } = queue.shift();
    if (
      !/^[A-Z0-9-]+$/.test(iso3) ||
      !/^countries\/[A-Z0-9-]+\.json$/.test(shard)
    )
      continue;
    let f = "world/" + iso3 + ".json";

    for (const domain of ["net", "com"]) {
      let ok = await new Promise((done) =>
        cp.execFile(
          "curl",
          [
            "-sLf",
            "--max-time",
            "30",
            "-o",
            f + ".tmp",
            "https://api.wpcy." + domain + "/world-geojson/v1/" + shard,
          ],
          (e) => done(!e),
        ),
      );
      if (ok) {
        try {
          if (JSON.parse(fs.readFileSync(f + ".tmp")).geometry) {
            fs.renameSync(f + ".tmp", f);
            n++;
            break;
          }
        } catch {}
      }
    }
    if (!fs.existsSync(f)) throw new Error("Download failed " + iso3);
  }
}
Promise.all(Array.from({ length: 6 }, load)).then(() =>
  console.log("total", n),
);
