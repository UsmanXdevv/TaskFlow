const styles = {
  // Primary brand tones (dark teal family)
  success: "bg-[#203232]/10 text-[#203232]",
  warning: "bg-[#586666]/12 text-[#586666]",
  danger: "bg-red-50 text-red-600",
  info: "bg-[#203232]/10 text-[#203232]",
  neutral: "bg-[#909999]/15 text-[#586666]",
};

export default function Badge({
  children,
  variant = "neutral",
}) {
  return (
    <span
      className={`
        inline-flex items-center
        rounded-full px-2.5 py-1
        text-xs font-medium
        border border-[#c8cccc]/60
        ${styles[variant] || styles.neutral}
      `}
    >
      {children}
    </span>
  );
}