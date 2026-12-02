import React, { useState, useEffect, useRef } from 'react';
import { BRAND_CONFIG } from '../../config/brand';

export function parseFormattedValue(val) {
  if (val === null || val === undefined) {
    return { numeric: 0, prefix: '', suffix: '', decimals: 0, hasCommas: false };
  }
  const str = String(val).trim();

  let prefix = '';
  const prefixMatch = str.match(/^([₹$€£+−\-])\s*/);
  if (prefixMatch) prefix = prefixMatch[0];

  const withoutPrefix = str.slice(prefix.length).trim();
  const numMatch = withoutPrefix.match(/^([0-9,]+(?:\.[0-9]+)?)/);
  if (!numMatch) {
    return { numeric: 0, prefix: str, suffix: '', decimals: 0, hasCommas: false };
  }

  const numStr = numMatch[1];
  const suffix = withoutPrefix.slice(numStr.length);
  const hasCommas = numStr.includes(',');
  const parts = numStr.replace(/,/g, '').split('.');
  const decimals = parts.length > 1 ? parts[1].length : 0;
  const numeric = parseFloat(parts.join('.')) || 0;

  return { numeric, prefix, suffix, decimals, hasCommas };
}

const animatedOnceRegistry = new Set();

export function useAnimatedCounter(targetValue, { duration = 750, delay = 0, id } = {}) {
  const meta = parseFormattedValue(targetValue);
  const cacheKey = id || `${meta.prefix}_${meta.numeric}_${meta.suffix}`;
  const alreadyRan = animatedOnceRegistry.has(cacheKey);

  const [displayNumber, setDisplayNumber] = useState(() => (alreadyRan ? meta.numeric : 0));
  const animFrameRef = useRef(null);
  const delayTimerRef = useRef(null);
  const hasAnimatedRef = useRef(alreadyRan);

  useEffect(() => {
    if (hasAnimatedRef.current || alreadyRan || meta.numeric === 0) {
      setDisplayNumber(meta.numeric);
      animatedOnceRegistry.add(cacheKey);
      hasAnimatedRef.current = true;
      return;
    }

    const endVal = meta.numeric;
    const startAnimation = () => {
      let startTime = null;
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = easeOutCubic(progress);
        setDisplayNumber(endVal * eased);

        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          setDisplayNumber(endVal);
          hasAnimatedRef.current = true;
          animatedOnceRegistry.add(cacheKey);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    };

    if (delay > 0) {
      delayTimerRef.current = setTimeout(startAnimation, delay);
    } else {
      startAnimation();
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
    };
  }, [meta.numeric, duration, delay, cacheKey, alreadyRan]);

  if ((hasAnimatedRef.current || alreadyRan) && displayNumber === meta.numeric && typeof targetValue === 'string') {
    return targetValue;
  }

  let formatted = '';
  if (meta.decimals > 0) {
    if (meta.hasCommas) {
      const parts = displayNumber.toFixed(meta.decimals).split('.');
      formatted = `${Number(parts[0]).toLocaleString(BRAND_CONFIG.locale)}.${parts[1]}`;
    } else {
      formatted = displayNumber.toFixed(meta.decimals);
    }
  } else if (meta.hasCommas) {
    formatted = Math.round(displayNumber).toLocaleString(BRAND_CONFIG.locale);
  } else {
    formatted = String(Math.round(displayNumber));
  }

  return `${meta.prefix}${formatted}${meta.suffix}`;
}

export default function AnimatedCounter({ value, duration = 750, delay = 0, id, className = '' }) {
  const animatedStr = useAnimatedCounter(value, { duration, delay, id });
  return <span className={className}>{animatedStr}</span>;
}
