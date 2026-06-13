import { enviarWhatsApp } from './whatsapp';
import { enviarEmail } from './email';
import type { Canal, Destinatarios, ResultadoEnvio } from './tipos';

export type { Canal, Destinatarios, ResultadoEnvio } from './tipos';

// Canales habilitados según las variables de entorno presentes.
// Sin credenciales configuradas cae a CONSOLA, para que el sistema sea
// probable en desarrollo sin contratar nada.
export function canalesActivos(): Canal[] {
  const canales: Canal[] = [];
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) canales.push('WHATSAPP');
  if (process.env.RESEND_API_KEY && process.env.RECORDATORIOS_EMAIL_FROM) canales.push('EMAIL');
  if (canales.length === 0) canales.push('CONSOLA');
  return canales;
}

export async function enviarPorCanal(
  canal: Canal,
  mensaje: string,
  asunto: string,
  destinatarios: Destinatarios,
): Promise<ResultadoEnvio[]> {
  switch (canal) {
    case 'WHATSAPP':
      return Promise.all(destinatarios.whatsapp.map((n) => enviarWhatsApp(n, mensaje)));
    case 'EMAIL':
      return Promise.all(destinatarios.email.map((c) => enviarEmail(c, asunto, mensaje)));
    case 'CONSOLA':
      console.log(`📣 [RECORDATORIO]\n${mensaje}\n`);
      return [{ canal: 'CONSOLA', destino: 'consola', ok: true }];
  }
}
