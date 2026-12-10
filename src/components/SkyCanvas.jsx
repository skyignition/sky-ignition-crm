"use client";

import { useEffect, useRef } from "react";

export default function SkyCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isPaused = document.hidden;

    let stars = [];
    let shootingStars = [];
    let lastTime = 0;
    let nextMeteorTimer = 2800 + Math.random() * 4200;

    function createStars(w, h) {
      const area = w * h;
      const count = Math.min(140, Math.max(55, Math.floor(area / 14500)));
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.45 + Math.random() * 1.05,
          baseAlpha: 0.14 + Math.random() * 0.46,
          twinkleSpeed: 0.00035 + Math.random() * 0.0009,
          phase: Math.random() * Math.PI * 2,
          warmTint: Math.random() < 0.08,
        });
      }
      return list;
    }

    function spawnShootingStar() {
      const startX = width * (0.15 + Math.random() * 0.75);
      const startY = height * (0.04 + Math.random() * 0.35);
      const angle = (22 + Math.random() * 18) * (Math.PI / 180);
      const speed = 0.28 + Math.random() * 0.18; // slow, calm drift
      const length = 70 + Math.random() * 65;
      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length,
        age: 0,
        life: 1100 + Math.random() * 650,
      });
    }

    function drawStatic(now = 0) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = prefersReducedMotion
          ? s.baseAlpha
          : s.baseAlpha * (0.65 + 0.35 * Math.sin(now * s.twinkleSpeed + s.phase));

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warmTint
          ? `rgba(255, 165, 148, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height);
      drawStatic(performance.now());
    }

    function frame(now) {
      if (isPaused || prefersReducedMotion) {
        rafId = null;
        return;
      }

      const dt = Math.min(50, lastTime ? now - lastTime : 16);
      lastTime = now;

      drawStatic(now);

      nextMeteorTimer -= dt;
      if (nextMeteorTimer <= 0 && shootingStars.length < 2) {
        spawnShootingStar();
        nextMeteorTimer = 5500 + Math.random() * 7500;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.age += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        const progress = m.age / m.life;
        if (progress >= 1 || m.x > width + 120 || m.y > height + 120) {
          shootingStars.splice(i, 1);
          continue;
        }

        const fade = Math.sin(progress * Math.PI);
        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.length;
        const tailY = m.y - (m.vy / speedMag) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(0.55 * fade).toFixed(3)})`);
        grad.addColorStop(0.3, `rgba(255, 110, 92, ${(0.22 * fade).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function startLoop() {
      if (prefersReducedMotion || isPaused || rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function handleVisibilityChange() {
      isPaused = document.hidden;
      if (isPaused) {
        stopLoop();
      } else {
        startLoop();
      }
    }

    function handleReducedMotionChange(e) {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        shootingStars = [];
        drawStatic(0);
      } else {
        startLoop();
      }
    }

    resize();
    if (!prefersReducedMotion && !isPaused) {
      startLoop();
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
