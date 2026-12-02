import { motion } from 'framer-motion';

export default function RippleWaveLoader({
  bars = 7,
  color = 'currentColor',
  height = '28px',
  width = '4px',
  gap = '4px',
  className = '',
}) {
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ gap }}
      aria-label="Loading..."
      role="status"
    >
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          style={{
            width,
            height,
            borderRadius: '9999px',
            backgroundColor: color,
            originY: '50%',
            willChange: 'transform',
          }}
          animate={{
            scaleY: [0.5, 1.5, 0.5],
            scaleX: [1, 0.78, 1],
            translateY: ['0%', '-12%', '0%'],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.11,
          }}
        />
      ))}
    </div>
  );
}

export function PageLoader({ darkMode = false, label = '', className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={`flex-1 flex flex-col items-center justify-center gap-5 w-full min-h-[calc(100vh-220px)] my-auto ${className}`}
      aria-label="Loading..."
      role="status"
    >
      <RippleWaveLoader
        bars={7}
        color={darkMode ? '#ffffff' : '#000000'}
        height="32px"
        width="5px"
        gap="5px"
      />
      {label ? (
        <span
          className="text-[11px] font-semibold tracking-[0.18em] uppercase"
          style={{ color: darkMode ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)' }}
        >
          {label}
        </span>
      ) : null}
    </motion.div>
  );
}

export function ButtonWaveLoader({ color = 'currentColor' }) {
  return <RippleWaveLoader bars={5} color={color} height="14px" width="3px" gap="3px" />;
}
