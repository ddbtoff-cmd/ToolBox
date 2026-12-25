// Комбинация из ФИЗИЧЕСКОГО кода клавиши — не зависит от раскладки
export function comboOf(e: KeyboardEvent): string | null {
  if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return null;
  const parts: string[] = [];
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.altKey) parts.push("Alt");
  if (e.shiftKey) parts.push("Shift");
  let k: string;
  if (/^Key[A-Z]$/.test(e.code)) k = e.code.slice(3);          // KeyK -> K
  else if (/^Digit[0-9]$/.test(e.code)) k = e.code.slice(5);   // Digit1 -> 1
  else if (e.code === "Space") k = "Space";
  else k = e.key;                                               // Escape, F1-F12, Enter...
  parts.push(k);
  return parts.join("+");
}