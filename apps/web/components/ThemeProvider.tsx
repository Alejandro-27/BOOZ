"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

/**
 * Proveedor de tema claro/oscuro para toda la app.
 *
 * - attribute="data-theme": escribe el tema en <html data-theme="light|dark|system">
 * - defaultTheme="system": arranca siguiendo la preferencia del SO
 * - enableSystem: activa la detección de prefers-color-scheme
 * - storageKey="booz-theme": persiste la elección en localStorage
 * - disableTransitionOnChange={false}: permite la transición suave de 200 ms
 *   (se combina con la clase .theme-transitioning en globals.css)
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="booz-theme"
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
