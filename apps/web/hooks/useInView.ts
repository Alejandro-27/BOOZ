"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hook que detecta cuando un elemento entra al viewport.
 * Solo se activa una vez (unobserve) para no re-animar al volver a entrar.
 *
 * @param options - Opciones de IntersectionObserver. Por defecto:
 *   - threshold: 0.1 (el 10% del elemento visible dispara el reveal)
 *   - rootMargin: '0px 0px -10% 0px' (dispara un poco antes de que entre completamente)
 * @returns { ref, inView } - ref para adjuntar al elemento, inView booleano si ya entró
 */
export function useInView<T extends HTMLElement>(
  options?: IntersectionObserverInit,
) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setInView(true);
          observer.unobserve(el); // Solo una vez, no re-animar al volver a entrar
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -10% 0px",
        ...options,
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}
