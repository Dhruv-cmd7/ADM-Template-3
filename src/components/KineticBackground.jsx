import React, { useEffect, useRef } from 'react';

export const KineticBackground = ({ theme = 'dark', lineColor = '#FFFFFF', bgColor = '#18191E' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    let customR = 255, customG = 255, customB = 255;
    if (lineColor && lineColor.startsWith('#')) {
      let hex = lineColor.slice(1);
      if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
      if (hex.length === 6) {
        customR = parseInt(hex.slice(0, 2), 16) || 255;
        customG = parseInt(hex.slice(2, 4), 16) || 255;
        customB = parseInt(hex.slice(4, 6), 16) || 255;
      }
    }

    const handleResize = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const FRAME_INTERVAL = 1000 / 30;
    let lastFrame = 0;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleMouseMove = (e) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    handleResize();

    const startTime = performance.now();

    const render = (now) => {
      animationFrameId = requestAnimationFrame(render);
      if (document.hidden || now - lastFrame < FRAME_INTERVAL) return;
      lastFrame = now;
      const time = (reduceMotion ? 0 : now - startTime) * 0.001;

      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      ctx.fillStyle = bgColor || '#18191E';
      ctx.fillRect(0, 0, width, height);

      const colSpacing = Math.max(48, Math.min(68, width / 26));
      const rowSpacing = Math.max(24, Math.min(32, height / 32));
      const dashLength = colSpacing * 0.58;

      const numCols = Math.ceil(width / colSpacing) + 2;
      const numRows = Math.ceil(height / rowSpacing) + 2;

      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(${customR}, ${customG}, ${customB}, 0.85)`;
      ctx.beginPath();

      const centerX = width / 2;

      for (let c = -1; c < numCols; c++) {
        const x = c * colSpacing;
        const nx = (x - centerX) / (width * 0.5);

        for (let r = -1; r < numRows; r++) {
          const y = r * rowSpacing;
          const wave1 = Math.sin(c * 0.42 - time * 0.95);
          const wave2 = Math.cos(r * 0.18 + time * 0.4 + nx * 1.5);
          const combinedWave = wave1 * 0.85 + wave2 * 0.35;

          const dx = x - mouseX;
          const dy = y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const mouseInfluence = Math.max(0, 1 - dist / 320);
          const mouseAngle = Math.sin(dist * 0.03 - time * 3) * mouseInfluence * 0.4;

          const angle = combinedWave * 0.36 + mouseAngle;
          const halfL = dashLength / 2;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);

          ctx.moveTo(x - halfL * cosA, y - halfL * sinA);
          ctx.lineTo(x + halfL * cosA, y + halfL * sinA);
        }
      }

      ctx.stroke();
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [lineColor, bgColor, theme]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ display: 'block' }} />;
};

export default KineticBackground;
