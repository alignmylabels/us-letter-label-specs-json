# us-letter-label-specs-json

Mathematically closed **US Letter (8.5 × 11 in / 612 × 792 pt)** adhesive label sheet geometry specifications in JSON, with a Draft 2020-12 JSON Schema and zero-dependency ESM coordinate helpers.

Every specification is verified so that:

```text
leftMarginIn + cols * labelWIn + (cols - 1) * hGapIn + rightMarginIn === 8.5
topMarginIn  + rows * labelHIn + (rows - 1) * vGapIn + bottomMarginIn === 11.0
labelWIn + hGapIn === pitchHIn
labelHIn + vGapIn === pitchVIn
```

## Included Specifications

| Code | Compatibility | Grid | Sheet Count | Label Size (in) | Pitch H / V (in) |
|---|---|---:|---:|---|---|
| `5160` | Avery® 5160/8160/5260/5960/8460 | `3 × 10` | 30 | `2.625 × 1.000` (`2-5/8 × 1 in`) | `2.750 / 1.000` |
| `5163` | Avery® 5163/8163 | `2 × 5` | 10 | `4.000 × 2.000` (`4 × 2 in`) | `4.1875 / 2.000` |
| `5164` | Avery® 5164/8164/15264 | `2 × 3` | 6 | `4.000 × 3.333` (`4 × 3-1/3 in`) | `4.1875 / 3.333` |
| `5395` | Avery® 5395 | `2 × 4` | 8 | `3.375 × 2.333` (`3-3/8 × 2-1/3 in`) | `3.750 / 2.500` |
| `5366` | Avery® 5366 | `2 × 15` | 30 | `3.4375 × 0.667` (`3-7/16 × 2/3 in`) | `4.000 / 0.667` |
| `5167` | Avery® 5167/8167 | `4 × 20` | 80 | `1.750 × 0.500` (`1-3/4 × 1/2 in`) | `2.0625 / 0.500` |

Exact rational fractions (`10/3`, `7/3`, `7/12`, `1/6`, `2/3`, etc.) are included under `exactFractions` for each spec to eliminate rounding drift when converting to PDF points (`1 in = 72 pt`, `1 mm = 2.83464567 pt`).

## Usage

```js
import { getSlotRectPt, validateSpecClosure } from "./index.mjs";

// PDF origin (bottom-left) and SVG Y (top-left) for slot #17 (0-based index 16)
// with printer drift offset X +1.5 mm, Y -1.0 mm:
const rect = getSlotRectPt("5160", 16, 1.5, -1.0);
console.log(rect);

console.log(validateSpecClosure("5395"));
```

## Verification

```bash
npm test
```

## Live Demo

These specifications power the client-side US Letter PDF generator and 1mm crosshair calibration workbench at [AlignMyLabels](https://alignmylabels.com/).

## Disclaimer

This repository is independent and is not affiliated with, endorsed by, or sponsored by Avery Products Corporation. Avery® and all Avery brand product names and template codes are trademarks of CCL Label, Inc., used solely to indicate physical sheet compatibility.

## License

MIT © 2026 AlignMyLabels Studio (`contact@alignmylabels.com`)
