"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Selector de tema: ciclo light → dark → system → light.
 *
 * - Icono que refleja el modo actual (sol, luna o monitor).
 * - aria-label dinámico para lectores de pantalla.
 * - Respeta prefers-reduced-motion (sin animación si el usuario lo desea).
 * - Se monta tras la hidratación para evitar FOUC.
 */
interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="w-9 h-9" />;
  }

  const themes = [
    { value: "light", icon: Sun, label: "Modo claro" },
    { value: "dark", icon: Moon, label: "Modo oscuro" },
    { value: "system", icon: Monitor, label: "Seguir sistema" },
  ];

  // Ciclo: light → dark → system → light
  const cycleTheme = () => {
    const current = themes.findIndex((t) => t.value === theme);
    const next = themes[current >= 0 ? (current + 1) % themes.length : 0];
    if (!next) return;
    setTheme(next.value);
  };

  const currentIcon = themes.find((t) => t.value === theme)?.icon ?? Sun;
  const Icon = currentIcon;

  const reduceMotion = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <button
      onClick={cycleTheme}
      aria-label={`Cambiar tema (actual: ${theme})`}
      className={cn(
        "w-9 h-9 rounded-full flex items-center justify-center",
        className,
        "bg-[var(--bg-card)] border border-[var(--border)]",
        "hover:bg-[var(--bg-elevated)] transition-colors",
        reduceMotion && "transition-none",
      )}
    >
      <Icon size={16} className="text-[var(--text)]" aria-hidden />
    </button>
  );
}
