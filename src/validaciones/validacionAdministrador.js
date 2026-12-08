export const CUPO_MINIMO_CURSO = 5;
export const CUPO_MAXIMO_CURSO = 100;
export const NOMBRE_CURSO_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s\-_:/()]{3,80}$/;

export function validarCursoAdministrador({ nombre, categoria, profesor, cupoCrudo, descripcion, cursosRegistrados }) {
  const nombreLimpio = (nombre || "").trim();
  const categoriaLimpia = (categoria || "").trim();
  const profesorLimpio = (profesor || "").trim();
  const descripcionLimpia = (descripcion || "").trim();
  const cupoTexto = String(cupoCrudo ?? "").trim();

  if (!nombreLimpio || !NOMBRE_CURSO_REGEX.test(nombreLimpio)) {
    return {
      valido: false,
      error: "El nombre del curso debe tener entre 3 y 80 caracteres válidos (sin < ni >)."
    };
  }

  const nombreNormalizado = nombreLimpio.toLowerCase().replace(/\s+/g, " ");
  if (Array.isArray(cursosRegistrados) && cursosRegistrados.includes(nombreNormalizado)) {
    return {
      valido: false,
      error: `Ya existe un curso registrado con el nombre "${nombreLimpio}".`
    };
  }

  if (!categoriaLimpia) {
    return { valido: false, error: "Selecciona una categoría para el curso." };
  }
  if (!profesorLimpio) {
    return { valido: false, error: "Selecciona un profesor responsable." };
  }
  if (cupoTexto === "") {
    return { valido: false, error: "Ingresa el cupo máximo de estudiantes." };
  }

  const cupo = Number(cupoTexto);
  if (!Number.isInteger(cupo) || cupo < CUPO_MINIMO_CURSO || cupo > CUPO_MAXIMO_CURSO) {
    return {
      valido: false,
      error: `El cupo máximo debe ser un número entero entre ${CUPO_MINIMO_CURSO} y ${CUPO_MAXIMO_CURSO} estudiantes.`
    };
  }

  if (descripcionLimpia.length < 10 || descripcionLimpia.length > 500) {
    return {
      valido: false,
      error: "La descripción del curso debe tener entre 10 y 500 caracteres."
    };
  }

  return {
    valido: true,
    datos: {
      nombreLimpio,
      nombreNormalizado,
      categoriaLimpia,
      profesorLimpio,
      cupo,
      descripcionLimpia
    }
  };
}