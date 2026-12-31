const fs = require("node:fs"),
  { topology } = require("topojson-server"),
  { merge } = require("topojson-client"),
  { presimplify, simplify } = require("topojson-simplify");
process.chdir(__dirname);
const sets = [
  "IDN MYS CYP IND CHN ISR PSE LBN SYR KOR PRK BTN OMN UZB KAZ TJK MNG RUS VNM KHM ARE GEO AZE TUR LAO KGZ ARM IRQ IRN QAT SAU PAK THA KWT TLS BRN MMR BGD AFG TKM JOR NPL YEM HKG PHL LKA TWN JPN SGP MDV BHR MAC -99 -99-168 -99-169 -99-170 -99-171 -99-172 -99-251 -99-257",
  "FRA UKR BLR LTU CZE DEU EST LVA NOR SWE FIN LUX BEL MKD ALB ESP DNK ROU HUN SVK POL IRL GBR GRC AUT ITA CHE NLD LIE SRB HRV SVN BGR SMR MCO AND MNE BIH PRT MDA GIB VAT ISL MLT JEY GGY IMN ALA FRO -99-64",
  "ETH SSD SOM KEN MWI TZA MAR ESH COG COD NAM ZAF LBY TUN ZMB SLE GIN LBR CAF SDN DJI ERI CIV MLI SEN NGA BEN AGO BWA ZWE TCD DZA MOZ SWZ BDI RWA UGA LSO CMR GAB NER BFA TGO GHA GNB EGY MRT GNQ GMB MDG ATF SYC SHN MUS COM STP CPV IOT -99-20 -99-174",
  "MAF SXM CRI NIC HTI DOM SLV GTM CUB HND USA CAN MEX BLZ PAN GRL CUW ABW BHS TCA SPM TTO GRD VCT BRB LCA DMA MSR ATG KNA VIR BLM PRI AIA VGB JAM CYM BMU -99-133 -99-252 -99-255 -99-256",
  "CHL BOL PER ARG SUR GUY BRA URY ECU COL PRY VEN SGS FLK -99-139 -99-173",
  "PNG AUS FJI NZL NCL PCN PYF KIR MHL UMI HMD NFK COK TON WLF WSM SLB TUV NRU FSM VUT NIU ASM PLW GUM MNP -99-228 -99-250 -99-254",
  "ATA",
].map((x) => x.split(" "));
const world = require("./summary.json").countries.map(({ iso3 }) => {
  const f = require("./world/" + iso3 + ".json");
  let side = sets.findIndex((set) => set.includes(iso3));
  if (side < 0) throw Error(iso3);
  f.properties = { side };
  return f;
});
let t = simplify(
  presimplify(
    topology({ land: { type: "FeatureCollection", features: world } }, 1e5),
  ),
  0.028,
);
let outlines = sets.map((_, i) => {
  let r = merge(
    t,
    t.objects.land.geometries.filter((g) => g.properties.side === i),
  );
  let area = (p) =>
    Math.abs(
      p.reduce(
        (a, [x, y], j) => (j ? a + x * p[j - 1][1] - y * p[j - 1][0] : a),
        0,
      ) / 2,
    );
  return r.coordinates
    .map((p) => p[0])
    .filter((p) => p.length >= 4 && area(p) > 0.07)
    .sort((a, b) => area(b) - area(a))
    .map((p) =>
      p.map(([x, y]) => [+(x + 180).toFixed(2), +(90 - y).toFixed(2)]),
    );
});
// Unite the entire Eurasian landmass before separating the two geographical zones.
const pc = require("polygon-clipping");
const eurasia = merge(
  t,
  t.objects.land.geometries.filter((g) => g.properties.side < 2),
).coordinates.map((p) => p[0].map(([x, y]) => [x + 180, 90 - y]));
const west = [
  [0, 0],
  [245, 0],
  [245, 21],
  [239, 30],
  [240, 39],
  [232, 46],
  [219, 47],
  [209, 49],
  [206, 54],
  [200, 58],
  [0, 58],
  [0, 0],
];
outlines[0] = [];
outlines[1] = [];
for (let p of eurasia) {
  if (p.length < 4) continue;
  for (const i of [0, 1]) {
    const result = (i ? pc.intersection : pc.difference)([p], [west]);
    for (let [q] of result)
      if (
        Math.abs(
          q.reduce(
            (a, [x, y], j) => (j ? a + x * q[j - 1][1] - y * q[j - 1][0] : a),
            0,
          ),
        ) > 0.14
      )
        outlines[i].push(q.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]));
  }
}
console.log(outlines.map((a) => [a.length, a[0].length]));
fs.writeFileSync("../public/world.json", JSON.stringify(outlines));
