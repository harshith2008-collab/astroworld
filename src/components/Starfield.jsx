import { useEffect, useRef } from 'react';

export default function Starfield() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let stars = [];

    const createStars = () => {
      const count = Math.min(260, Math.max(110, Math.floor((width * height) / 6500)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.25 + 0.2,
        alpha: Math.random() * 0.55 + 0.18,
        phase: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 0.13,
        parallax: Math.random() * 0.8 + 0.2,
      }));
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.7);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      createStars();
      draw(0);
    };

    const onPointerMove = (event) => {
      pointer.x = (event.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.y = (event.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      const t = reducedMotion ? 0 : time * 0.00045;
      for (const star of stars) {
        const shimmer = reducedMotion ? 1 : 0.72 + Math.sin(t + star.phase) * 0.25;
        const x = star.x - pointer.x * 8 * star.parallax;
        const y = star.y - pointer.y * 6 * star.parallax + (reducedMotion ? 0 : Math.sin(t + star.phase) * star.drift);
        context.beginPath();
        context.fillStyle = `rgba(205, 220, 255, ${star.alpha * shimmer})`;
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) window.cancelAnimationFrame(frame);
      else if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" aria-hidden="true" />;
}
