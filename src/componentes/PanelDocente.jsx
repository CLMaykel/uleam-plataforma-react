import { useState, useEffect } from 'react';
import { validarArchivoDocente } from '../validaciones/validacionArchivos.js';
import { TITULO_PUBLICACION_REGEX, validarCalificacionDocente } from '../validaciones/validacionDocente.js';
import { guardarEnAlmacenamiento, leerDeAlmacenamiento } from '../almacenamiento.js';
import {
  CLAVES_DATOS,
  ENTREGAS_INICIALES,
  obtenerNombresCursosDisponibles,
  obtenerPublicacionesSincronizadas
} from '../datos/catalogoCursos.js';
import { leerArchivoComoDataUrl } from '../utilidades/archivos.js';

export default function PanelDocente({ sesion, alCerrarSesion }) {
  const [seccion, setSeccion] = useState('gestion');
  const [publicaciones, setPublicaciones] = useState(() => obtenerPublicacionesSincronizadas());
  const [entregas, setEntregas] = useState(() =>
    leerDeAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, ENTREGAS_INICIALES)
  );

  const cursosDisponibles = obtenerNombresCursosDisponibles();

  const [editandoId, setEditandoId] = useState(null);
  const [curso, setCurso] = useState(cursosDisponibles[0] || 'Ingeniería de Requisitos');
  const [tipoPub, setTipoPub] = useState('Tarea Práctica');
  const [titulo, setTitulo] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [enlaceExterno, setEnlaceExterno] = useState('');
  const [archivo, setArchivo] = useState(null);
  const [preguntas, setPreguntas] = useState([
    { enunciado: '', A: '', B: '', C: '', D: '', correcta: 'A' }
  ]);

  const [entregaCalificando, setEntregaCalificando] = useState(null);
  const [entregaViendo, setEntregaViendo] = useState(null);
  const [nota, setNota] = useState('');
  const [retroalimentacion, setRetroalimentacion] = useState('');
  const [toast, setToast] = useState(null);

  const mostrarToast = (mensaje, tipo = 'info') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    guardarEnAlmacenamiento(CLAVES_DATOS.PUBLICACIONES_DOCENTE, publicaciones);
  }, [publicaciones]);

  useEffect(() => {
    guardarEnAlmacenamiento(CLAVES_DATOS.ENTREGAS_DOCENTE, entregas);
  }, [entregas]);

  const alternarExamenFinal = (pub) => {
    const nuevoEstado = !pub.examenFinalHabilitado;
    setPublicaciones((prev) =>
      prev.map((item) =>
        item.id === pub.id ? { ...item, examenFinalHabilitado: nuevoEstado } : item
      )
    );
    mostrarToast(
      nuevoEstado
        ? `"${pub.tituloLimpio}" habilitado para los estudiantes de ${pub.curso}.`
        : `"${pub.tituloLimpio}" deshabilitado (bloqueado para estudiantes).`,
      nuevoEstado ? 'success' : 'warning'
    );
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setTitulo('');
    setFechaLimite('');
    setDescripcion('');
    setEnlaceExterno('');
    setArchivo(null);
    setPreguntas([{ enunciado: '', A: '', B: '', C: '', D: '', correcta: 'A' }]);
  };

  const iniciarEdicion = (pub) => {
    setEditandoId(pub.id);
    setCurso(pub.curso);
    setTipoPub(pub.tipoPublicacion);
    setTitulo(pub.tituloLimpio);
    setFechaLimite(pub.fechaLimpia);
    setDescripcion(pub.descripcionLimpia);
    setEnlaceExterno(pub.enlaceExterno || '');
    setArchivo(null);
    setPreguntas(
      Array.isArray(pub.preguntas) && pub.preguntas.length > 0
        ? pub.preguntas
        : [{ enunciado: '', A: '', B: '', C: '', D: '', correcta: 'A' }]
    );
    setSeccion('gestion');
    mostrarToast(`Editando "${pub.tituloLimpio}".`, 'info');
  };

  const actualizarPregunta = (idx, campo, valor) => {
    setPreguntas((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [campo]: valor } : p))
    );
  };

  const esTipoExamen = (tipo) =>
    tipo === 'Evaluación / Examen Virtual' || tipo === 'Examen Final';

  const publicarContenido = async (e) => {
    e.preventDefault();
    const tituloLimpio = titulo.trim();
    const descLimpia = descripcion.trim();
    const enlaceLimpio = enlaceExterno.trim();

    if (!tituloLimpio || !TITULO_PUBLICACION_REGEX.test(tituloLimpio)) {
      mostrarToast('El título debe tener entre 3 y 100 caracteres válidos.', 'warning');
      return;
    }
    if (!fechaLimite || Number.isNaN(Date.parse(fechaLimite))) {
      mostrarToast('Selecciona una fecha y hora válida.', 'warning');
      return;
    }
    if (descLimpia.length < 10 || descLimpia.length > 1000) {
      mostrarToast('Las instrucciones deben tener entre 10 y 1000 caracteres.', 'warning');
      return;
    }
    if (enlaceLimpio && !/^https?:\/\/.+/i.test(enlaceLimpio)) {
      mostrarToast('El enlace debe iniciar con http:// o https://', 'warning');
      return;
    }

    const previaExistente = editandoId ? publicaciones.find((p) => p.id === editandoId) : null;
    const requiereArchivo =
      tipoPub === 'Recurso de Clase (PDF/Foto/Video)' && !enlaceLimpio && !previaExistente?.infoArchivo;

    const revArchivo = validarArchivoDocente(archivo, requiereArchivo);
    if (!revArchivo.valido) {
      mostrarToast(revArchivo.error, 'warning');
      return;
    }

    if (esTipoExamen(tipoPub)) {
      for (let i = 0; i < preguntas.length; i++) {
        const q = preguntas[i];
        if (q.enunciado.trim().length < 5 || !q.A.trim() || !q.B.trim() || !q.C.trim() || !q.D.trim()) {
          mostrarToast(`Completa el enunciado y las 4 opciones en la Pregunta ${i + 1}.`, 'warning');
          return;
        }
      }
    }

    const archivoDataUrl = archivo ? await leerArchivoComoDataUrl(archivo) : null;
    const archivoFinal = revArchivo.infoArchivo
      ? { ...revArchivo.infoArchivo, dataUrl: archivoDataUrl }
      : previaExistente?.infoArchivo || null;

    const nuevaPub = {
      id: editandoId || Date.now(),
      curso,
      tipoPublicacion: tipoPub,
      tituloLimpio,
      fechaLimpia: fechaLimite,
      descripcionLimpia: descLimpia,
      enlaceExterno: enlaceLimpio,
      examenFinalHabilitado:
        tipoPub === 'Examen Final'
          ? previaExistente?.examenFinalHabilitado ?? false
          : true,
      infoArchivo: archivoFinal,
      preguntas: esTipoExamen(tipoPub)
        ? preguntas.map((q) => ({
            enunciado: q.enunciado.trim(),
            A: q.A.trim(),
            B: q.B.trim(),
            C: q.C.trim(),
            D: q.D.trim(),
            correcta: q.correcta
          }))
        : []
    };

    if (editandoId) {
      setPublicaciones((prev) => prev.map((p) => (p.id === editandoId ? nuevaPub : p)));
      mostrarToast(`"${tipoPub}" actualizada correctamente.`, 'success');
    } else {
      setPublicaciones((prev) => [nuevaPub, ...prev]);
      mostrarToast(`"${tipoPub}" publicada exitosamente en ${curso}.`, 'success');
    }

    limpiarFormulario();
  };

  const eliminarPublicacion = (id) => {
    if (editandoId === id) limpiarFormulario();
    setPublicaciones((prev) => prev.filter((p) => p.id !== id));
    mostrarToast('Publicación eliminada.', 'info');
  };

  const guardarCalificacion = (e) => {
    e.preventDefault();
    const check = validarCalificacionDocente(nota, retroalimentacion);
    if (!check.valido) {
      mostrarToast(check.error, 'warning');
      return;
    }

    setEntregas((prev) =>
      prev.map((ent) =>
        ent.id === entregaCalificando.id
          ? {
              ...ent,
              estado: `Calificado: ${check.nota}/10`,
              nota: check.nota,
              retroalimentacion: check.retroalimentacion
            }
          : ent
      )
    );
    mostrarToast(`Calificación (${check.nota}/10) guardada correctamente.`, 'success');
    setEntregaCalificando(null);
    setNota('');
    setRetroalimentacion('');
  };

  const pendientesCount = entregas.filter((e) => !String(e.estado).startsWith('Calificado')).length;
  const pubEnEdicion = editandoId ? publicaciones.find((p) => p.id === editandoId) : null;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo-icon">U</div>
          <span>ULEAM</span>
        </div>
        <p className="menu-label">DOCENTE</p>
        <nav>
          <button className={`nav-link ${seccion === 'gestion' ? 'active' : ''}`} onClick={() => setSeccion('gestion')}>
            Publicar Contenido
          </button>
          <button className={`nav-link ${seccion === 'calificar' ? 'active' : ''}`} onClick={() => setSeccion('calificar')}>
            Calificar Entregas {pendientesCount > 0 ? `(${pendientesCount})` : ''}
          </button>
        </nav>
        <div style={{ marginTop: 'auto' }}>
          <button className="btn btn-danger btn-full" onClick={alCerrarSesion}>Cerrar sesión</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h3>Panel del Docente</h3>
          <div className="user-pill">
            <div className="avatar">{sesion.nombre.charAt(0)}</div>
            <div>
              <strong>{sesion.nombre}</strong>
              <small style={{ display: 'block', color: '#64748b' }}>Docente</small>
            </div>
          </div>
        </header>

        {seccion === 'gestion' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <h3>{editandoId ? 'Editar Publicación Académica' : 'Nueva Publicación Académica'}</h3>
                {editandoId && (
                  <button type="button" className="btn btn-outline" onClick={limpiarFormulario}>
                    Cancelar edición
                  </button>
                )}
              </div>

              <form onSubmit={publicarContenido} style={{ marginTop: '15px' }}>
                <div className="form-group">
                  <label>Curso</label>
                  <select value={curso} onChange={(e) => setCurso(e.target.value)}>
                    {cursosDisponibles.map((nombreCurso) => (
                      <option key={nombreCurso} value={nombreCurso}>{nombreCurso}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Tipo de publicación</label>
                  <select value={tipoPub} onChange={(e) => setTipoPub(e.target.value)}>
                    <option value="Tarea Práctica">Tarea Práctica</option>
                    <option value="Recurso de Clase (PDF/Foto/Video)">Recurso de Clase (PDF/Foto/Video)</option>
                    <option value="Evaluación / Examen Virtual">Evaluación / Examen Virtual</option>
                    <option value="Examen Final">Examen Final</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Título</label>
                  <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Guía de Estudio Unidad 2" />
                </div>

                <div className="form-group">
                  <label>Fecha límite / disponibilidad</label>
                  <input type="datetime-local" value={fechaLimite} onChange={(e) => setFechaLimite(e.target.value)} />
                </div>

                <div className="form-group">
                  <label>Instrucciones o resumen</label>
                  <textarea rows="3" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
                </div>

                {tipoPub === 'Recurso de Clase (PDF/Foto/Video)' && (
                  <div className="form-group">
                    <label>Enlace de video o documento guía (opcional si subes archivo)</label>
                    <input
                      type="url"
                      value={enlaceExterno}
                      onChange={(e) => setEnlaceExterno(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... o enlace a guía"
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Archivo adjunto (PDF, JPG, PNG, WEBP, MP4, WEBM - Máx 25 MB)</label>
                  <input type="file" onChange={(e) => setArchivo(e.target.files[0] || null)} />
                  {pubEnEdicion?.infoArchivo && !archivo && (
                    <small style={{ color: '#475569' }}>
                      Archivo actual: <strong>{pubEnEdicion.infoArchivo.nombre}</strong> (se mantendrá si no eliges otro).
                    </small>
                  )}
                </div>

                {esTipoExamen(tipoPub) && (
                  <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '15px' }}>
                    <h4>Preguntas de Opción Múltiple</h4>
                    {preguntas.map((q, idx) => (
                      <div key={idx} style={{ background: 'white', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #e2e8f0' }}>
                        <strong>Pregunta {idx + 1}</strong>
                        <input
                          type="text"
                          placeholder="Enunciado"
                          value={q.enunciado}
                          onChange={(e) => actualizarPregunta(idx, 'enunciado', e.target.value)}
                          style={{ marginTop: '6px', marginBottom: '6px' }}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                          <input type="text" placeholder="Opción A" value={q.A} onChange={(e) => actualizarPregunta(idx, 'A', e.target.value)} />
                          <input type="text" placeholder="Opción B" value={q.B} onChange={(e) => actualizarPregunta(idx, 'B', e.target.value)} />
                          <input type="text" placeholder="Opción C" value={q.C} onChange={(e) => actualizarPregunta(idx, 'C', e.target.value)} />
                          <input type="text" placeholder="Opción D" value={q.D} onChange={(e) => actualizarPregunta(idx, 'D', e.target.value)} />
                        </div>
                        <select
                          value={q.correcta}
                          onChange={(e) => actualizarPregunta(idx, 'correcta', e.target.value)}
                          style={{ marginTop: '6px' }}
                        >
                          <option value="A">Correcta: A</option>
                          <option value="B">Correcta: B</option>
                          <option value="C">Correcta: C</option>
                          <option value="D">Correcta: D</option>
                        </select>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ marginTop: '10px' }}
                      onClick={() => setPreguntas((prev) => [...prev, { enunciado: '', A: '', B: '', C: '', D: '', correcta: 'A' }])}
                    >
                      + Agregar pregunta
                    </button>
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-full">
                  {editandoId ? 'Guardar cambios de publicación' : 'Publicar en el curso'}
                </button>
              </form>
            </section>

            <section className="card">
              <h3>Publicaciones Activas ({publicaciones.length})</h3>
              <ul style={{ listStyle: 'none', marginTop: '12px', display: 'grid', gap: '10px', maxHeight: '72vh', overflowY: 'auto' }}>
                {publicaciones.map((pub) => {
                  const esExFinal = pub.tipoPublicacion === 'Examen Final';
                  const habilitado = pub.examenFinalHabilitado !== false;

                  return (
                    <li key={pub.id} style={{ padding: '12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                        <div>
                          <strong>{pub.tituloLimpio}</strong>
                          <span className="badge-tag" style={{ marginLeft: '6px' }}>{pub.tipoPublicacion}</span>
                          {esExFinal && (
                            <span className="badge-status" style={{ marginLeft: '6px' }}>
                              {habilitado ? 'Habilitado' : 'Bloqueado'}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0, flexWrap: 'wrap' }}>
                          {esExFinal && (
                            <button
                              type="button"
                              className={habilitado ? 'btn btn-outline' : 'btn btn-primary'}
                              style={{ padding: '4px 8px', fontSize: '11px' }}
                              onClick={() => alternarExamenFinal(pub)}
                            >
                              {habilitado ? 'Bloquear examen' : 'Habilitar examen'}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                            onClick={() => iniciarEdicion(pub)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                            onClick={() => eliminarPublicacion(pub.id)}
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                      <small style={{ display: 'block', color: '#64748b', marginTop: '6px' }}>
                        {pub.curso} · {pub.fechaLimpia.replace('T', ' ')}
                        {pub.infoArchivo ? ` · Archivo: ${pub.infoArchivo.nombre}` : ''}
                        {pub.preguntas?.length > 0 ? ` · ${pub.preguntas.length} pregunta(s)` : ''}
                      </small>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}

        {seccion === 'calificar' && (
          <section className="card">
            <h3>Entregas y Evaluaciones de Estudiantes</h3>
            <table className="data-table" style={{ marginTop: '15px' }}>
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>Curso</th>
                  <th>Actividad</th>
                  <th>Archivo / Respuesta</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {entregas.map((ent) => (
                  <tr key={ent.id}>
                    <td>
                      <strong>{ent.estudiante}</strong>
                      {ent.fechaEntrega && (
                        <small style={{ display: 'block', color: '#64748b' }}>{ent.fechaEntrega}</small>
                      )}
                    </td>
                    <td>{ent.curso || 'General'}</td>
                    <td>{ent.tarea}</td>
                    <td>
                      {ent.archivoNombre ? (
                        <span className="badge-tag">{ent.archivoNombre}</span>
                      ) : (
                        <small style={{ color: '#64748b' }}>Solo texto / examen</small>
                      )}
                    </td>
                    <td><span className="badge-status">{ent.estado}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-outline"
                          onClick={() => setEntregaViendo(ent)}
                        >
                          Abrir entrega
                        </button>
                        <button
                          className="btn btn-primary"
                          onClick={() => {
                            setEntregaCalificando(ent);
                            setNota(ent.nota !== undefined ? String(ent.nota) : '');
                            setRetroalimentacion(ent.retroalimentacion || '');
                          }}
                        >
                          Calificar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>

      {entregaViendo && (
        <div className="custom-confirm-backdrop">
          <div className="custom-confirm-box" style={{ maxWidth: '560px', textAlign: 'left' }}>
            <h4>Entrega de {entregaViendo.estudiante}</h4>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
              {entregaViendo.curso} · {entregaViendo.tarea}
            </p>

            {entregaViendo.textoRespuesta && (
              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '12px', border: '1px solid #e2e8f0' }}>
                <strong style={{ fontSize: '12px', color: '#475569' }}>Respuesta o enlace del estudiante:</strong>
                <p style={{ marginTop: '6px', fontSize: '14px', whiteSpace: 'pre-wrap' }}>{entregaViendo.textoRespuesta}</p>
              </div>
            )}

            {entregaViendo.archivoNombre && (
              <div style={{ background: '#eef2ff', padding: '12px', borderRadius: '8px', marginBottom: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#3730a3' }}>
                  Archivo adjunto: {entregaViendo.archivoNombre}
                </p>
                {entregaViendo.archivoDataUrl ? (
                  <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {entregaViendo.archivoTipo?.startsWith('image/') && (
                      <img
                        src={entregaViendo.archivoDataUrl}
                        alt={entregaViendo.archivoNombre}
                        style={{ maxWidth: '100%', maxHeight: '240px', borderRadius: '8px', objectFit: 'contain' }}
                      />
                    )}
                    {entregaViendo.archivoTipo === 'application/pdf' && (
                      <iframe
                        src={entregaViendo.archivoDataUrl}
                        title={entregaViendo.archivoNombre}
                        style={{ width: '100%', height: '260px', border: '1px solid #cbd5e1', borderRadius: '8px' }}
                      />
                    )}
                    <a
                      href={entregaViendo.archivoDataUrl}
                      download={entregaViendo.archivoNombre}
                      className="btn btn-primary"
                      style={{ textAlign: 'center', textDecoration: 'none' }}
                    >
                      Descargar / Abrir archivo ({entregaViendo.archivoNombre})
                    </a>
                  </div>
                ) : (
                  <small style={{ display: 'block', color: '#475569', marginTop: '4px' }}>
                    Archivo registrado en la entrega (vista previa directa disponible para archivos menores a 2.5 MB).
                  </small>
                )}
              </div>
            )}

            <div className="custom-confirm-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const target = entregaViendo;
                  setEntregaViendo(null);
                  setEntregaCalificando(target);
                  setNota(target.nota !== undefined ? String(target.nota) : '');
                  setRetroalimentacion(target.retroalimentacion || '');
                }}
              >
                Ir a calificar
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setEntregaViendo(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {entregaCalificando && (
        <div className="custom-confirm-backdrop">
          <div className="custom-confirm-box" style={{ textAlign: 'left' }}>
            <h4>Calificar entrega de {entregaCalificando.estudiante}</h4>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>{entregaCalificando.tarea}</p>
            <form onSubmit={guardarCalificacion}>
              <div className="form-group">
                <label>Nota (0 a 10)</label>
                <input type="number" step="0.1" min="0" max="10" value={nota} onChange={(e) => setNota(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Retroalimentación</label>
                <textarea rows="3" value={retroalimentacion} onChange={(e) => setRetroalimentacion(e.target.value)} />
              </div>
              <div className="custom-confirm-actions">
                <button type="button" className="btn btn-outline" onClick={() => setEntregaCalificando(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar calificación</button>
              </div>
            </form>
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