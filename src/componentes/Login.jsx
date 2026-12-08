import { useState } from 'react';
import { validarDatosAcceso } from '../validaciones/validacionAcceso.js';
import { guardarEnAlmacenamiento } from '../almacenamiento.js';

const CUENTAS_PRUEBA = [
  {
    correo: 'bryan.chiquito@estudiante.edu.ec',
    contrasena: 'estudiante123',
    rol: 'Estudiante',
    nombre: 'Bryan Chiquito'
  },
  {
    correo: 'adolfo.meneses@profesor.edu.ec',
    contrasena: 'profesor123',
    rol: 'Docente',
    nombre: 'Adolfo Meneses'
  },
  {
    correo: 'maykel.castro@admin.edu.ec',
    contrasena: 'admin123',
    rol: 'Administrador',
    nombre: 'Maykel Castro'
  }
];

export default function Login({ alIniciarSesion }) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const manejarEnvio = (e) => {
    e.preventDefault();
    const validacion = validarDatosAcceso(correo, contrasena);

    if (!validacion.valido) {
      setError(validacion.mensaje);
      return;
    }

    const cuenta = CUENTAS_PRUEBA.find(
      (c) =>
        c.correo.toLowerCase() === validacion.correo.toLowerCase() &&
        c.contrasena === validacion.contrasena
    );

    if (!cuenta) {
      setError('Credenciales incorrectas.');
      return;
    }

    setError('');
    setCargando(true);

    const sesion = {
      correo: cuenta.correo,
      rol: cuenta.rol,
      nombre: cuenta.nombre,
      fechaIngreso: new Date().toISOString()
    };

    guardarEnAlmacenamiento('uleam_sesion_activa', sesion);
    alIniciarSesion(sesion);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e1b4b 0%, #4f46e5 100%)'
      }}
    >
      <div
        style={{
          background: 'white',
          padding: '40px',
          borderRadius: '16px',
          width: '420px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div className="logo-icon" style={{ margin: '0 auto 10px' }}>U</div>
          <h2>Plataforma ULEAM</h2>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '5px' }}>
            Ingresa tus credenciales para continuar
          </p>
        </div>

        <form onSubmit={manejarEnvio} noValidate>
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <input
              type="email"
              id="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="ejemplo@uleam.edu.ec"
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" disabled={cargando} className="btn btn-primary btn-full">
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>

          {error && (
            <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '10px', textAlign: 'center' }}>
              {error}
            </div>
          )}
        </form>

        <div style={{ marginTop: '20px', padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '11px' }}>
          <p><strong>Cuentas de acceso:</strong></p>
          <ul style={{ marginTop: '5px', listStylePosition: 'inside' }}>
            <li>Estudiante: bryan.chiquito@estudiante.edu.ec / estudiante123</li>
            <li>Profesor: adolfo.meneses@profesor.edu.ec / profesor123</li>
            <li>Admin: maykel.castro@admin.edu.ec / admin123</li>
          </ul>
        </div>
      </div>
    </div>
  );
}