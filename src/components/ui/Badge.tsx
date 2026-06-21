interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: "solid" | "soft";
  className?: string;
}

export default function Badge({ children, color, variant = "soft", className = "" }: BadgeProps) {
  const style =
    variant === "solid"
      ? { backgroundColor: color ?? "#6366f1", color: "white", borderColor: "transparent" }
      : { backgroundColor: color ? `${color}1a` : undefined, color: color ?? undefined, borderColor: color ? `${color}33` : undefined };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${className}`}
      style={style}
    >
      {children}
    </span>
  );
}
