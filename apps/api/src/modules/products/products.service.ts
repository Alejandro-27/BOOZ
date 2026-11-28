import type { ProductImage } from "@zapateria/shared";
import { generarSlug } from "../../shared/utils";
import type { UploadService } from "../upload/upload.service";
import { extraerPublicId } from "../upload/upload.utils";
import { InvalidPriceError, ProductNotFoundError } from "./products.errors";
import type { ProductsRepository } from "./products.repository";
import type {
  CreateProductData,
  CreateProductInput,
  Product,
  ProductFilters,
  UpdateProductInput,
} from "./products.types";

/** Reglas de negocio del catálogo. No conoce HTTP ni Supabase. */
export class ProductsService {
  constructor(
    private readonly repositorio: ProductsRepository,
    private readonly imagenes: UploadService,
  ) {}

  /** Catálogo público: solo productos activos. */
  obtenerTodos(filtros: ProductFilters = {}): Promise<Product[]> {
    return this.repositorio.findAll({ ...filtros, incluir_inactivos: false });
  }

  /** Panel: incluye borradores (is_active = false). */
  obtenerTodosAdmin(filtros: ProductFilters = {}): Promise<Product[]> {
    return this.repositorio.findAll({ ...filtros, incluir_inactivos: true });
  }

  async obtenerPorSlug(slug: string): Promise<Product> {
    const producto = await this.repositorio.findBySlug(slug);

    if (!producto) {
      throw new ProductNotFoundError();
    }

    return producto;
  }

  obtenerDestacados(): Promise<Product[]> {
    return this.repositorio.findAll({ estado: "featured", incluir_inactivos: false });
  }

  async crear(input: CreateProductInput): Promise<Product> {
    const slug = input.slug ?? generarSlug(input.name);

    this.validarPrecio(input.price, input.sale_price);

    const datos: CreateProductData = { ...input, slug };
    return this.repositorio.create(datos);
  }

  async actualizar(id: string, input: UpdateProductInput): Promise<Product> {
    const existente = await this.repositorio.findById(id);

    if (!existente) {
      throw new ProductNotFoundError();
    }

    const precioFinal = input.price ?? existente.price;
    const ofertaFinal =
      input.sale_price === undefined ? existente.sale_price : input.sale_price;

    this.validarPrecio(precioFinal, ofertaFinal);

    const actualizado = await this.repositorio.update(id, input);

    // Después de guardar: lo que la base ya no referencia se borra del storage.
    if (input.images) {
      const vigentes = new Set(input.images.map((imagen) => imagen.url));
      await this.borrarImagenes(
        existente.images.filter((imagen) => !vigentes.has(imagen.url)),
      );
    }

    return actualizado;
  }

  async eliminar(id: string): Promise<void> {
    const existente = await this.repositorio.findById(id);

    if (!existente) {
      throw new ProductNotFoundError();
    }

    await this.repositorio.delete(id);
    await this.borrarImagenes(existente.images);
  }

  /** Borra en Cloudinary; ignora URLs externas y fallos (quedan en el log). */
  private async borrarImagenes(imagenes: ProductImage[]): Promise<void> {
    const publicIds = [
      ...new Set(
        imagenes
          .map((imagen) => extraerPublicId(imagen.url))
          .filter((publicId): publicId is string => publicId !== null),
      ),
    ];

    await Promise.all(publicIds.map((publicId) => this.imagenes.eliminar(publicId)));
  }

  private validarPrecio(precio: number, oferta: number | null): void {
    if (oferta !== null && oferta >= precio) {
      throw new InvalidPriceError();
    }
  }
}
