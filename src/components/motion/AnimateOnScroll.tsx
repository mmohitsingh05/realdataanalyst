import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  scale?: number;
  className?: string;
}

export default function AnimateOnScroll({
  children,
  delay = 0,
  duration = 0.5,
  y = 30,
  x = 0,
  scale = 1,
  className = "",
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x, scale: scale !== 1 ? scale : undefined }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
