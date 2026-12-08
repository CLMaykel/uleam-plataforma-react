export function leerArchivoComoDataUrl(file) {
  return new Promise((resolve) => {
    if (!file || file.size > 2.5 * 1024 * 1024) {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export function formatearFechaGrupo(fechaStr) {
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) return 'Próximas actividades';
  return fecha.toLocaleDateString('es-EC', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatearHoraActividad(fechaStr) {
  const fecha = new Date(fechaStr);
  if (Number.isNaN(fecha.getTime())) return '23:59';
  return fecha.toLocaleTimeString('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}