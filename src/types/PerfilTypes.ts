import type { User } from './AuthTypes';

export type EstadoPerfil =
  | { status: 'carregando' }
  | { status: 'pronto'; usuario: User }
  | { status: 'erro'; recarregarPerfil: () => void };
