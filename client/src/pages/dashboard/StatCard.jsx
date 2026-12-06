
import { motion } from "motion/react";

import Card from "../../components/ui/Card";

const colors = {
  teal: "bg-[#203232]/10 text-[#203232]",
  slate: "bg-[#586666]/10 text-[#586666]",
  gray: "bg-[#909999]/15 text-[#586666]",
  muted: "bg-[#c8cccc]/40 text-[#586666]",

  // Legacy variants for existing components
  indigo: "bg-[#203232]/10 text-[#203232]",
  emerald: "bg-[#203232]/10 text-[#203232]",
  amber: "bg-[#909999]/15 text-[#586666]",
  rose: "bg-[#909999]/15 text-[#586666]",
};

export default function StatCard({
  title,
  value,
  change,
  description,
  icon: Icon,
  color = "teal",
  delay = 0,
}) {
  const iconStyle = colors[color] || colors.teal;

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 16,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        delay,
      }}
      className="h-full"
    >
      <Card
        hover
        className="
          h-full rounded-2xl
          border border-[#c8cccc]
          bg-white p-5
          shadow-sm
          transition-all duration-200
          hover:border-[#203232]/30
          hover:shadow-md
        "
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[#909999]">
              {title}
            </p>

            <h3 className="text-3xl font-bold tracking-tight text-[#203232] tabular-nums">
              {value ?? 0}
            </h3>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
            aria-hidden="true"
          >
            {Icon && <Icon size={21} />}
          </div>
        </div>

        {(change || description) && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#c8cccc] pt-3 text-xs">
            {change && (
              <span className="font-semibold text-[#203232]">
                {change}
              </span>
            )}

            {description && (
              <span className="text-[#909999]">
                {description}
              </span>
            )}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
