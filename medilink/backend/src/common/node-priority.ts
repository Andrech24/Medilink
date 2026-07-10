/**
 * Jerarquia de prioridad de tipos de nodo para el ORDEN TOTAL.
 * Numero menor = mayor prioridad.
 * Regla: A precede a B si (T_A < T_B) OR (T_A == T_B AND ID_A < ID_B).
 */
export const NODE_TYPE_PRIORITY: Record<string, number> = {
  OP911: 1,
  HOSP: 2,
  AMB: 3,
  PARA: 4,
  ESP: 5,
};

export function nodeTypeFromCode(code: string): string {
  return (code || '').split('-')[0];
}

export function nodePriority(code: string): number {
  return NODE_TYPE_PRIORITY[nodeTypeFromCode(code)] ?? 99;
}

export interface LamportComparable {
  lamportTimestamp: number;
  nodeCode: string;
}

export function compareByLamport(a: LamportComparable, b: LamportComparable): number {
  if (a.lamportTimestamp !== b.lamportTimestamp) return a.lamportTimestamp - b.lamportTimestamp;
  const pa = nodePriority(a.nodeCode);
  const pb = nodePriority(b.nodeCode);
  if (pa !== pb) return pa - pb;
  return a.nodeCode.localeCompare(b.nodeCode);
}

export function compactNodeCode(code: string): string {
  const parts = (code || '').split('-');
  const type = parts[0];
  const rest = parts.slice(2).join('');
  if (type === 'OP911') return 'OP911';
  if (type === 'HOSP' || type === 'ESP') return `${type}_${rest}`;
  return `${type}${rest}`;
}
