"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Smooth scroll con Lenis (marcas de lujo: Berluti, John Lobb, Awwwards).
 *
 * Configuración:
 * - duration: 1.2 → suave pero no lento (1.0-1.5 es el rango ideal).
 * - easing: easeOutExpo → acelera al inicio, frena suavemente al final.
 * - smoothWheel: true → interpola la rueda del mouse.
 * - touchMultiplier: 1.5 → scroll táctil más sensible en móvil.
 *
 * Se destruye al desmontar para evitar fugas de memoria.
 * Respeta prefers-reduced-motion automáticamente (Lenis lo maneja).
 */
export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return null;
}
