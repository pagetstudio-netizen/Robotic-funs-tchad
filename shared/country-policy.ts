export const PLATFORM_COUNTRY = {
  code: "TD",
  name: "Tchad",
  currency: "XAF",
  phonePrefix: "235",
  operators: ["Airtel Money", "Moov Money Tchad"],
} as const;

export type TchadOperator = (typeof PLATFORM_COUNTRY.operators)[number];

export function normalizeTchadOperator(value: unknown): TchadOperator | null {
  if (typeof value !== "string") return null;
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  if (normalized.includes("airtel")) return "Airtel Money";
  if (normalized.includes("moov")) return "Moov Money Tchad";
  return null;
}

export function isPlatformCountry(value: unknown): boolean {
  return typeof value === "string" && value.trim().toUpperCase() === PLATFORM_COUNTRY.code;
}
