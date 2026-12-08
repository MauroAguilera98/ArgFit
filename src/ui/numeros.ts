// REQ-F7-11 · TST-F7-028 · TASK-D4-51
// Cifras con separador de miles (pedido de Mauro: menos texto plano). A mano y no con toLocaleString("es-AR"), que no separa
// los números de 4 cifras ("1450") y depende del ICU del dispositivo.

/** 20000 da "20.000"; 1450 da "1.450"; 999 queda "999". */
export function miles(n: number): string {
  const signo = n < 0 ? "-" : "";
  return signo + String(Math.trunc(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
