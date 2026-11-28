/**
 * Devuelve el public_id de una URL de Cloudinary, o null si no es de Cloudinary.
 *
 * https://res.cloudinary.com/demo/image/upload/v123/folder/name.jpg → "folder/name"
 *
 * Función pura: el llamador decide qué hacer con el resultado. Con null debe
 * ignorar el borrado; nunca se intenta destruir un recurso externo.
 */
export function extraerPublicId(url: string): string | null {
  const marcador = "/upload/";
  const posicion = url.indexOf(marcador);

  if (posicion === -1) {
    return null;
  }

  // Sin query string ni fragmento: no forman parte del public_id.
  const ruta = url.slice(posicion + marcador.length).split(/[?#]/)[0] ?? "";
  // La versión (v1234567890/) tampoco forma parte del public_id.
  const sinVersion = ruta.replace(/^v\d+\//, "");
  // La extensión final se deduce del formato al servir la imagen.
  const sinExtension = sinVersion.replace(/\.[^./]+$/, "");

  return sinExtension || null;
}
