import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../../config/cloudinary";
import { logger } from "../../lib/logger";
import { UploadError } from "./upload.errors";
import type { UploadResponse } from "./upload.types";

/** Lógica de subida a Cloudinary. No conoce HTTP. */
export class UploadService {
  async subir(buffer: Buffer): Promise<UploadResponse> {
    try {
      const resultado = await new Promise<UploadApiResponse>((resolver, rechazador) => {
        const flujo = cloudinary.uploader.upload_stream(
          { folder: "zapateria", resource_type: "image" },
          (error, resultadoSubida) => {
            if (error || !resultadoSubida) {
              rechazador(error ?? new Error("Cloudinary no devolvió un resultado"));
              return;
            }
            resolver(resultadoSubida);
          },
        );

        flujo.end(buffer);
      });

      return { url: resultado.secure_url, public_id: resultado.public_id };
    } catch {
      throw new UploadError();
    }
  }

  /**
   * Borra un recurso de Cloudinary. `not found` cuenta como éxito: el objetivo
   * es que no quede huérfano. Nunca lanza, para no tumbar una operación que ya
   * se guardó en la base de datos.
   */
  async eliminar(publicId: string): Promise<boolean> {
    try {
      const { result } = await cloudinary.uploader.destroy(publicId);

      if (result === "ok" || result === "not found") {
        return true;
      }

      logger.warn({ publicId, result }, "Cloudinary no eliminó la imagen");
      return false;
    } catch (error) {
      logger.warn({ err: error, publicId }, "Error al eliminar la imagen de Cloudinary");
      return false;
    }
  }
}
