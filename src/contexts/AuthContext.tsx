import { createContext, useContext, useState, type ReactNode } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface AuthUser {
  id: number;
  username: string;
  role: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const login = async (username: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, PasswordHash: password }),
      });
      if (!res.ok) {
        if (res.status === 0) {
          return { success: false, error: 'Erreur du service. Veuillez réessayer plus tard.' };
        }
        return { success: false, error: 'Nom d\'utilisateur ou mot de passe incorrect.' };
      }
      const data = await res.json();
      setIsAuthenticated(true);
      setUser(data);
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Service indisponible. Veuillez réessayer plus tard.' };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
