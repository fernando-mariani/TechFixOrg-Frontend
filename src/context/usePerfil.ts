import { createContext, useContext } from 'react';
import type { EstadoPerfil } from '../types/PerfilTypes';

export const PerfilContext = createContext<EstadoPerfil | null>(null);

export function usePerfil() {
  const perfil = useContext(PerfilContext);
  if (!perfil) throw new Error('usePerfil deve ser usado dentro de PerfilProvider.');
  return perfil;
}
