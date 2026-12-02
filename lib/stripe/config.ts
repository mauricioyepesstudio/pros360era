export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "http://localhost:3002";

/**
 * RETIRADA (decisión del dueño, 2-dic-2026): EVOLUSA ya no cobra $25 por
 * conexión. El modelo es prueba completa de 60 días y luego un plan
 * (lib/professional-plans.ts). El importe se conserva solo para leer pagos
 * históricos en el webhook; CONNECTION_FEE_ENABLED=false impide crear cobros.
 */
export const CONNECTION_FEE_ENABLED = false;
export const CONNECTION_FEE_CENTS = 2500;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}
