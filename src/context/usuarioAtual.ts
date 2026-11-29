import { apiUrl } from '../apiUrl';
import type { User } from '../types/AuthTypes';

export function consultarUsuarioAtual(token: string, signal: AbortSignal) {
  return fetch(`${apiUrl}/usuarios/me`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    signal,
  });
}

export async function lerUsuarioAtual(resposta: Response): Promise<User> {
  const dados: Partial<User> | null = await resposta.json();
  const { nome, email, role } = dados ?? {};
  if (typeof nome !== 'string' || typeof email !== 'string' || typeof role !== 'string') {
    throw new Error('A API retornou dados de perfil inválidos.');
  }
  return { nome, email, role };
}
