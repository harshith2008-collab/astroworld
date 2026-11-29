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
    let shootingStars = [];
    let lastMeteor = 0;

    const random = (min, max) => Math.random() * (max - min) + min;

    const createStars = () => {
      const count = Math.min(430, Math.max(190, Math.floor((width * height) / 3600)));
      stars = Array.from({ length: count }, (_, index) => {
        const bright = index < count * 0.13;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: bright ? random(1.05, 1.9) : random(0.25, 1.05),
          alpha: bright ? random(0.58, 0.98) : random(0.24, 0.72),
          phase: Math.random() * Math.PI * 2,
          speed: random(0.65, 1.8),
          parallax: random(0.2, 1),
          color: Math.random() > 0.82 ? '190, 174, 255' : Math.random() > 0.52 ? '174, 205, 255' : '226, 235, 255',
          sparkle: bright && Math.random() > 0.55,
        };
      });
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

    const addShootingStar = () => {
      shootingStars.push({
        x: random(width * 0.25, width * 1.05),
        y: random(-30, height * 0.48),
        vx: random(-7.5, -4.5),
        vy: random(3.2, 5.2),
        life: 0,
        maxLife: random(34, 58),
        length: random(65, 125),
      });
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      const t = reducedMotion ? 0 : time * 0.001;

      for (const star of stars) {
        const shimmer = reducedMotion ? 1 : 0.66 + (Math.sin(t * star.speed + star.phase) + 1) * 0.17;
        const x = star.x - pointer.x * 12 * star.parallax;
        const y = star.y - pointer.y * 9 * star.parallax;
        const alpha = Math.min(1, star.alpha * shimmer);

        if (star.sparkle) {
          const glow = context.createRadialGradient(x, y, 0, x, y, star.radius * 7);
          glow.addColorStop(0, `rgba(${star.color}, ${alpha * 0.42})`);
          glow.addColorStop(1, `rgba(${star.color}, 0)`);
          context.fillStyle = glow;
          context.beginPath();
          context.arc(x, y, star.radius * 7, 0, Math.PI * 2);
          context.fill();

          context.strokeStyle = `rgba(210, 224, 255, ${alpha * 0.38})`;
          context.lineWidth = 0.65;
          context.beginPath();
          context.moveTo(x - star.radius * 3.2, y);
          context.lineTo(x + star.radius * 3.2, y);
          context.moveTo(x, y - star.radius * 3.2);
          context.lineTo(x, y + star.radius * 3.2);
          context.stroke();
        }

        context.beginPath();
        context.fillStyle = `rgba(${star.color}, ${alpha})`;
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();
      }

      if (!reducedMotion) {
        if (time - lastMeteor > random(5200, 9800) && shootingStars.length < 1) {
          addShootingStar();
          lastMeteor = time;
        }

        shootingStars = shootingStars.filter((meteor) => meteor.life < meteor.maxLife);
        for (const meteor of shootingStars) {
          meteor.life += 1;
          meteor.x += meteor.vx;
          meteor.y += meteor.vy;
          const fade = Math.sin((meteor.life / meteor.maxLife) * Math.PI);
          const tailX = meteor.x - meteor.vx * (meteor.length / 7);
          const tailY = meteor.y - meteor.vy * (meteor.length / 7);
          const trail = context.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
          trail.addColorStop(0, `rgba(222, 235, 255, ${fade * 0.85})`);
          trail.addColorStop(1, 'rgba(142, 169, 255, 0)');
          context.strokeStyle = trail;
          context.lineWidth = 1.7;
          context.beginPath();
          context.moveTo(meteor.x, meteor.y);
          context.lineTo(tailX, tailY);
          context.stroke();
          context.fillStyle = `rgba(235, 243, 255, ${fade})`;
          context.beginPath();
          context.arc(meteor.x, meteor.y, 1.5, 0, Math.PI * 2);
          context.fill();
        }

        frame = window.requestAnimationFrame(draw);
      }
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
