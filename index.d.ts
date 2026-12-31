export type LabelSpecCode = "5160" | "5163" | "5164" | "5395" | "5366" | "5167";

export interface PageGeometry {
  readonly standard: "US Letter";
  readonly widthIn: 8.5;
  readonly heightIn: 11.0;
  readonly ptPerIn: 72;
  readonly ptPerMm: number;
  readonly mmPerIn: 25.4;
  readonly widthPt: 612;
  readonly heightPt: 792;
  readonly originNote?: string;
}

export interface LabelSpec {
  readonly code: LabelSpecCode;
  readonly compatibleWith: string;
  readonly name: string;
  readonly shortName: string;
  readonly sizeLabel: string;
  readonly cols: number;
  readonly rows: number;
  readonly count: number;
  readonly labelWIn: number;
  readonly labelHIn: number;
  readonly leftMarginIn: number;
  readonly rightMarginIn: number;
  readonly hGapIn: number;
  readonly pitchHIn: number;
  readonly topMarginIn: number;
  readonly bottomMarginIn: number;
  readonly vGapIn: number;
  readonly pitchVIn: number;
  readonly exactFractions?: Readonly<Record<string, string>>;
  readonly recommendedPaddingPt?: { readonly x: number; readonly y: number };
  readonly recommendedFontPt?: { readonly default: number; readonly min: number };
}

export interface SlotRowCol {
  slotIndex: number;
  row: number;
  col: number;
}

export interface SlotRectPt extends SlotRowCol {
  x: number;
  y: number;
  w: number;
  h: number;
  svgY: number;
}

export interface ClosureResult {
  code: string;
  valid: boolean;
  totalWidthIn: number;
  totalHeightIn: number;
  widthErrorIn: number;
  heightErrorIn: number;
  pitchHErrorIn: number;
  pitchVErrorIn: number;
  countMatches: boolean;
}

export const PAGE: PageGeometry;
export const SPECS: Readonly<Record<LabelSpecCode, LabelSpec>>;
export const TEMPLATE_CODES: readonly LabelSpecCode[];

export function getSpec(code: LabelSpecCode | string): LabelSpec;
export function getSlotRowCol(specOrCode: LabelSpec | LabelSpecCode | string, slotIndex: number): SlotRowCol;
export function getSlotRectPt(
  specOrCode: LabelSpec | LabelSpecCode | string,
  slotIndex: number,
  offsetXMm?: number,
  offsetYMm?: number
): SlotRectPt;
export function validateSpecClosure(
  specOrCode: LabelSpec | LabelSpecCode | string,
  toleranceIn?: number
): ClosureResult;
