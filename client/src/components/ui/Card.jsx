import { motion } from "motion/react";

export default function Card({
  children,
  className = "",
  hover = false,
  ...props
}) {
  return (
    <motion.div
      whileHover={
        hover
          ? { y: -3, transition: { duration: 0.2 } }
          : undefined
      }
      className={`
        min-w-0
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
}