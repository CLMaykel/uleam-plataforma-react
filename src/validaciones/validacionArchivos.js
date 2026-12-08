export const EXTENSIONES_RECURSO_DOCENTE = ["pdf", "jpg", "jpeg", "png", "webp", "mp4", "webm"];
export const TAMANO_MAX_RECURSO_BYTES = 25 * 1024 * 1024; // 25 MB

export function validarArchivoDocente(archivo, esObligatorio = false) {
  if (!archivo) {
    if (esObligatorio) {
      return {
        valido: false,
        error: "Debes seleccionar un archivo (PDF, foto JPG/PNG/WEBP o video MP4/WEBM) para publicar el recurso."
      };
    }
    return { valido: true, infoArchivo: null };
  }

  const partes = archivo.name.split(".");
  const extension = partes.length > 1 ? partes.pop().toLowerCase() : "";

  if (!EXTENSIONES_RECURSO_DOCENTE.includes(extension)) {
    return {
      valido: false,
      error: `Formato ".${extension || "desconocido"}" no permitido. Usa PDF, JPG, JPEG, PNG, WEBP, MP4 o WEBM.`
    };
  }
  if (archivo.size <= 0) {
    return { valido: false, error: "El archivo seleccionado está vacío." };
  }
  if (archivo.size > TAMANO_MAX_RECURSO_BYTES) {
    return { valido: false, error: "El archivo supera el límite máximo permitido de 25 MB." };
  }

  return {
    valido: true,
    infoArchivo: { nombre: archivo.name, extension, tamano: archivo.size }
  };
}