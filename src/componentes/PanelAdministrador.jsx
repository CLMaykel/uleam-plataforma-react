import { useState, useEffect } from 'react';
import { validarCursoAdministrador } from '../validaciones/validacionAdministrador.js';
import { guardarEnAlmacenamiento, leerDeAlmacenamiento } from '../almacenamiento.js';

const CLAVE_CURSOS_ADMIN = 'uleam_admin_cursos_creados';

const CURSOS_BASE = [
  { nombreLimpio: 'Ingeniería de Requisitos', nombreNormalizado: 'ingeniería de requisitos', profesorLimpio: 'Adolfo Meneses', cupo: 35 },
  { nombreLimpio: 'Desarrollo Web', nombreNormalizado: 'desarrollo web', profesorLimpio: 'Adolfo Meneses', cupo: 40 }
];

export default function PanelAdministrador({ sesion, alCerrarSesion }) {
  const [seccion, setSeccion] = useState('overview');
  const [cursos, setCursos] = useState(() =>
    leerDeAlmacenamiento(CLAVE_CURSOS_ADMIN, CURSOS_BASE)
  );

  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Tecnología');
  const [profesor, setProfesor] = useState('Adolfo Meneses');
  const [cupo, setCupo] = useState('30');
  const [descripcion, setDescripcion] = useState('');
  const [toast, setToast] = useState(null);

  const mostrarToast = (mensaje, tipo = 'info') => {
    setToast({ mensaje, tipo });
    setTimeout(() => setToast(null), 3400);
  };

  useEffect(() => {
    guardarEnAlmacenamiento(CLAVE_CURSOS_ADMIN, cursos);
  }, [cursos]);

  const crearCurso = (e) => {
    e.preventDefault();
    const nombresExistentes = cursos.map((c) => c.nombreNormalizado);

    const check = validarCursoAdministrador({
      nombre,
      categoria,
      profesor,
      cupoCrudo: cupo,
      descripcion,
      cursosRegistrados: nombresExistentes
    });

    if (!check.valido) {
      mostrarToast(check.error, 'warning');
      return;
    }

    setCursos((prev) => [check.datos, ...prev]);
    mostrarToast(`Curso "${check.datos.nombreLimpio}" creado con éxito.`, 'success');
    setNombre('');
    setCupo('30');
    setDescripcion('');
    setSeccion('overview');
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo-icon">U</div>
          <span>ULEAM</span>
        </div>
        <p className="menu-label">ADMINISTRADOR</p>
        <nav>
          <button className={`nav-link ${seccion === 'overview' ? 'active' : ''}`} onClick={() => setSeccion('overview')}>
            Resumen Institucional
          </button>
          <button className={`nav-link ${seccion === 'crear-curso' ? 'active' : ''}`} onClick={() => setSeccion('crear-curso')}>
            Crear Nuevo Curso
          </button>
        </nav>
        <div style={{ marginTop: 'auto' }}>
          <button className="btn btn-danger btn-full" onClick={alCerrarSesion}>Cerrar sesión</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h3>Panel de Administración</h3>
          <div className="user-pill">
            <div className="avatar">{sesion.nombre.charAt(0)}</div>
            <div>
              <strong>{sesion.nombre}</strong>
              <small style={{ display: 'block', color: '#64748b' }}>Administrador</small>
            </div>
          </div>
        </header>

        {seccion === 'overview' && (
          <section>
            <div className="stats-grid" style={{ marginBottom: '20px' }}>
              <div className="stat-card">
                <span>Cursos Activos</span>
                <strong>{cursos.length}</strong>
              </div>
              <div className="stat-card">
                <span>Estudiantes Registrados</span>
                <strong>1,240</strong>
              </div>
              <div className="stat-card">
                <span>Docentes Activos</span>
                <strong>64</strong>
              </div>
            </div>

            <div className="card">
              <h3>Catálogo de Cursos Registrados</h3>
              <table className="data-table" style={{ marginTop: '15px' }}>
                <thead>
                  <tr>
                    <th>Curso</th>
                    <th>Docente</th>
                    <th>Cupo Máximo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {cursos.map((c, idx) => (
                    <tr key={idx}>
                      <td>{c.nombreLimpio}</td>
                      <td>{c.profesorLimpio}</td>
                      <td>{c.cupo} Est.</td>
                      <td><span className="badge-status">Activo</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {seccion === 'crear-curso' && (
          <section className="card" style={{ maxWidth: '540px' }}>
            <h3>Registrar Nuevo Curso</h3>
            <form onSubmit={crearCurso} style={{ marginTop: '15px' }}>
              <div className="form-group">
                <label>Nombre del curso</label>
                <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Arquitectura de Software" />
              </div>
              <div className="form-group">
                <label>Categoría</label>
                <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                  <option value="Tecnología">Tecnología</option>
                  <option value="Negocios">Negocios</option>
                  <option value="Diseño">Diseño</option>
                </select>
              </div>
              <div className="form-group">
                <label>Docente responsable</label>
                <select value={profesor} onChange={(e) => setProfesor(e.target.value)}>
                  <option value="Adolfo Meneses">Adolfo Meneses</option>
                  <option value="Mariana López">Mariana López</option>
                  <option value="Carlos Méndez">Carlos Méndez</option>
                </select>
              </div>
              <div className="form-group">
                <label>Cupo máximo (5 a 100)</label>
                <input type="number" min="5" max="100" value={cupo} onChange={(e) => setCupo(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea rows="3" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary btn-full">Crear curso</button>
            </form>
          </section>
        )}
      </main>

      {toast && (
        <div className="toast-container">
          <div className={`toast-msg toast-${toast.tipo}`}>{toast.mensaje}</div>
        </div>
      )}
    </div>
  );
}