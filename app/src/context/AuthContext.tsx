import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '@/types';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (username: string, email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem('tsv_heiligenrode_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    const users = JSON.parse(localStorage.getItem('tsv_heiligenrode_users') || '[]');
    const foundUser = users.find((u: User) => u.email === email && u.password === password);
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('tsv_heiligenrode_current_user', JSON.stringify(foundUser));
      toast.success(`Willkommen zurück, ${foundUser.username}!`);
      return true;
    } else {
      toast.error('Ungültige E-Mail oder Passwort');
      return false;
    }
  };

  const register = (username: string, email: string, password: string): boolean => {
    const users = JSON.parse(localStorage.getItem('tsv_heiligenrode_users') || '[]');
    
    // Check if email already exists
    if (users.some((u: User) => u.email === email)) {
      toast.error('E-Mail-Adresse bereits registriert');
      return false;
    }
    
    // Check if username already exists
    if (users.some((u: User) => u.username === username)) {
      toast.error('Benutzername bereits vergeben');
      return false;
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      username,
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('tsv_heiligenrode_users', JSON.stringify(users));
    
    // Auto-login after registration
    setUser(newUser);
    localStorage.setItem('tsv_heiligenrode_current_user', JSON.stringify(newUser));
    
    toast.success('Registrierung erfolgreich! Willkommen!');
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tsv_heiligenrode_current_user');
    toast.success('Erfolgreich abgemeldet');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
