"use client";

import { useState } from "react";
import { normalisePhone } from "@/lib/phone";

const CODES = [
  { code: "234", label: "NG +234" },
  { code: "233", label: "GH +233" },
  { code: "44", label: "UK +44" },
  { code: "1", label: "US +1" },
  { code: "971", label: "AE +971" },
  { code: "", label: "Other" },
];

// Display only: 803 123 4567, or 0803 123 4567 if typed with the 0.
function format(digits: string) {
  const first = digits.startsWith("0") ? 4 : 3;
  return [digits.slice(0, first), digits.slice(first, first + 3), digits.slice(first + 3)]
    .filter(Boolean)
    .join(" ");
}

export function PhoneField({
  name = "phone",
  label = "Phone number",
  defaultValue = "",
  showError = false,
  className = "text-sm",
  inputClassName = "contact-input",
}) {
  const [code, setCode] = useState("234");
  const [number, setNumber] = useState("");
  const [touched, setTouched] = useState(false);
  const [applied, setApplied] = useState("");

  // A saved number that arrives later fills the box only if it is still empty.
  if (defaultValue !== applied) {
    setApplied(defaultValue);
    if (defaultValue && !number) {
      const digits = defaultValue.replace(/\D/g, "");
      const match = CODES.find((c) => c.code && digits.startsWith(c.code));
      setCode(match?.code ?? "");
      setNumber(match ? digits.slice(match.code.length) : digits);
    }
  }

  const local = number.replace(/^0/, "");
  const value = normalisePhone(
    code === "234" ? number : `+${code}${code ? local : number}`,
  );
  const message = value
    ? ""
    : !number
      ? "Phone number is required."
      : code === "234"
        ? "Enter a Nigerian mobile number, such as 803 123 4567."
        : code
          ? "Check the number. It looks too short or too long."
          : "Enter the country code and number, digits only.";

  function change(raw: string) {
    let digits = raw.replace(/\D/g, "");
    // A pasted international number for another country.
    if (raw.trim().startsWith("+") && digits.length > 7 && !digits.startsWith("234")) {
      setCode("");
    } else if (code === "234" && digits.length > 10 && digits.startsWith("234")) {
      digits = digits.slice(3);
    }
    setNumber(digits.slice(0, 15));
  }

  // Keeps the cursor beside the same digit after the spaces move.
  function edit(input: HTMLInputElement) {
    const before = input.value.slice(0, input.selectionStart ?? 0).replace(/\D/g, "").length;
    change(input.value);
    requestAnimationFrame(() => {
      let position = 0;
      for (let seen = 0; position < input.value.length && seen < before; position++) {
        if (/\d/.test(input.value[position])) seen++;
      }
      input.setSelectionRange(position, position);
    });
  }

  const invalid = !value && (touched || showError);

  return (
    <div className={className}>
      <label htmlFor={name}>{label}</label>
      <div className="mt-2 flex">
        <select
          aria-label="Country code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="border border-r-0 border-zinc-300 bg-white px-2"
        >
          {CODES.map((c) => (
            <option key={c.label} value={c.code}>{c.label}</option>
          ))}
        </select>
        <input
          id={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          required
          value={code === "234" ? format(number) : number}
          placeholder={code === "234" ? "803 123 4567" : undefined}
          ref={(el) => el?.setCustomValidity(message)}
          onChange={(e) => edit(e.target)}
          onBlur={() => setTouched(true)}
          onInvalid={() => setTouched(true)}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${name}-error` : undefined}
          className={`${inputClassName} min-w-0 ${invalid ? "!border-red-700" : ""}`}
          style={{ marginTop: 0 }}
        />
      </div>
      <input type="hidden" name={name} value={value ?? ""} />
      {invalid && (
        <p id={`${name}-error`} className="mt-2 text-red-700">{message}</p>
      )}
    </div>
  );
}
