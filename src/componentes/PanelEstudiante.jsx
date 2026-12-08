import { useState, useEffect, useMemo } from 'react';
import {
  MAXIMO_CURSOS_ESTUDIANTE,
  validarMatriculaCurso,
  validarDesmatriculaCurso,
  validarEntregaTarea,
  validarPerfilEstudiante
} from '../validaciones/validacionEstudiante.js';
import { guardarEnAlmacenamiento, leerDeAlmacenamiento } from '../almacenamiento.js';
import { obtenerContactosSoporteRemoto } from '../serviciosWeb.js';
import {
  CLAVES_DATOS,
  obtenerCursosSincronizados,
  obtenerPublicacionesSincronizadas
} from '../datos/catalogoCursos.js';
import {
  formatearFechaGrupo,
  formatearHoraActividad,
  leerArchivoComoDataUrl
} from '../utilidades/archivos.js';

function esEvaluacion(tipoPub) {
  return tipoPub === 'Evaluación / Examen Virtual' || tipoPub === 'Examen Final';
}

export default function PanelEstudiante({ sesion, alCerrarSesion }) {
  const [seccion, setSeccion] = useState('area-personal');
  const [cursos, setCursos] = useState(() => obtenerCursosSincronizados());

  const [cursoActivo, setCursoActivo] = useState(null);
  const [tabCurso, setTabCurso] = useState('info');

  const [rangoDias, setRangoDias] = useState('30');
  const [ordenLinea, setOrdenLinea] = useState('fecha');
  const [busquedaActividad, setBusquedaActividad] = useState('');
  const [mostrarTodasActividades, setMostrarTodasActividades] = useState(false);

  const [publicaciones, setPublicaciones] = useState(() => obtenerPublicacionesSincronizadas());
  const [entregas, setEntregas] = useState(() =>
    leerDeAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, [])
  );

  const [nombrePerfil, setNombrePerfil] = useState(() => {
    const guardado = leerDeAlmacenamiento(CLAVES_DATOS.PERFIL_ESTUDIANTE, null);
    return guardado?.correo === sesion.correo && guardado?.nombre ? guardado.nombre : sesion.nombre;
  });
  const [bioPerfil, setBioPerfil] = useState(() => {
    const guardado = leerDeAlmacenamiento(CLAVES_DATOS.PERFIL_ESTUDIANTE, null);
    return guardado?.correo === sesion.correo && guardado?.biografia
      ? guardado.biografia
      : 'Estudiante de Ingeniería de Software - ULEAM.';
  });

  const [soporteRemoto, setSoporteRemoto] = useState({ origen: 'cargando', datos: [] });

  const [toast, setToast] = useState(null);
  const [actividadModal, setActividadModal] = useState(null);
  const [textoTarea, setTextoTarea] = useState('');
  const [archivoTarea, setArchivoTarea] = useState(null);
  const [respuestasExamen, setRespuestasExamen] = useState({});

  const mostrarToast = (mensaje, tipo = 'info') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    guardarEnAlmacenamiento(CLAVES_DATOS.CURSOS_ESTUDIANTE, cursos);
  }, [cursos]);

  useEffect(() => {
    const guardado = leerDeAlmacenamiento(CLAVES_DATOS.PERFIL_ESTUDIANTE, null);
    setNombrePerfil(guardado?.correo === sesion.correo && guardado?.nombre ? guardado.nombre : sesion.nombre);
    setBioPerfil(
      guardado?.correo === sesion.correo && guardado?.biografia
        ? guardado.biografia
        : 'Estudiante de Ingeniería de Software - ULEAM.'
    );
  }, [sesion.correo, sesion.nombre]);

  useEffect(() => {
    setPublicaciones(obtenerPublicacionesSincronizadas());
    setEntregas(leerDeAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, []));
  }, [seccion, cursoActivo, tabCurso]);

  useEffect(() => {
    obtenerContactosSoporteRemoto().then((res) => {
      setSoporteRemoto(res);
    });
  }, []);

  useEffect(() => {
    const manejarEscape = (e) => {
      if (e.key === 'Escape') {
        setActividadModal(null);
      }
    };
    window.addEventListener('keydown', manejarEscape);
    return () => window.removeEventListener('keydown', manejarEscape);
  }, []);

  const matricularCurso = (cursoId) => {
    const res = validarMatriculaCurso(cursos, cursoId);
    if (!res.valido) {
      mostrarToast(res.error, 'warning');
      return;
    }
    setCursos((prev) =>
      prev.map((c) => (c.id === cursoId ? { ...c, enrolled: true } : c))
    );
    mostrarToast(`Te has matriculado correctamente en "${res.curso.title}". Matrícula confirmada.`, 'success');
  };

  const intentarSalirCurso = (curso) => {
    const check = validarDesmatriculaCurso(curso);
    if (!check.valido) {
      mostrarToast(check.error, 'warning');
    }
  };

  const enviarTarea = async (e) => {
    e.preventDefault();
    const res = validarEntregaTarea(textoTarea, archivoTarea);
    if (!res.valido) {
      mostrarToast(res.error, 'warning');
      return;
    }

    const cursoDestino = actividadModal.curso || cursoActivo?.title || 'Curso Académico';
    const dataUrl = await leerArchivoComoDataUrl(archivoTarea);
    const nuevaEntrega = {
      id: `ent-${Date.now()}`,
      publicacionId: actividadModal.id,
      curso: cursoDestino,
      estudiante: nombrePerfil,
      correoEstudiante: sesion.correo,
      tarea: actividadModal.tituloLimpio,
      tipoEntrega: 'tarea',
      textoRespuesta: res.textoLimpio,
      archivoDataUrl: dataUrl,
      archivoNombre: res.infoArchivo ? res.infoArchivo.nombre : null,
      archivoTipo: archivoTarea ? archivoTarea.type : null,
      fechaEntrega: new Date().toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' }),
      estado: 'Pendiente de revisión'
    };

    const actuales = leerDeAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, []);
    const sinDuplicado = actuales.filter(
      (item) => !(item.publicacionId === actividadModal.id && item.correoEstudiante === sesion.correo)
    );
    const actualizadas = [nuevaEntrega, ...sinDuplicado];
    guardarEnAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, actualizadas);
    setEntregas(actualizadas);

    const detalle = res.infoArchivo ? ` (Archivo: ${res.infoArchivo.nombre})` : '';
    mostrarToast(`Entrega enviada correctamente al profesor${detalle}.`, 'success');
    setTextoTarea('');
    setArchivoTarea(null);
    setActividadModal(null);
  };

  const enviarExamen = (e) => {
    e.preventDefault();
    if (actividadModal.tipoPublicacion === 'Examen Final' && actividadModal.examenFinalHabilitado === false) {
      mostrarToast('El Examen Final aún no ha sido habilitado por el profesor.', 'warning');
      return;
    }

    const listaPreguntas = actividadModal.preguntas || [];
    if (listaPreguntas.length === 0) {
      mostrarToast('Este examen aún no tiene preguntas configuradas.', 'warning');
      return;
    }

    for (let i = 0; i < listaPreguntas.length; i++) {
      if (!respuestasExamen[i]) {
        mostrarToast(`Responde la Pregunta ${i + 1} antes de enviar el examen.`, 'warning');
        return;
      }
    }

    let aciertos = 0;
    listaPreguntas.forEach((q, idx) => {
      if (respuestasExamen[idx] === q.correcta) aciertos++;
    });

    const cursoDestino = actividadModal.curso || cursoActivo?.title || 'Curso Académico';
    const notaCalculada = Number(((aciertos / listaPreguntas.length) * 10).toFixed(1));
    const resultadoEntrega = {
      id: `ex-${Date.now()}`,
      publicacionId: actividadModal.id,
      curso: cursoDestino,
      estudiante: nombrePerfil,
      correoEstudiante: sesion.correo,
      tarea: actividadModal.tituloLimpio,
      tipoEntrega: 'examen',
      textoRespuesta: `Examen completado: ${aciertos} de ${listaPreguntas.length} respuestas correctas.`,
      archivoNombre: null,
      fechaEntrega: new Date().toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' }),
      estado: `Calificado: ${notaCalculada}/10`,
      nota: notaCalculada,
      retroalimentacion: `Evaluación automática: ${aciertos}/${listaPreguntas.length} aciertos.`
    };

    const actuales = leerDeAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, []);
    const sinDuplicado = actuales.filter(
      (item) => !(item.publicacionId === actividadModal.id && item.correoEstudiante === sesion.correo)
    );
    const actualizadas = [resultadoEntrega, ...sinDuplicado];
    guardarEnAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, actualizadas);
    setEntregas(actualizadas);

    mostrarToast(`Examen enviado. Tu calificación es ${notaCalculada} / 10.`, 'success');
    setRespuestasExamen({});
    setActividadModal(null);
  };

  const guardarPerfil = (e) => {
    e.preventDefault();
    const res = validarPerfilEstudiante(nombrePerfil, bioPerfil);
    if (!res.valido) {
      mostrarToast(res.error, 'warning');
      return;
    }
    setNombrePerfil(res.nombreLimpio);
    setBioPerfil(res.bioLimpia);
    guardarEnAlmacenamiento(CLAVES_DATOS.PERFIL_ESTUDIANTE, {
      correo: sesion.correo,
      nombre: res.nombreLimpio,
      biografia: res.bioLimpia
    });
    mostrarToast('Datos del perfil guardados correctamente.', 'success');
  };

  const cursosMatriculados = cursos.filter((c) => c.enrolled);
  const nombresCursosMatriculados = new Set(cursosMatriculados.map((c) => c.title));

  const misEntregas = entregas.filter(
    (e) => e.correoEstudiante === sesion.correo || e.estudiante === nombrePerfil
  );

  const actividadesPendientes = useMemo(() => {
    const termino = busquedaActividad.trim().toLowerCase();
    const ahora = new Date();
    const limiteDias = rangoDias === 'todos' ? null : Number(rangoDias);

    const filtradas = publicaciones.filter((p) => {
      if (!nombresCursosMatriculados.has(p.curso)) return false;
      if (p.tipoPublicacion !== 'Tarea Práctica' && !esEvaluacion(p.tipoPublicacion)) {
        return false;
      }
      if (p.tipoPublicacion === 'Examen Final' && p.examenFinalHabilitado === false) {
        return false;
      }

      const yaRealizada = misEntregas.some((e) => e.publicacionId === p.id);
      if (yaRealizada) return false;

      if (limiteDias !== null && p.fechaLimpia) {
        const fechaPub = new Date(p.fechaLimpia);
        if (!Number.isNaN(fechaPub.getTime())) {
          const diffDias = (fechaPub.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDias > limiteDias) return false;
        }
      }

      if (termino) {
        const textoBusqueda = `${p.tituloLimpio} ${p.tipoPublicacion} ${p.curso}`.toLowerCase();
        if (!textoBusqueda.includes(termino)) return false;
      }

      return true;
    });

    return [...filtradas].sort((a, b) => {
      if (ordenLinea === 'curso') {
        return String(a.curso).localeCompare(String(b.curso));
      }
      return new Date(a.fechaLimpia || 0).getTime() - new Date(b.fechaLimpia || 0).getTime();
    });
  }, [publicaciones, cursosMatriculados, misEntregas, rangoDias, ordenLinea, busquedaActividad]);

  const actividadesVisibles = mostrarTodasActividades
    ? actividadesPendientes
    : actividadesPendientes.slice(0, 5);

  const gruposPorFecha = useMemo(() => {
    const grupos = [];
    const mapa = new Map();
    actividadesVisibles.forEach((act) => {
      const claveGrupo = ordenLinea === 'curso' ? act.curso : formatearFechaGrupo(act.fechaLimpia);
      if (!mapa.has(claveGrupo)) {
        const grupoObj = { tituloGrupo: claveGrupo, items: [] };
        mapa.set(claveGrupo, grupoObj);
        grupos.push(grupoObj);
      }
      mapa.get(claveGrupo).items.push(act);
    });
    return grupos;
  }, [actividadesVisibles, ordenLinea]);

  const recursosCurso = cursoActivo
    ? publicaciones.filter(
        (p) => p.curso === cursoActivo.title && p.tipoPublicacion === 'Recurso de Clase (PDF/Foto/Video)'
      )
    : [];

  const actividadesCurso = cursoActivo
    ? publicaciones.filter(
        (p) =>
          p.curso === cursoActivo.title &&
          (p.tipoPublicacion === 'Tarea Práctica' || esEvaluacion(p.tipoPublicacion))
      )
    : [];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo-icon">U</div>
          <span>ULEAM</span>
        </div>

        <p className="menu-label">ESTUDIANTE</p>
        <nav>
          <button
            className={`nav-link ${seccion === 'area-personal' ? 'active' : ''}`}
            onClick={() => { setSeccion('area-personal'); setCursoActivo(null); }}
          >
            Área personal
          </button>
          <button
            className={`nav-link ${seccion === 'explorar' ? 'active' : ''}`}
            onClick={() => { setSeccion('explorar'); setCursoActivo(null); }}
          >
            Explorar Cursos
          </button>
          <button
            className={`nav-link ${seccion === 'mis-cursos' ? 'active' : ''}`}
            onClick={() => { setSeccion('mis-cursos'); setCursoActivo(null); }}
          >
            Mis Cursos
          </button>
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            className={`nav-link ${seccion === 'perfil' ? 'active' : ''}`}
            onClick={() => setSeccion('perfil')}
          >
            Mi Perfil
          </button>
          <button className="btn btn-danger btn-full" onClick={alCerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h3>Área personal</h3>
          <div className="user-pill">
            <div className="avatar">{nombrePerfil.charAt(0)}</div>
            <div>
              <strong>{nombrePerfil}</strong>
              <small style={{ display: 'block', color: '#64748b' }}>Estudiante</small>
            </div>
          </div>
        </header>

        {seccion === 'area-personal' && (
          <section>
            <h2 style={{ color: '#b91c1c', fontSize: '26px', marginBottom: '4px' }}>Área personal</h2>
            <p style={{ fontSize: '20px', fontWeight: 700, color: '#334155', marginBottom: '18px' }}>
              ¡Hola, {nombrePerfil.toUpperCase()}! 👋
            </p>

            <div className="card" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                <select
                  value={rangoDias}
                  onChange={(e) => setRangoDias(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '13px',
                    color: '#334155'
                  }}
                >
                  <option value="7">Próximos 7 días</option>
                  <option value="30">Próximos 30 días</option>
                  <option value="todos">Todas las fechas</option>
                </select>

                <select
                  value={ordenLinea}
                  onChange={(e) => setOrdenLinea(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    fontSize: '13px',
                    color: '#334155'
                  }}
                >
                  <option value="fecha">Ordenar por fecha</option>
                  <option value="curso">Ordenar por curso</option>
                </select>

                <input
                  type="text"
                  value={busquedaActividad}
                  onChange={(e) => setBusquedaActividad(e.target.value)}
                  placeholder="Buscar por tipo o nombre de actividad"
                  style={{
                    flex: '1 1 240px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    color: '#0f172a'
                  }}
                />
              </div>

              {gruposPorFecha.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '14px', padding: '12px 0' }}>
                  No tienes tareas ni exámenes pendientes para este filtro.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {gruposPorFecha.map((grupo) => (
                    <div key={grupo.tituloGrupo}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '14px',
                          color: '#b91c1c',
                          paddingBottom: '8px',
                          borderBottom: '1px solid #e2e8f0'
                        }}
                      >
                        {grupo.tituloGrupo}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {grupo.items.map((act) => {
                          const esEx = esEvaluacion(act.tipoPublicacion);
                          const esExFinal = act.tipoPublicacion === 'Examen Final';
                          const etiqVencimiento = esExFinal
                            ? 'Examen Final'
                            : esEx
                            ? 'Vencimiento de Evaluación'
                            : 'Vencimiento de Tarea';
                          const textoBoton = esExFinal
                            ? 'Rendir examen final'
                            : esEx
                            ? 'Rendir examen'
                            : 'Agregar entrega';

                          return (
                            <div
                              key={act.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '14px',
                                padding: '14px 4px',
                                borderBottom: '1px solid #f1f5f9',
                                flexWrap: 'wrap'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
                                <span style={{ fontSize: '12px', color: '#64748b', width: '44px', flexShrink: 0 }}>
                                  {formatearHoraActividad(act.fechaLimpia)}
                                </span>

                                <div
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    background: esEx ? '#fef2f2' : '#f1f5f9',
                                    color: esEx ? '#b91c1c' : '#334155',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    flexShrink: 0
                                  }}
                                >
                                  {esEx ? '📝' : '📤'}
                                </div>

                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a' }}>
                                    {act.tituloLimpio}
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                                    {etiqVencimiento} · {act.curso}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{
                                  padding: '7px 14px',
                                  fontSize: '12px',
                                  borderColor: '#cbd5e1',
                                  color: '#334155',
                                  background: '#f8fafc',
                                  flexShrink: 0
                                }}
                                onClick={() => {
                                  setRespuestasExamen({});
                                  setTextoTarea('');
                                  setArchivoTarea(null);
                                  setActividadModal({ ...act, entregaPrevia: null });
                                }}
                              >
                                {textoBoton}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {actividadesPendientes.length > 5 && (
                <div style={{ marginTop: '18px' }}>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ background: '#b91c1c', padding: '8px 16px' }}
                    onClick={() => setMostrarTodasActividades((prev) => !prev)}
                  >
                    {mostrarTodasActividades ? 'Mostrar menos actividades' : 'Mostrar más actividades'}
                  </button>
                </div>
              )}
            </div>

            <div className="card" style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h4>Mesa de Ayuda Académica (Servicio Web)</h4>
                <span className="badge-tag">Fuente: {soporteRemoto.origen}</span>
              </div>
              {soporteRemoto.datos.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '13px' }}>Cargando contactos desde el servicio web...</p>
              ) : (
                <ul style={{ listStyle: 'none', display: 'grid', gap: '8px', fontSize: '13px' }}>
                  {soporteRemoto.datos.map((c) => (
                    <li key={c.id} style={{ padding: '8px', background: '#f8fafc', borderRadius: '8px' }}>
                      <strong>{c.nombre}</strong> — {c.area} ({c.correo})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {seccion === 'explorar' && (
          <section>
            <h2>Explorar Cursos Disponibles</h2>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              Puedes matricularte en un máximo de {MAXIMO_CURSOS_ESTUDIANTE} cursos simultáneamente. Una vez matriculado no puedes salirte del curso.
            </p>
            <div className="courses-grid">
              {cursos.map((course) => (
                <div key={course.id} className="course-card">
                  <div>
                    <span className="badge-tag">{course.category}</span>
                    <h3>{course.title}</h3>
                    <p>{course.desc}</p>
                    <small><strong>Profesor:</strong> {course.instructor}</small>
                  </div>
                  <div style={{ marginTop: '15px' }}>
                    {course.enrolled ? (
                      <button className="btn btn-outline btn-full" disabled>Ya matriculado</button>
                    ) : (
                      <button className="btn btn-secondary btn-full" onClick={() => matricularCurso(course.id)}>
                        Inscribirme
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {seccion === 'mis-cursos' && !cursoActivo && (
          <section>
            <h2>Mis Cursos Matriculados</h2>
            <p style={{ color: '#64748b', marginTop: '6px', fontSize: '14px' }}>
              Tu matrícula está activa; una vez matriculado no puedes salirte de los cursos.
            </p>
            {cursosMatriculados.length === 0 ? (
              <p style={{ color: '#64748b', marginTop: '12px' }}>
                No tienes cursos matriculados. Ve a "Explorar Cursos" para inscribirte.
              </p>
            ) : (
              <div className="courses-grid" style={{ marginTop: '15px' }}>
                {cursosMatriculados.map((course) => (
                  <div key={course.id} className="course-card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span className="badge-tag">{course.category}</span>
                        <span className="badge-status">Matrícula activa</span>
                      </div>
                      <h3>{course.title}</h3>
                      <p>{course.desc}</p>
                      <small><strong>Profesor:</strong> {course.instructor}</small>
                    </div>
                    <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <button className="btn btn-primary btn-full" onClick={() => { setCursoActivo(course); setTabCurso('info'); }}>
                        Acceder al curso
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-full"
                        onClick={() => intentarSalirCurso(course)}
                      >
                        Salir del curso (bloqueado)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {seccion === 'mis-cursos' && cursoActivo && (
          <section className="card">
            <button className="btn btn-outline" onClick={() => setCursoActivo(null)} style={{ marginBottom: '15px' }}>
              ← Volver a Mis Cursos
            </button>
            <h2>{cursoActivo.title}</h2>
            <p style={{ color: '#64748b', marginBottom: '15px' }}>{cursoActivo.desc}</p>

            <div className="course-tabs">
              <button className={`tab-btn ${tabCurso === 'info' ? 'active' : ''}`} onClick={() => setTabCurso('info')}>
                Información y Contenidos ({recursosCurso.length})
              </button>
              <button className={`tab-btn ${tabCurso === 'lessons' ? 'active' : ''}`} onClick={() => setTabCurso('lessons')}>
                Lecciones
              </button>
              <button className={`tab-btn ${tabCurso === 'tasks' ? 'active' : ''}`} onClick={() => setTabCurso('tasks')}>
                Tareas y Evaluaciones ({actividadesCurso.length})
              </button>
            </div>

            {tabCurso === 'info' && (
              <div style={{ display: 'grid', gap: '14px' }}>
                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <p><strong>Docente titular:</strong> {cursoActivo.instructor}</p>
                  <p style={{ marginTop: '4px', fontSize: '13px', color: '#475569' }}>
                    Aquí encontrarás los videos, documentos guía y recursos enviados por el docente para {cursoActivo.title}.
                  </p>
                </div>

                {recursosCurso.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '14px' }}>
                    El docente aún no ha subido documentos guía o videos adicionales para este curso.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '12px' }}>
                    {recursosCurso.map((rec) => (
                      <div key={rec.id} style={{ padding: '14px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#ffffff' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                          <strong>{rec.tituloLimpio}</strong>
                          <span className="badge-tag">Material de Clase</span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#475569', marginTop: '6px' }}>{rec.descripcionLimpia}</p>

                        <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                          {rec.enlaceExterno && (
                            <a
                              href={rec.enlaceExterno}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-primary"
                              style={{ textDecoration: 'none' }}
                            >
                              Abrir video / guía externa
                            </a>
                          )}

                          {rec.infoArchivo?.dataUrl && (
                            <a
                              href={rec.infoArchivo.dataUrl}
                              download={rec.infoArchivo.nombre}
                              className="btn btn-secondary"
                              style={{ textDecoration: 'none' }}
                            >
                              Descargar recurso ({rec.infoArchivo.nombre})
                            </a>
                          )}

                          {rec.infoArchivo && !rec.infoArchivo.dataUrl && (
                            <span className="badge-status">Archivo adjunto: {rec.infoArchivo.nombre}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tabCurso === 'lessons' && (
              <div style={{ display: 'grid', gap: '10px' }}>
                <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                  <strong>Lección 1: Fundamentos y marco teórico de {cursoActivo.title}</strong>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Conceptos base, terminología clave y alcances del módulo.
                  </p>
                </div>
                <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                  <strong>Lección 2: Aplicación práctica y resolución de casos</strong>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Ejercicios guiados, modelado y buenas prácticas en entorno real.
                  </p>
                </div>
                <div style={{ padding: '12px', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                  <strong>Lección 3: Verificación, entrega y preparación para Examen Final</strong>
                  <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Revisión de criterios de calidad y evaluación final habilitada por el docente.
                  </p>
                </div>
              </div>
            )}

            {tabCurso === 'tasks' && (
              <div style={{ display: 'grid', gap: '12px' }}>
                {actividadesCurso.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '14px' }}>
                    No hay tareas ni evaluaciones publicadas todavía en este curso.
                  </p>
                ) : (
                  actividadesCurso.map((act) => {
                    const entregaPrevia = misEntregas.find((e) => e.publicacionId === act.id);
                    const esEx = esEvaluacion(act.tipoPublicacion);
                    const esExFinal = act.tipoPublicacion === 'Examen Final';
                    const bloqueadoPorDocente = esExFinal && act.examenFinalHabilitado === false;

                    const estadoTexto = entregaPrevia
                      ? entregaPrevia.estado
                      : bloqueadoPorDocente
                      ? 'No habilitado por el profesor'
                      : 'Disponible';

                    return (
                      <div
                        key={act.id}
                        style={{
                          padding: '14px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '12px',
                          opacity: bloqueadoPorDocente && !entregaPrevia ? 0.78 : 1
                        }}
                      >
                        <div>
                          <strong>{act.tituloLimpio}</strong>
                          <span className="badge-tag" style={{ marginLeft: '8px' }}>
                            {esExFinal ? 'Examen Final' : esEx ? 'Evaluación' : 'Tarea'}
                          </span>
                          <small style={{ display: 'block', color: '#64748b', marginTop: '4px' }}>
                            Estado: <strong>{estadoTexto}</strong> · Fecha: {act.fechaLimpia.replace('T', ' ')}
                          </small>

                          {act.infoArchivo && (
                            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span className="badge-status">Archivo del docente: {act.infoArchivo.nombre}</span>
                              {act.infoArchivo.dataUrl && (
                                <a
                                  href={act.infoArchivo.dataUrl}
                                  download={act.infoArchivo.nombre}
                                  className="btn btn-outline"
                                  style={{ padding: '4px 10px', fontSize: '12px', textDecoration: 'none' }}
                                >
                                  Descargar archivo
                                </a>
                              )}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={bloqueadoPorDocente && !entregaPrevia}
                          onClick={() => {
                            if (bloqueadoPorDocente && !entregaPrevia) {
                              mostrarToast('El profesor aún no ha habilitado este Examen Final.', 'warning');
                              return;
                            }
                            setRespuestasExamen({});
                            setTextoTarea('');
                            setArchivoTarea(null);
                            setActividadModal({ ...act, entregaPrevia });
                          }}
                        >
                          {entregaPrevia
                            ? 'Ver calificación / entrega'
                            : bloqueadoPorDocente
                            ? 'Examen Final bloqueado'
                            : esExFinal
                            ? 'Rendir examen final'
                            : esEx
                            ? 'Rendir examen'
                            : 'Enviar tarea'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </section>
        )}

        {seccion === 'perfil' && (
          <section className="card" style={{ maxWidth: '520px' }}>
            <h2>Mi Perfil Académico</h2>
            <form onSubmit={guardarPerfil} style={{ marginTop: '15px' }}>
              <div className="form-group">
                <label>Nombre completo</label>
                <input type="text" value={nombrePerfil} onChange={(e) => setNombrePerfil(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Correo institucional</label>
                <input type="email" value={sesion.correo} disabled />
              </div>
              <div className="form-group">
                <label>Biografía</label>
                <textarea rows="3" value={bioPerfil} onChange={(e) => setBioPerfil(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary">Guardar cambios</button>
            </form>
          </section>
        )}
      </main>

      {actividadModal && (
        <div className="custom-confirm-backdrop">
          <div className="custom-confirm-box" style={{ maxWidth: '560px', textAlign: 'left', maxHeight: '88vh', overflowY: 'auto' }}>
            <h4>{actividadModal.tituloLimpio}</h4>
            <p style={{ fontSize: '12px', color: '#64748b' }}>
              {actividadModal.curso} · {actividadModal.tipoPublicacion} · Fecha: {actividadModal.fechaLimpia.replace('T', ' ')}
            </p>

            {actividadModal.infoArchivo && (
              <div style={{ marginTop: '10px', padding: '10px', background: '#eef2ff', borderRadius: '8px' }}>
                <strong style={{ fontSize: '12px', color: '#3730a3' }}>
                  Archivo adjunto del profesor: {actividadModal.infoArchivo.nombre}
                </strong>
                {actividadModal.infoArchivo.dataUrl && (
                  <div style={{ marginTop: '6px' }}>
                    <a
                      href={actividadModal.infoArchivo.dataUrl}
                      download={actividadModal.infoArchivo.nombre}
                      className="btn btn-primary"
                      style={{ padding: '5px 10px', fontSize: '12px', textDecoration: 'none' }}
                    >
                      Abrir / Descargar archivo
                    </a>
                  </div>
                )}
              </div>
            )}

            {actividadModal.entregaPrevia ? (
              <div style={{ marginTop: '12px', padding: '14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
                <p><strong>Estado:</strong> {actividadModal.entregaPrevia.estado}</p>
                {actividadModal.entregaPrevia.nota !== undefined && (
                  <p style={{ marginTop: '6px' }}><strong>Nota obtenida:</strong> {actividadModal.entregaPrevia.nota} / 10</p>
                )}
                {actividadModal.entregaPrevia.retroalimentacion && (
                  <p style={{ marginTop: '6px' }}><strong>Retroalimentación:</strong> {actividadModal.entregaPrevia.retroalimentacion}</p>
                )}
                {actividadModal.entregaPrevia.archivoNombre && (
                  <p style={{ marginTop: '6px' }}><strong>Archivo enviado:</strong> {actividadModal.entregaPrevia.archivoNombre}</p>
                )}
                {actividadModal.entregaPrevia.textoRespuesta && (
                  <p style={{ marginTop: '6px', fontSize: '13px' }}><strong>Detalle:</strong> {actividadModal.entregaPrevia.textoRespuesta}</p>
                )}
              </div>
            ) : esEvaluacion(actividadModal.tipoPublicacion) ? (
              <form onSubmit={enviarExamen} style={{ marginTop: '12px' }}>
                <p style={{ fontSize: '13px', color: '#475569', marginBottom: '12px' }}>{actividadModal.descripcionLimpia}</p>
                {(actividadModal.preguntas || []).map((q, idx) => (
                  <div key={idx} style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '12px' }}>
                    <strong style={{ display: 'block', marginBottom: '8px' }}>
                      {idx + 1}. {q.enunciado}
                    </strong>
                    {['A', 'B', 'C', 'D'].map((letra) => (
                      <label
                        key={letra}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          background: respuestasExamen[idx] === letra ? '#eef2ff' : 'transparent'
                        }}
                      >
                        <input
                          type="radio"
                          name={`pregunta-${idx}`}
                          value={letra}
                          checked={respuestasExamen[idx] === letra}
                          onChange={() => setRespuestasExamen((prev) => ({ ...prev, [idx]: letra }))}
                        />
                        <span><strong>{letra})</strong> {q[letra]}</span>
                      </label>
                    ))}
                  </div>
                ))}
                <button type="submit" className="btn btn-primary btn-full">Finalizar y enviar examen</button>
              </form>
            ) : (
              <form onSubmit={enviarTarea} style={{ marginTop: '12px' }}>
                <p style={{ fontSize: '13px', marginBottom: '10px', color: '#475569' }}>{actividadModal.descripcionLimpia}</p>
                <div className="form-group">
                  <label>Respuesta o enlace</label>
                  <textarea rows="3" value={textoTarea} onChange={(e) => setTextoTarea(e.target.value)} placeholder="Escribe tu respuesta o pega el enlace..." />
                </div>
                <div className="form-group">
                  <label>Adjuntar archivo (PDF, DOC, DOCX, TXT, ZIP - Máx 10 MB)</label>
                  <input type="file" onChange={(e) => setArchivoTarea(e.target.files[0] || null)} />
                </div>
                <button type="submit" className="btn btn-primary btn-full">Enviar entrega</button>
              </form>
            )}

            <div className="custom-confirm-actions" style={{ marginTop: '15px' }}>
              <button className="btn btn-outline" onClick={() => setActividadModal(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-container">
          <div className={`toast-msg toast-${toast.tipo}`}>{toast.mensaje}</div>
        </div>
      )}
    </div>
  );
}