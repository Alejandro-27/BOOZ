"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { ProductColor } from "@zapateria/shared";
import {
  AlignLeft,
  BadgeDollarSign,
  Check,
  Edit2,
  Images,
  Info,
  Loader2,
  Palette,
  Plus,
  Ruler,
  Wand2,
  X,
} from "lucide-react";
import {
  actualizarConfiguracion,
  actualizarProducto,
  crearProducto,
  listarCategoriasAdmin,
  obtenerConfiguracion,
} from "@/lib/api-admin";
import type { ProductoConCategoria } from "@/lib/api";
import { COLORES, TALLAS } from "@/lib/constantes";
import { esquemaProducto, type EntradaProducto, type SalidaProducto } from "@/lib/esquemas-admin";
import { cn, generarSlug } from "@/lib/utils";
import { Alerta, Campo, claseInput } from "./Campo";
import { useAviso } from "@/components/Toasts";
import { ImageUploader } from "./ImageUploader";
import { Seccion } from "./Seccion";

const ESTADOS = [
  { valor: "available", etiqueta: "Disponible" },
  { valor: "featured", etiqueta: "Destacado" },
  { valor: "soldout", etiqueta: "Agotado" },
  { valor: "coming", etiqueta: "Próximamente" },
] as const;

function valoresIniciales(producto?: ProductoConCategoria): EntradaProducto {
  return {
    name: producto?.name ?? "",
    slug: producto?.slug ?? "",
    sku: producto?.sku ?? "",
    category_id: producto?.category_id ?? "",
    short_description: producto?.short_description ?? "",
    long_description: producto?.long_description ?? "",
    price: producto ? String(producto.price / 100) : "",
    sale_price: producto?.sale_price != null ? String(producto.sale_price / 100) : "",
    stock: producto?.stock != null ? String(producto.stock) : "",
    material: producto?.material ?? "",
    status: producto?.status ?? "available",
    sizes: producto?.sizes ?? [],
    colors: producto?.colors ?? [],
    images: producto?.images ?? [],
    tags: producto?.tags ?? [],
    is_active: producto?.is_active ?? true,
  };
}

interface Props {
  producto?: ProductoConCategoria;
}

export function ProductForm({ producto }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const avisar = useAviso();
  const [error, setError] = useState<string | null>(null);

  const { data: categorias = [] } = useQuery({
    queryKey: ["categorias-admin"],
    queryFn: listarCategoriasAdmin,
  });

  // Colores personalizados persistidos en store_config; la base es COLORES.
  const { data: configuracion } = useQuery({
    queryKey: ["configuracion-admin"],
    queryFn: obtenerConfiguracion,
  });
  const personalizados = configuracion?.available_colors ?? [];
  const listaColores = [
    ...COLORES.map((color) => ({ name: color.nombre, hex: color.hex, personalizado: false })),
    ...personalizados.map((color) => ({ ...color, personalizado: true })),
  ];

  const [nuevoColor, setNuevoColor] = useState("");
  const [nuevoHex, setNuevoHex] = useState("#808080");

  // Modo edición de un color personalizado existente
  const [editandoColor, setEditandoColor] = useState<string | null>(null);
  const [nombreEdit, setNombreEdit] = useState("");
  const [hexEdit, setHexEdit] = useState("#808080");

  const guardarColores = useMutation({
    mutationFn: (coloresDisponibles: ProductColor[]) =>
      actualizarConfiguracion({ available_colors: coloresDisponibles }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["configuracion-admin"] }),
    onError: () => avisar("error", "No se pudieron guardar los colores."),
  });

  const form = useForm<EntradaProducto, unknown, SalidaProducto>({
    resolver: zodResolver(esquemaProducto),
    defaultValues: valoresIniciales(producto),
  });

  const guardar = useMutation({
    mutationFn: (datos: SalidaProducto) =>
      producto ? actualizarProducto(producto.id, datos) : crearProducto(datos),
    onSuccess: () => {
      avisar("exito", producto ? "Producto actualizado." : "Producto creado.");
      void queryClient.invalidateQueries({ queryKey: ["productos-admin"] });
      router.push("/admin/productos");
    },
    onError: (fallo) => {
      const mensaje = fallo instanceof Error ? fallo.message : "No se pudo guardar el producto.";
      setError(mensaje);
      avisar("error", mensaje);
    },
  });

  const tallas = form.watch("sizes") ?? [];
  const colores = form.watch("colors") ?? [];
  const imagenes = form.watch("images") ?? [];
  const nombre = form.watch("name") ?? "";

  const alternarTalla = (talla: string) => {
    form.setValue(
      "sizes",
      tallas.includes(talla) ? tallas.filter((valor) => valor !== talla) : [...tallas, talla],
      { shouldValidate: true },
    );
  };

  const alternarColor = (color: ProductColor) => {
    const yaSeleccionado = colores.some((valor) => valor.name === color.name);
    form.setValue(
      "colors",
      yaSeleccionado ? colores.filter((valor) => valor.name !== color.name) : [...colores, color],
      { shouldValidate: true },
    );
  };

  /** Agrega un color personalizado: lo persiste y lo selecciona de una vez. Envía
   * el array COMPLETO de colores personalizados (no solo el nuevo) para evitar
   * perder colores si hubo actualizaciones concurrentes. */
  const agregarColor = () => {
    const nombreColor = nuevoColor.trim();

    if (!nombreColor) return;
    if (listaColores.some((color) => color.name.toLowerCase() === nombreColor.toLowerCase())) {
      avisar("aviso", "Ese color ya existe.");
      return;
    }

    const color: ProductColor = { name: nombreColor, hex: nuevoHex };
    guardarColores.mutate([...personalizados, color], {
      onSuccess: () => {
        form.setValue("colors", [...colores, color], { shouldValidate: true });
        setNuevoColor("");
      },
      onError: (fallo) => {
        const mensaje =
          fallo instanceof Error ? fallo.message : "No se pudo agregar el color.";
        avisar("error", mensaje);
      },
    });
  };

  /** Entra en modo edición de un color personalizado existente. */
  const iniciarEdicion = (color: ProductColor) => {
    setEditandoColor(color.name);
    setNombreEdit(color.name);
    setHexEdit(color.hex);
  };

  /** Guarda los cambios de un color en edición. Si cambió el nombre, también se
   * actualiza en los colores seleccionados del producto para mantener consistencia. */
  const guardarEdicion = () => {
    const nombreNuevo = nombreEdit.trim();

    if (!nombreNuevo) {
      avisar("error", "El nombre no puede estar vacío.");
      return;
    }

    const colorExistente = personalizados.find((c) => c.name === editandoColor);
    if (!colorExistente) {
      setEditandoColor(null);
      return;
    }

    const colorActualizado: ProductColor = {
      name: nombreNuevo,
      hex: hexEdit,
    };

    const siguientes = personalizados.map((c) =>
      c.name === editandoColor ? colorActualizado : c,
    );

    guardarColores.mutate(siguientes, {
      onSuccess: () => {
        // Si cambió el nombre, actualizar también los colores seleccionados del producto
        if (nombreNuevo !== editandoColor) {
          form.setValue(
            "colors",
            colores.map((c) =>
              c.name === editandoColor ? { ...c, name: nombreNuevo } : c,
            ),
            { shouldValidate: true },
          );
        }
        setEditandoColor(null);
      },
      onError: (fallo) => {
        const mensaje =
          fallo instanceof Error ? fallo.message : "No se pudo editar el color.";
        avisar("error", mensaje);
      },
    });
  };

  /** Cancela el modo edición sin guardar. */
  const cancelarEdicion = () => {
    setEditandoColor(null);
    setNombreEdit("");
    setHexEdit("#808080");
  };

  /** Quita un color personalizado de la lista y de la selección actual. Envía
   * el array COMPLETO restante. */
  const eliminarColor = (nombreColor: string) => {
    const siguientes = personalizados.filter((color) => color.name !== nombreColor);

    guardarColores.mutate(siguientes, {
      onSuccess: () => {
        avisar("exito", "Color eliminado.");
        if (colores.some((color) => color.name === nombreColor)) {
          form.setValue(
            "colors",
            colores.filter((color) => color.name !== nombreColor),
            { shouldValidate: true },
          );
        }
      },
      onError: (fallo) => {
        const mensaje =
          fallo instanceof Error ? fallo.message : "No se pudo eliminar el color.";
        avisar("error", mensaje);
      },
    });
  };

  const errores = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(
        (datos) => {
          setError(null);
          guardar.mutate(datos);
        },
        () => avisar("aviso", "Faltan campos por completar. Revisa los datos marcados."),
      )}
      className="space-y-5"
      noValidate
    >
      {error && <Alerta>{error}</Alerta>}

      <Seccion
        titulo="Información básica"
        icono={<Info className="size-4 text-terracota" aria-hidden />}
      >
        <Campo etiqueta="Nombre" htmlFor="name" error={errores.name?.message} required>
          <input
            id="name"
            {...form.register("name")}
            placeholder="Ej: Oxford Negro Clásico"
            className={claseInput}
          />
        </Campo>

        <Campo
          etiqueta="Slug"
          htmlFor="slug"
          error={errores.slug?.message}
          ayuda="Se usa en la URL del producto."
          required
        >
          <div className="flex gap-2">
            <input
              id="slug"
              {...form.register("slug")}
              placeholder="ej: oxford-negro-clasico"
              className={claseInput}
            />
            <button
              type="button"
              onClick={() => form.setValue("slug", generarSlug(nombre), { shouldValidate: true })}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium transition-all duration-200 hover:border-[var(--text)] hover:bg-[var(--border)]/10 active:scale-[0.98]"
            >
              <Wand2 className="size-3.5" aria-hidden />
              Generar
            </button>
          </div>
        </Campo>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Campo etiqueta="SKU" htmlFor="sku" error={errores.sku?.message} required>
            <input
              id="sku"
              {...form.register("sku")}
              placeholder="Ej: OXF-NEG-38"
              className={claseInput}
            />
          </Campo>

          <Campo
            etiqueta="Categoría"
            htmlFor="category_id"
            error={errores.category_id?.message}
            required
          >
            <select id="category_id" {...form.register("category_id")} className={claseInput}>
              <option value="">Selecciona una categoría</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.name}
                </option>
              ))}
            </select>
          </Campo>

          <Campo etiqueta="Estado" htmlFor="status" error={errores.status?.message}>
            <select id="status" {...form.register("status")} className={claseInput}>
              {ESTADOS.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.etiqueta}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-sm border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-colors duration-200 hover:border-[var(--border)]">
          <input
            type="checkbox"
            {...form.register("is_active")}
            className="mt-0.5 size-4 accent-terracota"
          />
          <span>
            <span className="block text-sm font-medium">Publicado en el catálogo</span>
            <span className="block text-xs text-[var(--text-muted)]">
              Si lo desmarcas, el producto se guarda como borrador y no se muestra en la tienda.
            </span>
          </span>
        </label>
      </Seccion>

      <Seccion
        titulo="Precios e inventario"
        icono={<BadgeDollarSign className="size-4 text-terracota" aria-hidden />}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo etiqueta="Precio (COP)" htmlFor="price" error={errores.price?.message} required>
            <input
              id="price"
              type="text"
              inputMode="decimal"
              {...form.register("price")}
              placeholder="Ej: 1899.00"
              className={claseInput}
            />
          </Campo>

          <Campo
            etiqueta="Precio de oferta"
            htmlFor="sale_price"
            error={errores.sale_price?.message}
            ayuda="Vacío si no hay oferta."
          >
            <input
              id="sale_price"
              type="text"
              inputMode="decimal"
              {...form.register("sale_price")}
              placeholder="Ej: 1599.00"
              className={claseInput}
            />
          </Campo>

          <Campo
            etiqueta="Stock"
            htmlFor="stock"
            error={errores.stock?.message}
            ayuda="Vacío si no se controla."
          >
            <input
              id="stock"
              type="text"
              inputMode="numeric"
              {...form.register("stock")}
              placeholder="Ej: 15"
              className={claseInput}
            />
          </Campo>
        </div>
      </Seccion>

      <Seccion
        titulo="Descripción"
        icono={<AlignLeft className="size-4 text-terracota" aria-hidden />}
      >
        <Campo
          etiqueta="Descripción corta"
          htmlFor="short_description"
          error={errores.short_description?.message}
        >
          <textarea
            id="short_description"
            rows={2}
            {...form.register("short_description")}
            placeholder="Ej: Zapato de cuero pulido con suela antideslizante"
            className={claseInput}
          />
        </Campo>

        <Campo
          etiqueta="Descripción larga"
          htmlFor="long_description"
          error={errores.long_description?.message}
        >
          <textarea
            id="long_description"
            rows={5}
            {...form.register("long_description")}
            placeholder="Ej: Confeccionado en cuero vacuno de primera calidad, ideal para ocasiones formales..."
            className={claseInput}
          />
        </Campo>

        <Campo etiqueta="Material" htmlFor="material" error={errores.material?.message}>
          <input
            id="material"
            {...form.register("material")}
            placeholder="Ej: Cuero vacuno"
            className={claseInput}
          />
        </Campo>
      </Seccion>

      <Seccion titulo="Tallas" icono={<Ruler className="size-4 text-terracota" aria-hidden />}>
        <div className="flex flex-wrap gap-2">
          {TALLAS.map((talla) => {
            const activa = tallas.includes(talla);
            return (
              <button
                key={talla}
                type="button"
                onClick={() => alternarTalla(talla)}
                aria-pressed={activa}
                className={cn(
                  "min-w-11 rounded-sm border px-3 py-2 text-sm transition-all duration-200 active:scale-[0.98]",
                  activa
                    ? "border-[var(--terracota)] bg-[var(--terracota)]/10 font-medium text-[var(--terracota)]"
                    : "border-[var(--border)] hover:border-[var(--border)] hover:bg-[var(--border)]/10",
                )}
              >
                {talla}
              </button>
            );
          })}
        </div>
      </Seccion>

      <Seccion titulo="Colores" icono={<Palette className="size-4 text-terracota" aria-hidden />}>
        {editandoColor ? (
          // Modo edición: formulario para editar el color seleccionado
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={nombreEdit}
                onChange={(evento) => setNombreEdit(evento.target.value)}
                placeholder="Nombre del color"
                className="rounded-lg border-[var(--border)] px-3 py-1.5 text-sm outline-none transition-all duration-200 focus:border-[var(--terracota)] focus:ring-2 focus:ring-[var(--terracota)]/15 sm:w-44"
              />
              <input
                type="color"
                value={hexEdit}
                onChange={(evento) => setHexEdit(evento.target.value)}
                aria-label="Tono del color"
                className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border-[var(--border)] bg-[var(--bg-elevated)] p-1"
              />
              <button
                type="button"
                onClick={guardarEdicion}
                disabled={guardarColores.isPending}
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--terracota)] text-[var(--bg)] transition-all duration-200 hover:brightness-110 active:scale-[0.95] disabled:opacity-60"
              >
                ✓
              </button>
              <button
                type="button"
                onClick={cancelarEdicion}
                className="grid size-8 shrink-0 place-items-center rounded-lg border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] transition-all duration-200 hover:bg-[var(--border)]/10 active:scale-[0.95]"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Editando color personalizado. Los cambios se aplican a los productos que lo usan.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {listaColores.map((color) => {
              const activo = colores.some((valor) => valor.name === color.name);
              return (
                <div key={color.name}>
                  <div
                    onClick={() => alternarColor({ name: color.name, hex: color.hex })}
                    role="button"
                    tabIndex={0}
                    aria-pressed={activo}
                    className={cn(
                      // Base: píldora flexible
                      "group inline-flex items-center rounded-full border transition-all duration-200 cursor-pointer",
                      // Tamaños responsive: 44px en móvil (WCAG), 36px en desktop
                      "h-11 md:h-9",
                      // Espaciado: espacio interno para botones en móvil, externos en desktop
                      "pl-3 pr-1 md:pl-3 md:pr-8",
                      // Estado seleccionado
                      activo
                        ? "border-terracota bg-terracota/10 font-medium text-terracota"
                        : "border-stone-300 bg-white text-carbon hover:border-stone-400",
                    )}
                  >
                    {/* Punto de color */}
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden
                    />

                    {/* Nombre del color */}
                    <span className="ml-2 text-sm font-medium whitespace-nowrap">
                      {color.name}
                    </span>

                    {/* Check de seleccionado */}
                    {activo && (
                      <Check className="ml-1.5 text-terracota shrink-0" />
                    )}

                    {/* ===== BOTONES MÓVIL: inline, siempre visibles, área táctil 44px ===== */}
                    {color.personalizado && (
                      <div className="md:hidden flex items-center gap-0.5 ml-1 pl-1 border-l border-stone-300/50">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            iniciarEdicion(color);
                          }}
                          aria-label={`Editar color ${color.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center
                             text-stone-500 hover:text-terracota active:bg-terracota/10
                             transition-colors"
                        >
                          <Edit2 className="size-4" strokeWidth={2} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            eliminarColor(color.name);
                          }}
                          aria-label={`Eliminar color ${color.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center
                             text-stone-500 hover:text-red-600 active:bg-red-50
                             transition-colors"
                        >
                          <X className="size-4" strokeWidth={2} aria-hidden />
                        </button>
                      </div>
                    )}

                    {/* ===== BOTONES DESKTOP: esquinas, solo con hover ===== */}
                    {color.personalizado && (
                      <>
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(color)}
                          aria-label={`Editar el color ${color.name}`}
                          className="hidden md:flex absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full
                             bg-terracota text-white items-center justify-center
                             opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                          <Edit2 className="size-3" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarColor(color.name)}
                          aria-label={`Eliminar el color ${color.name}`}
                          className="hidden md:flex absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full
                             bg-red-500 text-white items-center justify-center
                             opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                          <X className="size-3" aria-hidden />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* En móvil el input ocupa el ancho disponible y el botón queda al final. */}
        {!editandoColor && (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={nuevoHex}
              onChange={(evento) => setNuevoHex(evento.target.value)}
              aria-label="Tono del nuevo color"
              className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border-[var(--border)] bg-[var(--bg-elevated)] p-1"
            />
            <input
              type="text"
              value={nuevoColor}
              onChange={(evento) => setNuevoColor(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === "Enter") {
                  evento.preventDefault();
                  agregarColor();
                }
              }}
              placeholder="Agregar color..."
              className="w-full min-w-0 rounded-lg border-[var(--border)] px-3 py-1.5 text-sm outline-none transition-all duration-200 placeholder:text-[var(--text-muted)]/70 focus:border-[var(--terracota)] focus:ring-2 focus:ring-[var(--terracota)]/15 sm:w-44"
            />
            <button
              type="button"
              onClick={agregarColor}
              disabled={guardarColores.isPending}
              aria-label="Agregar color"
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--terracota)] text-[var(--bg)] transition-all duration-200 hover:brightness-110 active:scale-[0.95] disabled:opacity-60"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </Seccion>

      <Seccion titulo="Imágenes" icono={<Images className="size-4 text-terracota" aria-hidden />}>
        <ImageUploader
          imagenes={imagenes}
          nombreProducto={nombre || "Producto"}
          onCambio={(nuevas) =>
            form.setValue("images", nuevas, { shouldValidate: true, shouldDirty: true })
          }
        />
      </Seccion>

      <div className="flex flex-col gap-3 border-t-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-end">
        <p className="text-xs text-[var(--text-muted)] sm:mr-auto">* Campos obligatorios</p>
        <Link
          href="/admin/productos"
          className="rounded-sm border-[var(--border)] bg-[var(--bg-elevated)] px-6 py-3 text-center text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300 ease-out hover:border-[var(--text)] hover:shadow-sm active:scale-[0.98]"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={guardar.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--text)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg)] transition-all duration-300 ease-out hover:scale-[1.01] hover:bg-[var(--text)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {guardar.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {guardar.isPending ? "Guardando…" : producto ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
