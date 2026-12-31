import data from "./specs.json" with { type: "json" };

export const PAGE = Object.freeze({ ...data.page });
export const SPECS = Object.freeze({ ...data.specs });
export const TEMPLATE_CODES = Object.freeze(["5160", "5163", "5164", "5395", "5366", "5167"]);

export function getSpec(code) {
  const key = String(code || "");
  if (!Object.prototype.hasOwnProperty.call(SPECS, key)) {
    throw new RangeError(`Unknown US Letter label spec code: "${key}". Valid codes: ${TEMPLATE_CODES.join(", ")}`);
  }
  return SPECS[key];
}

export function getSlotRowCol(specOrCode, slotIndex) {
  const spec = typeof specOrCode === "string" ? getSpec(specOrCode) : specOrCode;
  const idx = Math.floor(Number(slotIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= spec.count) {
    throw new RangeError(`slotIndex must be an integer in [0, ${spec.count - 1}] for spec "${spec.code}"`);
  }
  return {
    slotIndex: idx,
    row: Math.floor(idx / spec.cols),
    col: idx % spec.cols
  };
}

/**
 * Computes exact slot rectangle in PDF points (origin bottom-left) and SVG Y (origin top-left).
 * offsetXMm > 0 shifts right; offsetYMm > 0 shifts down (decreasing PDF y).
 */
export function getSlotRectPt(specOrCode, slotIndex, offsetXMm = 0, offsetYMm = 0) {
  const spec = typeof specOrCode === "string" ? getSpec(specOrCode) : specOrCode;
  const { slotIndex: idx, row, col } = getSlotRowCol(spec, slotIndex);
  const ox = Number(offsetXMm) || 0;
  const oy = Number(offsetYMm) || 0;
  const x = (spec.leftMarginIn + col * spec.pitchHIn) * PAGE.ptPerIn + ox * PAGE.ptPerMm;
  const y = (PAGE.heightIn - spec.topMarginIn - (row + 1) * spec.labelHIn - row * spec.vGapIn) * PAGE.ptPerIn - oy * PAGE.ptPerMm;
  const w = spec.labelWIn * PAGE.ptPerIn;
  const h = spec.labelHIn * PAGE.ptPerIn;
  const svgY = PAGE.heightPt - y - h;
  return { slotIndex: idx, row, col, x, y, w, h, svgY };
}

export function validateSpecClosure(specOrCode, toleranceIn = 1e-9) {
  const spec = typeof specOrCode === "string" ? getSpec(specOrCode) : specOrCode;
  const totalWidthIn = spec.leftMarginIn + spec.cols * spec.labelWIn + (spec.cols - 1) * spec.hGapIn + spec.rightMarginIn;
  const totalHeightIn = spec.topMarginIn + spec.rows * spec.labelHIn + (spec.rows - 1) * spec.vGapIn + spec.bottomMarginIn;
  const widthErrorIn = Math.abs(totalWidthIn - PAGE.widthIn);
  const heightErrorIn = Math.abs(totalHeightIn - PAGE.heightIn);
  const pitchHErrorIn = Math.abs((spec.labelWIn + spec.hGapIn) - spec.pitchHIn);
  const pitchVErrorIn = Math.abs((spec.labelHIn + spec.vGapIn) - spec.pitchVIn);
  const countMatches = spec.cols * spec.rows === spec.count;
  const valid =
    widthErrorIn <= toleranceIn &&
    heightErrorIn <= toleranceIn &&
    pitchHErrorIn <= toleranceIn &&
    pitchVErrorIn <= toleranceIn &&
    countMatches;
  return {
    code: spec.code,
    valid,
    totalWidthIn,
    totalHeightIn,
    widthErrorIn,
    heightErrorIn,
    pitchHErrorIn,
    pitchVErrorIn,
    countMatches
  };
}

export default { PAGE, SPECS, TEMPLATE_CODES, getSpec, getSlotRowCol, getSlotRectPt, validateSpecClosure };
