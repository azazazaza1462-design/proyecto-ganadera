import type { ResultadoEnvio } from './tipos';

// Envío por WhatsApp Cloud API (Meta). Requiere:
//   WHATSAPP_TOKEN     — token permanente de la app de Meta
//   WHATSAPP_PHONE_ID  — ID del número de teléfono emisor
//
// NOTA de producción: la API solo permite mensajes de texto libre dentro de la
// ventana de 24 h tras el último mensaje del cliente. Para recordatorios
// iniciados por el negocio, Meta exige una PLANTILLA aprobada. Si defines
// WHATSAPP_TEMPLATE (nombre de la plantilla, con una variable {{1}} para el
// cuerpo), se envía como plantilla; si no, como texto libre (útil en pruebas).

const API_VERSION = 'v21.0';

export async function enviarWhatsApp(numero: string, mensaje: string): Promise<ResultadoEnvio> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  if (!token || !phoneId) {
    return { canal: 'WHATSAPP', destino: numero, ok: false, error: 'WhatsApp no configurado (WHATSAPP_TOKEN / WHATSAPP_PHONE_ID)' };
  }

  const template = process.env.WHATSAPP_TEMPLATE;
  const payload = template
    ? {
        messaging_product: 'whatsapp',
        to: numero,
        type: 'template',
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? 'es_MX' },
          components: [
            {
              type: 'body',
              // WhatsApp no acepta saltos de línea en parámetros de plantilla.
              parameters: [{ type: 'text', text: mensaje.replace(/\n+/g, ' · ') }],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: numero,
        type: 'text',
        text: { body: mensaje },
      };

  try {
    const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const cuerpo = await res.text();
      return { canal: 'WHATSAPP', destino: numero, ok: false, error: `HTTP ${res.status}: ${cuerpo.slice(0, 300)}` };
    }
    return { canal: 'WHATSAPP', destino: numero, ok: true };
  } catch (err) {
    return { canal: 'WHATSAPP', destino: numero, ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
