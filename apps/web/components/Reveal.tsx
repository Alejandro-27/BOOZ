"use client";

import { cn } from "@/lib/utils";
import { useInView } from "@/hooks/useInView";

/**
 * Componente de reveal al entrar al viewport con IntersectionObserver.
 * Compatible con todos los navegadores (Safari, Firefox, Chrome).
 *
 * Intensidad alta: el elemento sube desde 2rem y opacidad 0 → 1,
 * lo que se nota claramente al hacer scroll.
 *
 * @param children - Contenido a animar
 * @param className - Clases adicionales
 * @param delay - Retraso en ms antes de iniciar la animación
 * @param once - Si true, solo se anima la primera vez (default: true)
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, inView } = useInView({
    threshold: 0.1,
    rootMargin: "0px 0px -10% 0px",
  });

  // Clases de animación: sube desde 2rem, opacidad 0, escala 0.95
  // Al entrar: translateY(0), opacidad 1, escala 1
  // Transición de 0.8s con ease-out para que se sienta premium
  const animateClasses = cn(
    "transition-all duration-800 ease-out",
    inView
      ? "opacity-100 translate-y-0 scale-100"
      : "opacity-0 translate-y-[2rem] scale-95",
    delay > 0 && `transition-delay-[${delay}ms]`,
  );

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={cn(animateClasses, className)}>
      {children}
    </div>
  );
}
