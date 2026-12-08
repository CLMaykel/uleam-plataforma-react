import { useState } from 'react';
import { leerDeAlmacenamiento, eliminarDeAlmacenamiento } from './almacenamiento.js';
import Login from './componentes/Login.jsx';
import PanelEstudiante from './componentes/PanelEstudiante.jsx';
import PanelDocente from './componentes/PanelDocente.jsx';
import PanelAdministrador from './componentes/PanelAdministrador.jsx';

export default function App() {
  const [sesion, setSesion] = useState(() =>
    leerDeAlmacenamiento('uleam_sesion_activa', null)
  );

  const cerrarSesion = () => {
    eliminarDeAlmacenamiento('uleam_sesion_activa');
    setSesion(null);
  };

  if (!sesion) {
    return <Login alIniciarSesion={setSesion} />;
  }

  if (sesion.rol === 'Estudiante') {
    return <PanelEstudiante sesion={sesion} alCerrarSesion={cerrarSesion} />;
  }

  if (sesion.rol === 'Docente') {
    return <PanelDocente sesion={sesion} alCerrarSesion={cerrarSesion} />;
  }

  return <PanelAdministrador sesion={sesion} alCerrarSesion={cerrarSesion} />;
}