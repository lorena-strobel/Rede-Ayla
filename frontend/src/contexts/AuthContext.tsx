import React, { createContext, useContext, useState } from 'react';

export interface UsuarioLogado {
  id: number;
  login: string;
  email: string;
  cpf: string;
  perfil: string; // 'USUARIA' | 'ADMIN'
  identidadeVerificada?: boolean;
}

interface AuthContextData {
  usuario: UsuarioLogado | null;
  isAdmin: boolean;
  setUsuario: (usuario: UsuarioLogado | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({
  usuario: null,
  isAdmin: false,
  setUsuario: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);

  const isAdmin = usuario?.perfil?.toUpperCase() === 'ADMIN';

  const logout = () => {
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, isAdmin, setUsuario, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

