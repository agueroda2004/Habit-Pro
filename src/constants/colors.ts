export interface ColorOption {
  name: string;
  value: string;
  soft: string;
}

export const CATEGORY_COLORS: ColorOption[] = [
  { name: "Indigo", value: "#6366f1", soft: "#e0e7ff" },
  { name: "Esmeralda", value: "#10b981", soft: "#d1fae5" },
  { name: "Ámbar", value: "#f59e0b", soft: "#fef3c7" },
  { name: "Rosa", value: "#ec4899", soft: "#fce7f3" },
  { name: "Cian", value: "#06b6d4", soft: "#cffafe" },
  { name: "Violeta", value: "#8b5cf6", soft: "#ede9fe" },
  { name: "Rojo", value: "#ef4444", soft: "#fee2e2" },
  { name: "Lima", value: "#84cc16", soft: "#ecfccb" },
  { name: "Naranja", value: "#f97316", soft: "#ffedd5" },
  { name: "Azul", value: "#3b82f6", soft: "#dbeafe" },
  { name: "Pizarra", value: "#64748b", soft: "#e2e8f0" },
  { name: "Verde azulado", value: "#14b8a6", soft: "#ccfbf1" },
];

export function colorOption(value: string): ColorOption {
  return CATEGORY_COLORS.find((c) => c.value === value) ?? CATEGORY_COLORS[0];
}
