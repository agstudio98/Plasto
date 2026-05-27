/**
 * @fileoverview Página de Inicio de Sesión (Login)
 * 
 * Gestiona la autenticación de usuarios mediante email/password o Google OAuth.
 * Aplica el principio de Responsabilidad Única (SRP) y delegación al servicio API.
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const Login: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // -- ESTADO LOCAL --
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Maneja el envío del formulario de login tradicional.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Petición al servicio de autenticación
      const data = await api.post('/users/login', formData);
      
      // 2. Notificar al contexto global de la sesión exitosa
      login(data.token, data);
      
      // 3. Redirigir al catálogo
      navigate('/catalog');
    } catch (err: any) {
      // 4. Gestionar errores de credenciales o red
      setError(err || t('AUTH.ERRORS.LOGIN_FAILED'));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Maneja el éxito de la autenticación con Google.
   */
  const handleGoogleSuccess = async (credentialResponse: any) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Enviar credencial de Google al backend para validación y sesión
      const data = await api.post('/users/google', { 
        credential: credentialResponse.credential 
      });
      
      // 2. Iniciar sesión localmente
      login(data.token, data);
      navigate('/catalog');
    } catch (err) {
      setError(t('AUTH.ERRORS.GOOGLE_FAILED'));
    } finally {
      setIsLoading(false);
    }
  };

  // --- ESTRUCTURA DE LA VISTA ---
  return (
    <div className="flex-grow flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-md w-full space-y-8">
        
        {/* Encabezado */}
        <div className="text-center">
          <h2 className="mt-6 text-4xl font-black text-gray-900 tracking-tight">{t('AUTH.LOGIN_TITLE')}</h2>
          <p className="mt-2 text-sm font-medium text-gray-500">{t('AUTH.LOGIN_SUBTITLE')}</p>
        </div>

        {/* Contenedor del Formulario */}
        <div className="card p-8 shadow-xl bg-white border border-gray-100">
          
          {/* Botón de Google OAuth */}
          <div className="mb-8 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError(t('AUTH.ERRORS.GOOGLE_FAILED'))}
              useOneTap
              theme="outline"
              shape="pill"
            />
          </div>

          {/* Separador visual */}
          <div className="relative mb-8 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <span className="relative px-4 bg-white text-gray-400 text-[10px] font-bold uppercase tracking-widest">{t('AUTH.OR_EMAIL')}</span>
          </div>

          {/* Formulario Tradicional */}
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold flex items-center gap-2 border border-red-100 animate-shake">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <div className="space-y-4">
              {/* Campo Email */}
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type="email"
                  required
                  className="input-field pl-12"
                  placeholder={t('AUTH.EMAIL')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              {/* Campo Contraseña */}
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type="password"
                  required
                  className="input-field pl-12"
                  placeholder={t('AUTH.PASSWORD')}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            {/* Botón de Acción Principal */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4 shadow-lg shadow-primary/20"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : t('AUTH.LOGIN_BTN')}
            </button>
          </form>

          {/* Link de Navegación Alternativa */}
          <div className="mt-8 text-center">
            <p className="text-sm font-medium text-gray-500">
              {t('AUTH.NO_ACCOUNT')}{' '}
              <Link to="/register" className="text-primary font-bold hover:underline transition-all">
                {t('AUTH.REGISTER_LINK')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
