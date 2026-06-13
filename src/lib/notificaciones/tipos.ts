export type Canal = 'WHATSAPP' | 'EMAIL' | 'CONSOLA';

export interface ResultadoEnvio {
  canal: Canal;
  destino: string;
  ok: boolean;
  error?: string;
}

export interface Destinatarios {
  // Números en formato E.164 sin "+", ej: 5219991234567
  whatsapp: string[];
  email: string[];
}
