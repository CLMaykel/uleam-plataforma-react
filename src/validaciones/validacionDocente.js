import { validarArchivoDocente } from "./validacionArchivos.js";

export const TITULO_PUBLICACION_REGEX = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s\-_.:()]{3,100}$/;

export function validarPreguntasOpcionMultiple(elementosPregunta) {
  if (!elementosPregunta || elementosPregunta.length === 0) {
    return { valido: false, error: "Agrega al menos una pregunta de opción múltiple para la evaluación." };
  }

  const preguntas = [];
  for (let i = 0; i < elementosPregunta.length; i++) {
    const item = elementosPregunta[i];
    const enunciado = (item.querySelector(".quiz-q-text")?.value || "").trim();
    const opcionA = (item.querySelector(".quiz-opt-a")?.value || "").trim();
    const opcionB = (item.querySelector(".quiz-opt-b")?.value || "").trim();
    const opcionC = (item.querySelector(".quiz-opt-c")?.value || "").trim();
    const opcionD = (item.querySelector(".quiz-opt-d")?.value || "").trim();
    const correcta = item.querySelector(".quiz-correct-opt")?.value || "A";

    if (enunciado.length < 5) {
      return { valido: false, error: `La Pregunta ${i + 1} debe tener al menos 5 caracteres.` };
    }
    if (!opcionA || !opcionB || !opcionC || !opcionD) {
      return { valido: false, error: `Completa las 4 opciones (A, B, C y D) en la Pregunta ${i + 1}.` };
    }

    preguntas.push({
      enunciado,
      opciones: { A: opcionA, B: opcionB, C: opcionC, D: opcionD },
      correcta
    });
  }

  return { valido: true, preguntas };
}

export function validarPublicacionDocente({ curso, tipoPublicacion, titulo, fechaLimite, descripcion, archivo, elementosPregunta }) {
  const tituloLimpio = (titulo || "").trim();
  const descripcionLimpia = (descripcion || "").trim();
  const fechaLimpia = (fechaLimite || "").trim();

  if (!curso) {
    return { valido: false, error: "Selecciona un curso válido." };
  }
  if (!tituloLimpio || !TITULO_PUBLICACION_REGEX.test(tituloLimpio)) {
    return {
      valido: false,
      error: "El título debe tener entre 3 y 100 caracteres válidos (sin símbolos como < o >)."
    };
  }
  if (!fechaLimpia || Number.isNaN(Date.parse(fechaLimpia))) {
    return { valido: false, error: "Selecciona una fecha y hora límite/disponibilidad válida." };
  }
  if (descripcionLimpia.length < 10 || descripcionLimpia.length > 1000) {
    return {
      valido: false,
      error: "Las instrucciones o resumen deben tener entre 10 y 1000 caracteres."
    };
  }

  const revisionArchivo = validarArchivoDocente(archivo, tipoPublicacion === "Recurso de Clase (PDF/Foto/Video)");
  if (!revisionArchivo.valido) {
    return revisionArchivo;
  }

  let preguntasQuiz = [];
  if (tipoPublicacion === "Evaluación / Examen Virtual") {
    const revisionQuiz = validarPreguntasOpcionMultiple(elementosPregunta);
    if (!revisionQuiz.valido) {
      return revisionQuiz;
    }
    preguntasQuiz = revisionQuiz.preguntas;
  }

  return {
    valido: true,
    datos: {
      curso,
      tipoPublicacion,
      tituloLimpio,
      fechaLimpia,
      descripcionLimpia,
      infoArchivo: revisionArchivo.infoArchivo,
      preguntasQuiz
    }
  };
}

export function validarCalificacionDocente(notaCruda, retroalimentacionCruda) {
  const notaTexto = String(notaCruda ?? "").trim();
  const retroalimentacion = (retroalimentacionCruda || "").trim();

  if (notaTexto === "") {
    return { valido: false, error: "Ingresa una calificación entre 0 y 10." };
  }

  const nota = Number(notaTexto);
  if (!Number.isFinite(nota) || nota < 0 || nota > 10) {
    return { valido: false, error: "La calificación debe ser un número válido entre 0 y 10." };
  }

  if (retroalimentacion.length < 4 || retroalimentacion.length > 500) {
    return {
      valido: false,
      error: "Escribe un mensaje de retroalimentación entre 4 y 500 caracteres."
    };
  }

  return { valido: true, nota: Number(nota.toFixed(1)), retroalimentacion };
}