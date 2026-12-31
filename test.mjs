import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE, SPECS, TEMPLATE_CODES, getSpec, getSlotRowCol, getSlotRectPt, validateSpecClosure } from "./index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseFraction(s) {
  const [n, d = "1"] = String(s).split("/");
  return Number(n) / Number(d);
}

test("US Letter page constants are exact", () => {
  assert.equal(PAGE.widthIn, 8.5);
  assert.equal(PAGE.heightIn, 11.0);
  assert.equal(PAGE.ptPerIn, 72);
  assert.equal(PAGE.widthPt, 612);
  assert.equal(PAGE.heightPt, 792);
  assert.deepEqual(TEMPLATE_CODES, ["5160", "5163", "5164", "5395", "5366", "5167"]);
});

test("Every spec closes mathematically within 1e-9 in and matches exactFractions", () => {
  for (const code of TEMPLATE_CODES) {
    const res = validateSpecClosure(code, 1e-9);
    assert.equal(res.valid, true, `Spec ${code} failed closure: ${JSON.stringify(res)}`);
    assert.ok(res.widthErrorIn <= 1e-9, `${code} widthErrorIn=${res.widthErrorIn}`);
    assert.ok(res.heightErrorIn <= 1e-9, `${code} heightErrorIn=${res.heightErrorIn}`);
    assert.ok(res.pitchHErrorIn <= 1e-9, `${code} pitchHErrorIn=${res.pitchHErrorIn}`);
    assert.ok(res.pitchVErrorIn <= 1e-9, `${code} pitchVErrorIn=${res.pitchVErrorIn}`);
    assert.equal(res.countMatches, true);

    const spec = getSpec(code);
    for (const [field, frac] of Object.entries(spec.exactFractions)) {
      assert.ok(Math.abs(spec[field] - parseFraction(frac)) <= 1e-12, `${code}.${field} drifted from ${frac}`);
    }
  }
});

test("Slot coordinate transforms match PDF bottom-left and SVG top-left origins", () => {
  const s5160 = getSpec("5160");
  const r0 = getSlotRectPt(s5160, 0);
  assert.equal(r0.row, 0);
  assert.equal(r0.col, 0);
  assert.equal(r0.x, 13.5);
  assert.equal(r0.svgY, 36);
  assert.equal(r0.w, 189);
  assert.equal(r0.h, 72);
  assert.equal(r0.y, 792 - 36 - 72);

  const shifted = getSlotRectPt("5160", 16, 1.5, -1.0);
  assert.deepEqual(getSlotRowCol("5160", 16), { slotIndex: 16, row: 5, col: 1 });
  const unshifted = getSlotRectPt("5160", 16, 0, 0);
  assert.ok(Math.abs((shifted.x - unshifted.x) - 1.5 * PAGE.ptPerMm) < 1e-9);
  assert.ok(Math.abs((shifted.svgY - unshifted.svgY) - (-1.0 * PAGE.ptPerMm)) < 1e-9);
  assert.ok(Math.abs((shifted.y - unshifted.y) - (1.0 * PAGE.ptPerMm)) < 1e-9);
});

test("All slots stay strictly inside US Letter bounds at 0 mm offset", () => {
  for (const code of TEMPLATE_CODES) {
    const spec = SPECS[code];
    for (let i = 0; i < spec.count; i++) {
      const r = getSlotRectPt(spec, i, 0, 0);
      assert.ok(r.x >= -1e-6, `${code} slot ${i} x=${r.x}`);
      assert.ok(r.y >= -1e-6, `${code} slot ${i} y=${r.y}`);
      assert.ok(r.x + r.w <= PAGE.widthPt + 1e-6, `${code} slot ${i} right=${r.x + r.w}`);
      assert.ok(r.y + r.h <= PAGE.heightPt + 1e-6, `${code} slot ${i} top=${r.y + r.h}`);
    }
  }
});

test("Out-of-range inputs throw RangeError", () => {
  assert.throws(() => getSpec("9999"), RangeError);
  assert.throws(() => getSlotRowCol("5160", 30), RangeError);
  assert.throws(() => getSlotRowCol("5160", -1), RangeError);
});

test("JSON Schema file is valid JSON matching specs structure", () => {
  const schema = JSON.parse(fs.readFileSync(path.join(__dirname, "specs.schema.json"), "utf8"));
  const specs = JSON.parse(fs.readFileSync(path.join(__dirname, "specs.json"), "utf8"));
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  for (const req of schema.required) {
    assert.ok(req in specs, `Missing required top-level key: ${req}`);
  }
  const specReq = schema.$defs.labelSpec.required;
  for (const [code, obj] of Object.entries(specs.specs)) {
    for (const k of specReq) {
      assert.ok(k in obj, `Spec ${code} missing required key: ${k}`);
    }
  }
});
