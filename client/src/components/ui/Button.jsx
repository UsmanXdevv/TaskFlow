
import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "bg-[#203232] text-white hover:bg-[#586666] shadow-sm shadow-[#203232]/15",

  secondary:
    "bg-white text-[#203232] border border-[#c8cccc] hover:bg-[#f5f7f7] hover:border-[#909999]",

  ghost:
    "text-[#586666] hover:bg-[#f5f7f7] hover:text-[#203232]",

  danger:
    "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  onClick,
  type = "button",
  disabled = false,
  loading = false,
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      aria-busy={loading}
      whileHover={
        isDisabled ? undefined : { scale: 1.02 }
      }
      whileTap={
        isDisabled ? undefined : { scale: 0.97 }
      }
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl px-4 py-2.5
        text-sm font-semibold
        transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-[#203232]
        disabled:cursor-not-allowed
        disabled:opacity-50
        motion-reduce:transform-none
        ${variants[variant] || variants.primary}
        ${className}
      `}
    >
      {loading && (
        <LoaderCircle
          size={17}
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}

      {children}
    </motion.button>
  );
}
