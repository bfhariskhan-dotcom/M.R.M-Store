import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="no-print fixed top-0 left-0 right-0 h-[4px] bg-black/5 z-50 pointer-events-none"
    >
      <motion.div
        className="h-full origin-left rounded-r-full"
        style={{
          scaleX,
          background:
            'linear-gradient(90deg, #FF512F 0%, #EC4899 25%, #8B5CF6 50%, #0EA5E9 75%, #10B981 90%, #F59E0B 100%)',
          boxShadow: '0 0 12px rgba(236, 72, 153, 0.55)',
        }}
      />
    </div>
  );
};
