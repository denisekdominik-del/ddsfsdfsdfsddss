"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = HTMLMotionProps<"div"> & {
  hover?: boolean;
  padded?: boolean;
};

export function GlassCard({
  className,
  hover = false,
  padded = true,
  children,
  ...rest
}: Props) {
  return (
    <motion.div
      className={cn(
        "glass",
        hover && "glass-hover",
        padded && "p-6",
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
