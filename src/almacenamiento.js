export function guardarEnAlmacenamiento(clave, valor) {
  try {
    const serializado = JSON.stringify(valor);
    localStorage.setItem(clave, serializado);
    return true;
  } catch (error) {
    console.warn(`No se pudo guardar "${clave}" en localStorage:`, error);
    return false;
  }
}

export function leerDeAlmacenamiento(clave, valorPorDefecto = null) {
  try {
    const crudo = localStorage.getItem(clave);
    if (crudo === null || crudo === undefined) {
      return valorPorDefecto;
    }
    return JSON.parse(crudo);
  } catch (error) {
    console.warn(`Error al leer "${clave}" de localStorage; se usa valor por defecto:`, error);
    return valorPorDefecto;
  }
}

export function eliminarDeAlmacenamiento(clave) {
  try {
    localStorage.removeItem(clave);
    return true;
  } catch (error) {
    console.warn(`No se pudo eliminar "${clave}" de localStorage:`, error);
    return false;
  }
}