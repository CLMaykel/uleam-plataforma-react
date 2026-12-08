import { leerDeAlmacenamiento } from '../almacenamiento.js';

export const CLAVES_DATOS = {
  PUBLICACIONES_DOCENTE: 'uleam_docente_publicaciones',
  ENTREGAS_DOCENTE: 'uleam_docente_entregas',
  CURSOS_ESTUDIANTE: 'uleam_estudiante_cursos',
  CURSOS_ADMIN: 'uleam_admin_cursos_creados',
  PERFIL_ESTUDIANTE: 'uleam_estudiante_perfil'
};

export const CURSOS_BASE_PLATAFORMA = [
  {
    id: 1,
    title: 'Ingeniería de Requisitos',
    desc: 'Captura, especificación, validación y gestión de requisitos de software.',
    category: 'Tecnología',
    instructor: 'Adolfo Meneses',
    enrolled: true
  },
  {
    id: 2,
    title: 'Desarrollo Web',
    desc: 'Construcción de interfaces con HTML, CSS, JavaScript y React.',
    category: 'Tecnología',
    instructor: 'Adolfo Meneses',
    enrolled: true
  },
  {
    id: 3,
    title: 'Bases de Datos y SQL',
    desc: 'Modelado relacional, normalización, consultas SQL e integridad de datos.',
    category: 'Tecnología',
    instructor: 'Carlos Méndez',
    enrolled: false
  },
  {
    id: 4,
    title: 'Arquitectura de Software',
    desc: 'Diseño de sistemas escalables, patrones arquitectónicos y servicios.',
    category: 'Tecnología',
    instructor: 'Adolfo Meneses',
    enrolled: false
  },
  {
    id: 5,
    title: 'Pruebas y Calidad de Software',
    desc: 'Pruebas unitarias, integración, casos de prueba y aseguramiento de calidad.',
    category: 'Calidad',
    instructor: 'Mariana López',
    enrolled: false
  },
  {
    id: 6,
    title: 'Marketing Digital',
    desc: 'Estrategias de posicionamiento en mercados digitales y analítica.',
    category: 'Negocios',
    instructor: 'Mariana López',
    enrolled: false
  },
  {
    id: 7,
    title: 'Diseño UI/UX con Figma',
    desc: 'Creación de prototipos, sistemas de diseño e interfaces interactivas.',
    category: 'Diseño',
    instructor: 'Carlos Méndez',
    enrolled: false
  }
];

export const PUBLICACIONES_INICIALES = [
  {
    id: 101,
    curso: 'Ingeniería de Requisitos',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía Práctica: Especificación de Requisitos (IEEE 830)',
    fechaLimpia: '2026-12-08T08:00',
    descripcionLimpia: 'Documento guía con plantillas de historias de usuario, requisitos funcionales y no funcionales.',
    enlaceExterno: 'https://www.iso.org/standard/72089.html',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 102,
    curso: 'Ingeniería de Requisitos',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Video Clase: Técnicas de Elicitación y Entrevistas',
    fechaLimpia: '2026-12-09T10:00',
    descripcionLimpia: 'Revisión de entrevistas, talleres JAD, prototipado y criterios de aceptación.',
    enlaceExterno: 'https://es.react.dev/learn',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 103,
    curso: 'Ingeniería de Requisitos',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Taller 1: Levantamiento de Requisitos e Historias de Usuario',
    fechaLimpia: '2026-12-10T23:59',
    descripcionLimpia: 'Redacta al menos 8 historias de usuario con criterios de aceptación y prioridad MoSCoW.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 104,
    curso: 'Ingeniería de Requisitos',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Proyecto Práctico: Matriz de Trazabilidad y Casos de Uso',
    fechaLimpia: '2026-12-12T23:59',
    descripcionLimpia: 'Sube tu documento en PDF/Word o pega el enlace con la trazabilidad de requisitos.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 105,
    curso: 'Ingeniería de Requisitos',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Ingeniería de Requisitos',
    fechaLimpia: '2026-12-18T20:00',
    descripcionLimpia: 'Evaluación final integradora sobre elicitación, especificación SRS, validación y trazabilidad.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué describe un requisito funcional en un sistema de software?',
        A: 'El color de los botones y tipografía',
        B: 'Una acción o comportamiento específico que el sistema debe realizar',
        C: 'El costo del servidor en la nube',
        D: 'El horario de trabajo del equipo',
        correcta: 'B'
      },
      {
        enunciado: '¿Cuál de los siguientes es un requisito no funcional?',
        A: 'Registrar matrícula de estudiante',
        B: 'Emitir certificado en PDF',
        C: 'Tiempo de respuesta menor a 2 segundos bajo 500 usuarios concurrentes',
        D: 'Enviar tarea con archivo adjunto',
        correcta: 'C'
      },
      {
        enunciado: '¿Qué documento formaliza los requisitos acordados con el cliente?',
        A: 'SRS (Especificación de Requisitos de Software)',
        B: 'Manual de marca',
        C: 'Factura electrónica',
        D: 'Inventario de hardware',
        correcta: 'A'
      }
    ]
  },
  {
    id: 201,
    curso: 'Desarrollo Web',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía y Video: Componentes, Estado y Hooks en React',
    fechaLimpia: '2026-12-08T14:00',
    descripcionLimpia: 'Material de apoyo sobre arquitectura modular en React, useState, useEffect y persistencia.',
    enlaceExterno: 'https://es.react.dev/learn',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 202,
    curso: 'Desarrollo Web',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía Práctica: Validaciones, Fetch y localStorage',
    fechaLimpia: '2026-12-10T11:00',
    descripcionLimpia: 'Buenas prácticas para validar formularios, consumir servicios remotos y respaldar datos en localStorage.',
    enlaceExterno: 'https://developer.mozilla.org/es/docs/Web/API/Window/localStorage',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 203,
    curso: 'Desarrollo Web',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Práctica 2: Formulario con Validaciones y Persistencia',
    fechaLimpia: '2026-12-11T23:59',
    descripcionLimpia: 'Sube tu archivo o enlace del repositorio con validaciones de campos y almacenamiento local.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 204,
    curso: 'Desarrollo Web',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Desarrollo Web Full-Stack y React',
    fechaLimpia: '2026-12-19T20:00',
    descripcionLimpia: 'Evaluación final sobre React, manejo de estado, validaciones y consumo de servicios web.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué hook de React se utiliza para manejar el estado local de un componente?',
        A: 'useFetch',
        B: 'useState',
        C: 'useStorage',
        D: 'useRoute',
        correcta: 'B'
      },
      {
        enunciado: '¿Qué método convierte un objeto JavaScript a texto JSON para guardarlo en localStorage?',
        A: 'JSON.parse()',
        B: 'JSON.stringify()',
        C: 'Object.toText()',
        D: 'localStorage.encode()',
        correcta: 'B'
      }
    ]
  },
  {
    id: 301,
    curso: 'Bases de Datos y SQL',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía: Normalización (1FN, 2FN, 3FN) y Modelo Relacional',
    fechaLimpia: '2026-12-09T09:00',
    descripcionLimpia: 'Guía para eliminar redundancias, definir claves primarias/foráneas y diseñar tablas limpias.',
    enlaceExterno: 'https://www.postgresql.org/docs/',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 302,
    curso: 'Bases de Datos y SQL',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Laboratorio SQL: Consultas JOIN, Agrupaciones y Claves',
    fechaLimpia: '2026-12-13T23:59',
    descripcionLimpia: 'Adjunta tu script SQL o documento con el diagrama entidad-relación y consultas resueltas.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 303,
    curso: 'Bases de Datos y SQL',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Bases de Datos Relacionales y SQL',
    fechaLimpia: '2026-12-20T18:00',
    descripcionLimpia: 'Evaluación final sobre normalización, integridad referencial y consultas SQL.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Cuál es el objetivo principal de la Tercera Forma Normal (3FN)?',
        A: 'Duplicar tablas para leer más rápido',
        B: 'Eliminar dependencias transitivas entre atributos no clave',
        C: 'Borrar todas las claves foráneas',
        D: 'Convertir la base en una sola tabla',
        correcta: 'B'
      },
      {
        enunciado: '¿Qué cláusula SQL combina filas de dos o más tablas según una columna relacionada?',
        A: 'GROUP BY',
        B: 'JOIN',
        C: 'ORDER BY',
        D: 'DISTINCT',
        correcta: 'B'
      }
    ]
  },
  {
    id: 401,
    curso: 'Arquitectura de Software',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía: Capas, Microservicios y Patrones Arquitectónicos',
    fechaLimpia: '2026-12-09T15:00',
    descripcionLimpia: 'Análisis de desacoplamiento, escalabilidad, mantenibilidad y decisiones arquitectónicas.',
    enlaceExterno: 'https://martinfowler.com/architecture/',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 402,
    curso: 'Arquitectura de Software',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Documento ADR: Propuesta de Arquitectura del Sistema',
    fechaLimpia: '2026-12-14T23:59',
    descripcionLimpia: 'Sube tu propuesta de arquitectura con componentes, flujos de datos y trade-offs.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 403,
    curso: 'Arquitectura de Software',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Arquitectura de Software',
    fechaLimpia: '2026-12-21T18:00',
    descripcionLimpia: 'Evaluación final sobre atributos de calidad, patrones y diseño de sistemas.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué significa alta cohesión y bajo acoplamiento en un diseño modular?',
        A: 'Cada módulo tiene una responsabilidad clara y depende poco de otros módulos',
        B: 'Todo el código va en un solo archivo',
        C: 'Todos los componentes modifican variables globales directamente',
        D: 'No se separan vistas de lógica',
        correcta: 'A'
      },
      {
        enunciado: '¿Qué atributo de calidad mide qué tan fácil es adaptar o corregir un sistema?',
        A: 'Mantenibilidad',
        B: 'Latencia de red',
        C: 'Compresión de imagen',
        D: 'Resolución de pantalla',
        correcta: 'A'
      }
    ]
  },
  {
    id: 501,
    curso: 'Pruebas y Calidad de Software',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía: Casos de Prueba, Caja Negra y Caja Blanca',
    fechaLimpia: '2026-12-10T09:00',
    descripcionLimpia: 'Metodología para diseñar casos de prueba, reportar defectos y verificar criterios de aceptación.',
    enlaceExterno: 'https://web.dev/learn/testing',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 502,
    curso: 'Pruebas y Calidad de Software',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Plan de Pruebas y Matriz de Defectos',
    fechaLimpia: '2026-12-15T23:59',
    descripcionLimpia: 'Sube tu plan de pruebas funcionales y de validación con entradas, salidas esperadas y resultados.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 503,
    curso: 'Pruebas y Calidad de Software',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Pruebas y Aseguramiento de Calidad',
    fechaLimpia: '2026-12-22T18:00',
    descripcionLimpia: 'Evaluación final sobre niveles de prueba, cobertura y gestión de calidad.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué tipo de prueba evalúa el sistema sin conocer su implementación interna?',
        A: 'Prueba de caja negra',
        B: 'Compilación estática',
        C: 'Minificación CSS',
        D: 'Indexación de disco',
        correcta: 'A'
      },
      {
        enunciado: '¿Cuál es el propósito de una prueba de regresión?',
        A: 'Verificar que cambios recientes no hayan roto funcionalidades existentes',
        B: 'Diseñar el logotipo del proyecto',
        C: 'Aumentar el tamaño del archivo fuente',
        D: 'Eliminar las pruebas unitarias',
        correcta: 'A'
      }
    ]
  },
  {
    id: 601,
    curso: 'Marketing Digital',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía: Embudo de Conversión y Métricas Digitales',
    fechaLimpia: '2026-12-10T14:00',
    descripcionLimpia: 'Fundamentos de captación, retención, segmentación y análisis de campañas digitales.',
    enlaceExterno: 'https://skillshop.withgoogle.com/',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 602,
    curso: 'Marketing Digital',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Propuesta de Campaña y Buyer Persona',
    fechaLimpia: '2026-12-15T23:59',
    descripcionLimpia: 'Adjunta tu documento con definición de audiencia, canales y KPIs de campaña.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 603,
    curso: 'Marketing Digital',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Marketing Digital',
    fechaLimpia: '2026-12-22T20:00',
    descripcionLimpia: 'Evaluación final sobre posicionamiento, métricas y estrategia digital.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué indica la tasa de conversión (CTR / Conversión) en una campaña?',
        A: 'El porcentaje de usuarios que completan la acción deseada',
        B: 'El ancho de banda del servidor',
        C: 'La cantidad de líneas de HTML',
        D: 'El número de carpetas del proyecto',
        correcta: 'A'
      },
      {
        enunciado: '¿Qué representa el Buyer Persona?',
        A: 'Una representación semificticia del cliente ideal basada en datos y necesidades',
        B: 'Un lenguaje de programación',
        C: 'Un protocolo de red',
        D: 'Una base de datos NoSQL',
        correcta: 'A'
      }
    ]
  },
  {
    id: 701,
    curso: 'Diseño UI/UX con Figma',
    tipoPublicacion: 'Recurso de Clase (PDF/Foto/Video)',
    tituloLimpio: 'Guía: Wireframes, Accesibilidad y Sistemas de Diseño',
    fechaLimpia: '2026-12-11T09:00',
    descripcionLimpia: 'Principios de jerarquía visual, contraste, espaciado y componentes reutilizables en Figma.',
    enlaceExterno: 'https://help.figma.com/',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 702,
    curso: 'Diseño UI/UX con Figma',
    tipoPublicacion: 'Tarea Práctica',
    tituloLimpio: 'Prototipo Navegable y Guía de Estilo UI',
    fechaLimpia: '2026-12-16T23:59',
    descripcionLimpia: 'Comparte el enlace de tu prototipo o documento de diseño UI/UX.',
    enlaceExterno: '',
    examenFinalHabilitado: true,
    infoArchivo: null,
    preguntas: []
  },
  {
    id: 703,
    curso: 'Diseño UI/UX con Figma',
    tipoPublicacion: 'Examen Final',
    tituloLimpio: 'Examen Final: Diseño UI/UX con Figma',
    fechaLimpia: '2026-12-23T18:00',
    descripcionLimpia: 'Evaluación final sobre usabilidad, experiencia de usuario y diseño de interfaces.',
    enlaceExterno: '',
    examenFinalHabilitado: false,
    infoArchivo: null,
    preguntas: [
      {
        enunciado: '¿Qué busca mejorar principalmente el diseño UX?',
        A: 'La usabilidad, claridad y experiencia general del usuario al interactuar con el producto',
        B: 'La velocidad de compilación del kernel',
        C: 'La compresión de archivos ZIP',
        D: 'La configuración de puertos de red',
        correcta: 'A'
      },
      {
        enunciado: '¿Por qué es importante el contraste suficiente entre texto y fondo?',
        A: 'Garantiza legibilidad y accesibilidad para todos los usuarios',
        B: 'Reduce el peso del archivo PNG a cero bytes',
        C: 'Evita usar etiquetas HTML',
        D: 'Reemplaza las pruebas funcionales',
        correcta: 'A'
      }
    ]
  }
];

export const ENTREGAS_INICIALES = [
  {
    id: 'ent-demo-1',
    publicacionId: 100,
    curso: 'Ingeniería de Requisitos',
    estudiante: 'Bryan Chiquito',
    correoEstudiante: 'bryan.chiquito@estudiante.edu.ec',
    tarea: 'Taller 1: Levantamiento de Requisitos',
    tipoEntrega: 'tarea',
    textoRespuesta: 'Se adjunta el documento con 12 historias de usuario y criterios de aceptación.',
    archivoDataUrl: null,
    archivoNombre: 'Taller1_Bryan_Chiquito.pdf',
    archivoTipo: 'application/pdf',
    fechaEntrega: '15 Nov 2026',
    estado: 'Calificado: 9.5/10',
    nota: 9.5,
    retroalimentacion: 'Excelente estructura en las historias de usuario y criterios de aceptación.'
  }
];

export function obtenerNombresCursosDisponibles() {
  const baseNombres = CURSOS_BASE_PLATAFORMA.map((c) => c.title);
  const adminCursos = leerDeAlmacenamiento(CLAVES_DATOS.CURSOS_ADMIN, []);
  const nombresAdmin = Array.isArray(adminCursos) ? adminCursos.map((c) => c.nombreLimpio) : [];
  return Array.from(new Set([...baseNombres, ...nombresAdmin]));
}

export function obtenerCursosSincronizados() {
  const guardados = leerDeAlmacenamiento(CLAVES_DATOS.CURSOS_ESTUDIANTE, null);
  const baseLista =
    Array.isArray(guardados) && guardados.length > 0 ? guardados : CURSOS_BASE_PLATAFORMA;

  const porTitulo = new Map();
  baseLista.forEach((c) => {
    porTitulo.set(c.title.toLowerCase(), { ...c });
  });

  CURSOS_BASE_PLATAFORMA.forEach((baseItem) => {
    const clave = baseItem.title.toLowerCase();
    if (!porTitulo.has(clave)) {
      porTitulo.set(clave, { ...baseItem });
    }
  });

  const adminCursos = leerDeAlmacenamiento(CLAVES_DATOS.CURSOS_ADMIN, []);
  if (Array.isArray(adminCursos)) {
    adminCursos.forEach((c, i) => {
      const clave = c.nombreLimpio.toLowerCase();
      if (!porTitulo.has(clave)) {
        porTitulo.set(clave, {
          id: 500 + i,
          title: c.nombreLimpio,
          desc: c.descripcionLimpia || 'Curso institucional registrado en la plataforma.',
          category: c.categoria || 'Tecnología',
          instructor: c.profesorLimpio || 'Adolfo Meneses',
          enrolled: false
        });
      }
    });
  }

  return Array.from(porTitulo.values());
}

export function obtenerPublicacionesSincronizadas() {
  const guardadas = leerDeAlmacenamiento(CLAVES_DATOS.PUBLICACIONES_DOCENTE, null);
  if (!Array.isArray(guardadas) || guardadas.length === 0) {
    return PUBLICACIONES_INICIALES;
  }
  const idsGuardados = new Set(guardadas.map((p) => p.id));
  const faltantesIniciales = PUBLICACIONES_INICIALES.filter((p) => !idsGuardados.has(p.id));
  return [...guardadas, ...faltantesIniciales];
}