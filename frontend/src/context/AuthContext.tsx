/**
 * @fileoverview Contexto de Autenticación (AuthContext)
 * 
 * Este módulo gestiona el estado global de autenticación del usuario, 
 * el token de sesión y la persistencia en el almacenamiento local (localStorage).
 * Sigue el principio de Inversión de Dependencia al centralizar la lógica de sesión
 * para que otros componentes no dependan de la implementación específica del storage.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

/**
 * Definición de la entidad Usuario.
 */
interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  username?: string;
}

/**
 * Contrato del Contexto de Autenticación.
 */
interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
  updateUser: (updatedUser: User) => void;
}

// Creamos el contexto con un valor inicial indefinido
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Proveedor de Autenticación (AuthProvider).
 * Envuelve la aplicación para inyectar el estado de autenticación.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  /**
   * Inicializa la autenticación al cargar la aplicación.
   * Verifica si el token guardado sigue siendo válido.
   */
  const initAuth = useCallback(async () => {
    const savedToken = localStorage.getItem('token');
    
    if (savedToken) {
      try {
        setToken(savedToken);
        // Usamos el servicio centralizado 'api' para obtener el perfil actual
        const userData = await api.get('/users/profile', savedToken);
        setUser(userData);
      } catch (error) {
        console.error('[AuthContext] Error verificando sesión:', error);
        // Si hay error (token expirado o inválido), forzamos el cierre de sesión
        logout();
      }
    }
    
    // Finalizamos el estado de carga inicial
    setLoading(false);
  }, []);

  // Ejecutamos la inicialización una sola vez al montar el componente
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  /**
   * Registra una nueva sesión en el sistema.
   * 
   * @param {string} newToken - Token JWT recibido del backend.
   * @param {User} newUser - Datos del usuario autenticado.
   */
  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  /**
   * Finaliza la sesión actual y limpia el almacenamiento persistente.
   */
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  /**
   * Actualiza los datos del usuario en el estado sin cerrar sesión.
   * Útil para cambios de perfil o preferencias.
   */
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Exponemos las funciones y estados a través del proveedor del contexto
  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook personalizado para acceder fácilmente al contexto de autenticación.
 * Lanza un error si se intenta usar fuera del AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
