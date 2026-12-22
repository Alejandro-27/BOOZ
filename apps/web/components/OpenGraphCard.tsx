"use client";

export function OpenGraphCard({
  title,
  subtitle = "BOOZ — Calzado masculino de vestir, hecho con carácter",
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        background: "#1C1917", // color-carbon
        color: "#F5F5F0", // color-hueso
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Playfair Display",
        padding: 40,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 700,
          textAlign: "center",
          lineHeight: 1.1,
          marginBottom: 24,
          color: "#F5F5F0",
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 400,
          textAlign: "center",
          color: "#B49759", // color-laton-fuerte
        }}
      >
        {subtitle}
      </div>
      <div
        style={{
          marginTop: 40,
          width: 120,
          height: 4,
          background: "#B49759",
        }}
      />
    </div>
  );
}
