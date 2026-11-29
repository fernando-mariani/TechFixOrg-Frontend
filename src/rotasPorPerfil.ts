export type PerfilOperacional = 'ADMIN' | 'GERENTE' | 'TECNICO';

export const destinosPorPerfil = new Map<string, { inicio: string; pedidos: string }>([
  ['ADMIN', { inicio: '/admin', pedidos: '/admin/pedidos' }],
  ['TECNICO', { inicio: '/tecnico/home', pedidos: '/tecnico/home#orders-title' }],
  ['GERENTE', { inicio: '/gerente/home', pedidos: '/gerente/home#orders-title' }],
]);

export function inicioDoPerfil(perfil: string) {
  return destinosPorPerfil.get(perfil)?.inicio ?? '/perfil';
}
