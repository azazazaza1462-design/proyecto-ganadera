import type { ResultadoEnvio } from './tipos';

// Envío de correo vía Resend (https://resend.com — API HTTP simple, capa gratuita).
// Requiere:
//   RESEND_API_KEY            — API key
//   RECORDATORIOS_EMAIL_FROM  — remitente verificado, ej: "Rancho App <avisos@turancho.com>"

export async function enviarEmail(destino: string, asunto: string, mensaje: string): Promise<ResultadoEnvio> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RECORDATORIOS_EMAIL_FROM;
  if (!apiKey || !from) {
    return { canal: 'EMAIL', destino, ok: false, error: 'Email no configurado (RESEND_API_KEY / RECORDATORIOS_EMAIL_FROM)' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: destino, subject: asunto, text: mensaje }),
    });

    if (!res.ok) {
      const cuerpo = await res.text();
      return { canal: 'EMAIL', destino, ok: false, error: `HTTP ${res.status}: ${cuerpo.slice(0, 300)}` };
    }
    return { canal: 'EMAIL', destino, ok: true };
  } catch (err) {
    return { canal: 'EMAIL', destino, ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
