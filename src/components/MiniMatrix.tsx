import React, { useEffect, useRef } from 'react';

const MiniMatrix: React.FC<{ height?: number; opacity?: number }>= ({ height = 90, opacity = 0.22 }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;

    const setup = () => {
      const w = wrap.clientWidth;
      const h = height;
      canvas.width = w;
      canvas.height = h;
    };
    setup();
    const ro = new ResizeObserver(() => setup());
    ro.observe(wrap);

    const fontSize = 14;
    const chars = '01ABCDEFGHJKLMNPQRSTUVWXYZ';
    const columns = Math.max(1, Math.floor(canvas.width / fontSize));
    const yPos: number[] = new Array(columns).fill(0);

    const draw = () => {
      ctx.fillStyle = `rgba(0,0,0,0.16)`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.shadowColor = '#00ff66';
      ctx.font = `bold ${fontSize}px monospace`;
      for (let i = 0; i < columns; i++) {
        const txt = chars[Math.floor(Math.random() * chars.length)];
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#00ff88';
        ctx.fillText(txt, i * fontSize, yPos[i]);
        if (yPos[i] > canvas.height && Math.random() > 0.975) yPos[i] = 0;
        yPos[i] += fontSize * 0.7;
      }
      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => { cancelAnimationFrame(animationId); ro.disconnect(); };
  }, [height]);

  return (
    <div ref={wrapRef} style={{ position:'absolute', inset:0, opacity, pointerEvents:'none', overflow:'hidden' }}>
      <canvas ref={canvasRef} style={{ width:'100%', height:'100%' }} />
    </div>
  );
};

export default MiniMatrix;





