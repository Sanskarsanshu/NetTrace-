# IPv4 ↔ 32-Bit Binary Converter — Complete Component Guide, Exact Sizes & Full Code (`ipv4-binary-converter.md`)

The **IPv4 ↔ 32-Bit Binary Converter** is included inside [chapter1.md](file:///c:/Users/sansk/OneDrive/Desktop/New%20folder/chapter1.md) (at lines `515–595`, `826–867`, `919–966`, and `2127–2239`), and this separate file gives you the **complete standalone component, exact pixel dimensions, color palette, validation logic, and integration guide** so you can drop it into any project on its own or inside the Chapter 1 canvas.

---

## 1. Exact Dimensions, Positioning & Color Specifications

| Element | Width & Height / Spacing | Border & Radius | Colors (Background / Text / Shadow) | Typography |
| :--- | :--- | :--- | :--- | :--- |
| **Outer Card Container** | `w-full sm:w-[396px]`, `p-2.5` (`10px` padding), positioned at `sm:absolute sm:bottom-11 sm:right-5 z-20` (`44px` from bottom, `20px` from right of `<Plate>`) | `border-2 border-[#1e1b18]`, `rounded-xl` (`12px`) | Background: `#f4ead5` (warm cream)<br>Shadow: `3px 3px 0 rgba(30,27,24,0.18)` | Inherits `Space Grotesk` / `DM Mono` |
| **Top Row Flex Wrapper** | `flex items-stretch gap-1.5` (`6px` gap between left badge, center screen, and right button) | — | — | — |
| **Left `IPv4` Badge** | Fixed width: `w-[46px] shrink-0`<br>Padding: `px-1.5 py-1` | `border-[1.5px] border-[#1e1b18]`, `rounded-lg` (`8px`) | Background: `#f28b82` (coral-salmon)<br>Text: `#1e1b18`<br>Shadow: `0 1.5px 0 #1e1b18` | `font-mono-code text-[11px] font-extrabold tracking-tight` |
| **Center Sky-Blue Screen** | `flex-1 min-w-0` (`~272px` wide on desktop)<br>Padding: `px-2.5 py-1.5` (`10px` × `6px`), `gap-1` (`4px`) | `border-[1.5px] border-[#1e1b18]`, `rounded-lg` (`8px`) | Background: `#b4cffc` (sky blue)<br>Inner shadow: `inset 0 1px 2px rgba(30,27,24,0.12)` | Dual-line monospace readout |
| **Top Input Line (inside Blue Screen)** | `w-full`, single line + optional `×` clear button (`px-1 text-[11px]`) | None (`bg-transparent focus:outline-none`) | Text: `#1e1b18`<br>Placeholder: `#1e1b18` at `45%` opacity | `font-mono-code text-[11.5px] font-bold` |
| **Bottom Output Line (inside Blue Screen)** | `w-full truncate pt-1` (fits all 37 chars of `= 11000000.01000010.11011111.00000001` on 1 line with **no scrollbar**) | Top divider: `border-t border-[#1e1b18]/20` | Valid text: `#0f172a`<br>`Invalid` text: `#b91c1c` (crimson red) | `font-mono-code text-[9.6px] tracking-[-0.015em] font-bold` |
| **Right `Copy` Button** | Fixed width: `w-[46px] shrink-0` (**never expands on click**)<br>Padding: `py-1`, `gap-1` (`4px`)<br>Icon box: `h-3.5 w-3.5` (`14px × 14px`) | `border-[1.5px] border-[#1e1b18]`, `rounded-lg` (`8px`) | Background: `#f4978e` → hover `#ee857b`<br>Text/Icon: `#1e1b18`<br>Shadow: `0 1.5px 0 #1e1b18` | Label `"Copy"`: `font-mono-code text-[10px] font-bold leading-none`<br>Checkmark `✔`: `text-[12px] font-black` for **`500 ms`** |
| **Bottom Buttons Grid (`Convert to IP` & `Convert to Binary`)** | `mt-2 grid grid-cols-2 gap-1.5` (`8px` top margin, `6px` gap)<br>Each button: `py-1.5 px-2` (`6px` × `8px`) | `border-[1.5px] border-[#1e1b18]`, `rounded-lg` (`8px`) | Background: `#8fd19e` (mint-sage green) → hover `#7ec48e`<br>Text: `#1e1b18`<br>Shadow: `0 2px 0 #1e1b18` (`active:translate-y-[1px] active:shadow-none`) | `font-mono-code text-xs` (`12px`) `font-bold` |

---

## 2. How the Conversion, `Invalid` Detection & `500 ms` Copy Checkmark Work

### 2.1 `Convert to Binary` Rules (`convertToBinaryValue(input)`)
1. Strips any leading `=` and trims whitespace.
2. Checks that the input is **not** already a 32-bit binary string (`parseIpv4Binary(cleaned)`). If the user enters a binary string and clicks **Convert to Binary**, it returns **`Invalid`**.
3. Validates that the input has **exactly 4 dot-separated decimal octets** (`a.b.c.d`) via `parseIpv4Octets(cleaned)`:
   - Each part must be a pure decimal integer matching `/^(?:0|[1-9]\d*)$/`.
   - Each integer must satisfy `0 <= n <= 255`.
4. Converts each octet `n` to an 8-bit binary string via `n.toString(2).padStart(8, "0")` and joins them with `.`:
   - Input: `192.66.223.1` → Output: `= 11000000.01000010.11011111.00000001`
   - Any non-IPv4 input (e.g. `192.66.999.1`, `hello`, or a binary string) → Output: **`Invalid`** (highlighted in crimson `#b91c1c`).

### 2.2 `Convert to IP` Rules (`convertToIpValue(input)`)
1. Strips any leading `=` and trims whitespace.
2. Validates that the input is **32-bit IPv4 Binary** via `parseIpv4Binary(cleaned)`:
   - **Format A (Dotted or Space-Separated Octets)**: 4 parts separated by `.` or spaces where **every** part is an 8-bit binary string matching `/^[01]{8}$/` (e.g. `11000000.01000010.11011111.00000001`).
   - **Format B (Continuous 32-Bit String)**: 32 consecutive `0`/`1` characters matching `/^[01]{32}$/`.
3. Because each binary octet must be 8 bits (`/^[01]{8}$/`), entering a decimal IPv4 address such as **`192.66.223.1`** (or `10.0.0.1`) and clicking **Convert to IP** is immediately rejected and outputs **`Invalid`**.
4. Converts each 8-bit group to decimal via `parseInt(bits, 2)` and joins them with `.`:
   - Input: `11000000.01000010.11011111.00000001` → Output: `= 192.66.223.1`

### 2.3 Fixed-Width `Copy` Button with `500 ms` `✔` Icon
- The button has a fixed width of **`w-[46px] shrink-0`** and its text label **always** stays **`Copy`**, so the button never changes width or shifts layout.
- Inside the `14px × 14px` icon slot (`h-3.5 w-3.5`) below `"Copy"`, clicking the button:
  1. Copies the converted output (without the leading `= `) to `navigator.clipboard`.
  2. Sets `copiedFlag = true`, replacing the `13×13` copy SVG icon with **`✔`**.
  3. Starts a **`500 ms` timer** (`window.setTimeout(() => setCopiedFlag(false), 500)`) stored in `copyTimerRef` so the icon automatically switches back to the copy SVG after `500 ms`.

---

## 3. Complete Standalone Component Code (`src/components/ui/ipv4-binary-converter.tsx`)

You can use this component standalone anywhere, or keep it embedded inside `src/components/ui/dns-resolver-diagram.tsx`:

```tsx
import { useRef, useState } from "react";
import { playSound } from "react-isokit";

interface ConversionResult {
  ok: boolean;
  display: string;
  copyText: string;
}

export function to8BitBinary(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(2).padStart(8, "0");
}

export function parseIpv4Octets(input: string): number[] | null {
  const trimmed = input.trim();
  // Reject if all 4 segments are 8-bit binary strings
  if (/^[01]{8}(\.[01]{8}){3}$/.test(trimmed)) return null;
  const parts = trimmed.split(".");
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^(?:0|[1-9]\d*)$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

export function parseIpv4Binary(input: string): number[] | null {
  const cleaned = input.replace(/^=\s*/, "").trim();
  let groups: string[] = [];
  if (/^[01]{32}$/.test(cleaned)) {
    groups = [
      cleaned.slice(0, 8),
      cleaned.slice(8, 16),
      cleaned.slice(16, 24),
      cleaned.slice(24, 32),
    ];
  } else {
    const parts = cleaned.split(/[\s.]+/);
    if (parts.length === 4 && parts.every((p) => /^[01]{8}$/.test(p))) {
      groups = parts;
    } else {
      return null;
    }
  }
  return groups.map((g) => parseInt(g, 2));
}

export function convertToBinaryValue(input: string): ConversionResult {
  const cleaned = input.replace(/^=\s*/, "").trim();
  if (!cleaned || parseIpv4Binary(cleaned)) {
    return { ok: false, display: "Invalid", copyText: "Invalid" };
  }

  const ipv4 = parseIpv4Octets(cleaned);
  if (ipv4) {
    const bin = ipv4.map((n) => n.toString(2).padStart(8, "0")).join(".");
    return {
      ok: true,
      display: `= ${bin}`,
      copyText: bin,
    };
  }

  return { ok: false, display: "Invalid", copyText: "Invalid" };
}

export function convertToIpValue(input: string): ConversionResult {
  const cleaned = input.replace(/^=\s*/, "").trim();
  if (!cleaned) {
    return { ok: false, display: "Invalid", copyText: "Invalid" };
  }

  const ipv4FromBin = parseIpv4Binary(cleaned);
  if (ipv4FromBin) {
    const ip = ipv4FromBin.join(".");
    return {
      ok: true,
      display: `= ${ip}`,
      copyText: ip,
    };
  }

  return { ok: false, display: "Invalid", copyText: "Invalid" };
}

interface Ipv4BinaryConverterProps {
  defaultIp?: string;
  className?: string;
}

export default function Ipv4BinaryConverter({
  defaultIp = "192.128.168.43",
  className = "mt-2 sm:mt-0 sm:absolute sm:bottom-11 sm:right-5 z-20 w-full sm:w-[396px]",
}: Ipv4BinaryConverterProps) {
  const initialBin =
    parseIpv4Octets(defaultIp)?.map(to8BitBinary).join(".") ??
    "11000000.10000000.10101000.00101011";

  const [converterInput, setConverterInput] = useState<string>(defaultIp);
  const [converterOutput, setConverterOutput] = useState<string>(
    `= ${initialBin}`,
  );
  const [converterIsInvalid, setConverterIsInvalid] = useState<boolean>(false);
  const [copiedFlag, setCopiedFlag] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  const handleConvertToBinary = () => {
    const res = convertToBinaryValue(converterInput);
    setConverterOutput(res.display);
    setConverterIsInvalid(!res.ok);
    playSound(res.ok ? "complete" : "toggle");
  };

  const handleConvertToIp = () => {
    const res = convertToIpValue(converterInput);
    setConverterOutput(res.display);
    setConverterIsInvalid(!res.ok);
    playSound(res.ok ? "complete" : "toggle");
  };

  const handleCopyConverter = async () => {
    const textToCopy = converterOutput
      ? converterOutput.replace(/^=\s*/, "").trim()
      : converterInput.trim();
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedFlag(true);
      playSound("notify");
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedFlag(false);
        copyTimerRef.current = null;
      }, 500);
    } catch {
      setCopiedFlag(false);
    }
  };

  return (
    <div
      className={`${className} rounded-xl border-2 border-[#1e1b18] bg-[#f4ead5] p-2.5 shadow-[3px_3px_0_rgba(30,27,24,0.18)]`}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {/* Top Row: [IPv4 Badge (46px)] + [Sky-Blue Input & Result Display] + [Fixed-Width Copy Button (46px)] */}
      <div className="flex items-stretch gap-1.5">
        {/* Left: Dedicated IPv4 Badge */}
        <div
          title="IPv4 (32-Bit) Mode"
          className="w-[46px] shrink-0 rounded-lg border-[1.5px] border-[#1e1b18] bg-[#f28b82] px-1.5 py-1 flex flex-col items-center justify-center shadow-[0_1.5px_0_#1e1b18] select-none"
        >
          <span className="font-mono-code text-[11px] font-extrabold tracking-tight text-[#1e1b18]">
            IPv4
          </span>
        </div>

        {/* Center Sky-Blue Screen: Editable IPv4 / Binary Input + Single-Line Result */}
        <div className="flex-1 min-w-0 rounded-lg border-[1.5px] border-[#1e1b18] bg-[#b4cffc] px-2.5 py-1.5 flex flex-col justify-between gap-1 shadow-[inset_0_1px_2px_rgba(30,27,24,0.12)]">
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={converterInput}
              onChange={(e) => setConverterInput(e.target.value)}
              placeholder="192.66.223.1 or 32-bit binary..."
              aria-label="IPv4 or Binary input"
              className="w-full bg-transparent font-mono-code text-[11.5px] font-bold text-[#1e1b18] placeholder:text-[#1e1b18]/45 focus:outline-none"
            />
            {converterInput.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setConverterInput("");
                  setConverterOutput("= —");
                  setConverterIsInvalid(false);
                }}
                title="Clear input"
                className="shrink-0 rounded px-1 font-mono-code text-[11px] font-bold text-[#1e1b18]/55 hover:bg-[#1e1b18]/10 hover:text-[#1e1b18]"
              >
                ×
              </button>
            )}
          </div>

          <div
            className={`w-full truncate border-t border-[#1e1b18]/20 pt-1 font-mono-code text-[9.6px] tracking-[-0.015em] font-bold ${
              converterIsInvalid ? "text-[#b91c1c]" : "text-[#0f172a]"
            }`}
            title={converterOutput}
          >
            {converterOutput}
          </div>
        </div>

        {/* Right Fixed-Width Copy Button: Text stays "Copy", icon swaps to "✔" for 500ms */}
        <button
          type="button"
          onClick={handleCopyConverter}
          title="Copy result to clipboard"
          className="w-[46px] shrink-0 rounded-lg border-[1.5px] border-[#1e1b18] bg-[#f4978e] hover:bg-[#ee857b] active:translate-y-[1px] py-1 flex flex-col items-center justify-center gap-1 font-mono-code text-[10px] font-bold text-[#1e1b18] shadow-[0_1.5px_0_#1e1b18] active:shadow-none transition"
        >
          <span className="leading-none">Copy</span>
          <span className="flex h-3.5 w-3.5 items-center justify-center">
            {copiedFlag ? (
              <span className="text-[12px] leading-none font-black text-[#1e1b18]">
                ✔
              </span>
            ) : (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1e1b18"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </span>
        </button>
      </div>

      {/* Bottom Row: [Convert to IP] | [Convert to Binary] */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleConvertToIp}
          className="rounded-lg border-[1.5px] border-[#1e1b18] bg-[#8fd19e] hover:bg-[#7ec48e] active:translate-y-[1px] py-1.5 px-2 font-mono-code text-xs font-bold text-[#1e1b18] shadow-[0_2px_0_#1e1b18] active:shadow-none transition"
        >
          Convert to IP
        </button>
        <button
          type="button"
          onClick={handleConvertToBinary}
          className="rounded-lg border-[1.5px] border-[#1e1b18] bg-[#8fd19e] hover:bg-[#7ec48e] active:translate-y-[1px] py-1.5 px-2 font-mono-code text-xs font-bold text-[#1e1b18] shadow-[0_2px_0_#1e1b18] active:shadow-none transition"
        >
          Convert to Binary
        </button>
      </div>
    </div>
  );
}
```
