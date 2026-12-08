import { guardarEnAlmacenamiento, leerDeAlmacenamiento } from "./almacenamiento.js";

const URL_SERVICIO_SOPORTE = "https://jsonplaceholder.typicode.com/users?_limit=3";
const CLAVE_CACHE_SERVICIO = "uleam_cache_servicio_web";

export async function obtenerContactosSoporteRemoto() {
  try {
    const respuesta = await fetch(URL_SERVICIO_SOPORTE);
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const contactosFormateados = datos.map((item) => ({
      id: item.id,
      nombre: item.name,
      correo: item.email,
      area: item.company?.name || "Soporte Académico"
    }));

    guardarEnAlmacenamiento(CLAVE_CACHE_SERVICIO, contactosFormateados);
    return { origen: "red", datos: contactosFormateados };
  } catch (error) {
    console.warn("Fallo al consultar servicio web; usando caché local:", error);
    const cache = leerDeAlmacenamiento(CLAVE_CACHE_SERVICIO, []);
    return { origen: "localStorage", datos: cache };
  }
}