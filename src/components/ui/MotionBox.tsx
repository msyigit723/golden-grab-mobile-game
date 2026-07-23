'use client';

import { motion, HTMLMotionProps } from 'framer-motion';

export const MotionBox = (props: HTMLMotionProps<"div">) => {
  return <motion.div {...props} />;
};
