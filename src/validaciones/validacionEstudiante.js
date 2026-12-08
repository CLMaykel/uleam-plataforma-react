export const MAXIMO_CURSOS_ESTUDIANTE = 3;

const EXTENSIONES_ENTREGA_PERMITIDAS = ['.pdf', '.doc', '.docx', '.txt', '.zip'];
const TAMANO_MAXIMO_ENTREGA_BYTES = 10 * 1024 * 1024; // 10 MB

export function validarMatriculaCurso(cursos, cursoId) {
  const listaCursos = Array.isArray(cursos) ? cursos : [];
  const curso = listaCursos.find((c) => c.id === cursoId);

  if (!curso) {
    return { valido: false, error: 'El curso seleccionado no existe.' };
  }

  if (curso.enrolled) {
    return { valido: false, error: `Ya estás matriculado en "${curso.title}".` };
  }

  const cantidadMatriculados = listaCursos.filter((c) => c.enrolled).length;
  if (cantidadMatriculados >= MAXIMO_CURSOS_ESTUDIANTE) {
    return {
      valido: false,
      error: `Límite alcanzado: solo puedes estar matriculado en un máximo de ${MAXIMO_CURSOS_ESTUDIANTE} cursos simultáneamente.`
    };
  }

  return { valido: true, curso };
}

export function validarDesmatriculaCurso(curso) {
  if (!curso) {
    return { valido: false, error: 'Curso no encontrado.' };
  }

  if (curso.enrolled) {
    return {
      valido: false,
      error: `Ya estás matriculado en "${curso.title}". Una vez matriculado no puedes salirte del curso.`
    };
  }

  return { valido: true };
}

export function validarEntregaTarea(textoRespuesta, archivo) {
  const textoLimpio = (textoRespuesta || '').trim();

  if (!textoLimpio && !archivo) {
    return {
      valido: false,
      error: 'Debes escribir una respuesta/enlace o adjuntar un archivo para enviar la entrega.'
    };
  }

  if (textoLimpio.length > 1000) {
    return {
      valido: false,
      error: 'La respuesta o enlace no puede superar los 1000 caracteres.'
    };
  }

  let infoArchivo = null;
  if (archivo) {
    const nombreMinuscula = (archivo.name || '').toLowerCase();
    const extensionValida = EXTENSIONES_ENTREGA_PERMITIDAS.some((ext) =>
      nombreMinuscula.endsWith(ext)
    );

    if (!extensionValida) {
      return {
        valido: false,
        error: 'Formato de archivo no permitido. Usa PDF, DOC, DOCX, TXT o ZIP.'
      };
    }

    if (archivo.size > TAMANO_MAXIMO_ENTREGA_BYTES) {
      return {
        valido: false,
        error: 'El archivo supera el tamaño máximo permitido de 10 MB.'
      };
    }

    infoArchivo = {
      nombre: archivo.name,
      tamano: archivo.size
    };
  }

  return {
    valido: true,
    textoLimpio,
    infoArchivo
  };
}

export function validarPerfilEstudiante(nombre, biografia) {
  const nombreLimpio = (nombre || '').trim();
  const bioLimpia = (biografia || '').trim();

  if (nombreLimpio.length < 3 || nombreLimpio.length > 80) {
    return {
      valido: false,
      error: 'El nombre completo debe tener entre 3 y 80 caracteres.'
    };
  }

  if (bioLimpia.length > 300) {
    return {
      valido: false,
      error: 'La biografía no puede superar los 300 caracteres.'
    };
  }

  return {
    valido: true,
    nombreLimpio,
    bioLimpia
  };
}