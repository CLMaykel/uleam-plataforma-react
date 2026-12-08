export const CORREO_INSTITUCIONAL_REGEX =
  /^[a-zA-Z0-9._%+-]+@(uleam\.edu\.ec|estudiante\.edu\.ec|profesor\.edu\.ec|admin\.edu\.ec)$/i;

export function validarDatosAcceso(correo, contrasena) {
  const correoLimpio = (correo || "").trim();
  const contrasenaLimpia = (contrasena || "").trim();

  if (!correoLimpio) {
    return { valido: false, mensaje: "Ingresa tu correo electrónico institucional." };
  }
  if (!CORREO_INSTITUCIONAL_REGEX.test(correoLimpio)) {
    return {
      valido: false,
      mensaje: "Usa un correo institucional válido (@uleam.edu.ec, @estudiante.edu.ec, etc.)."
    };
  }
  if (!contrasenaLimpia) {
    return { valido: false, mensaje: "Ingresa tu contraseña." };
  }

  return { valido: true, correo: correoLimpio, contrasena: contrasenaLimpia };
}