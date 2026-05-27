/**
 * @fileoverview Página de Registro de Usuarios
 * 
 * Permite a nuevos usuarios crear una cuenta mediante formulario o Google OAuth.
 * Aplica principios SOLID y manejo de estados complejo (validaciones visuales).
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, Lock, Loader2, Eye, EyeOff, AlertCircle, Fingerprint } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const Register: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // -- ESTADOS LOCALES --
  const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  /**
   * Maneja el registro mediante el formulario de la plataforma.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Petición de creación de usuario al backend
      // Mapeo explícito para asegurar la integridad de los datos
      const data = await api.post('/users/register', {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      
      // 2. Si es exitoso, iniciamos sesión automáticamente con el token recibido
      login(data.token, data);
      
      // 3. Navegación al catálogo
      navigate('/catalog');
    } catch (err: any) {
      // 4. Captura de errores (ej: email ya registrado)
      setError(err || t('AUTH.ERRORS.REGISTER_FAILED'));
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Maneja el registro rápido mediante Google OAuth.
   */
  const handleGoogleSuccess = async (credentialResponse: any) => {
    setIsLoading(true);
    setError(null);
    try {
      // El backend se encarga de crear el usuario si no existe o loguearlo si ya existe.
      const data = await api.post('/users/google', { 
        credential: credentialResponse.credential 
      });
      
      login(data.token, data);
      navigate('/catalog');
    } catch (err) {
      setError(t('AUTH.ERRORS.GOOGLE_REG_FAILED'));
    } finally {
      setIsLoading(false);
    }
  };

  // --- ESTRUCTURA DE LA VISTA ---
  return (
    <div className="flex-grow flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-md w-full space-y-8">
        
        {/* Cabecera */}
        <div className="text-center">
          <h2 className="mt-6 text-4xl font-black text-gray-900 tracking-tight">{t('AUTH.REGISTER_TITLE')}</h2>
          <p className="mt-2 text-sm font-medium text-gray-500">{t('AUTH.REGISTER_SUBTITLE')}</p>
        </div>

        {/* Tarjeta Principal */}
        <div className="card p-8 shadow-xl bg-white border border-gray-100">
          
          {/* Registro con Google */}
          <div className="mb-8 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError(t('AUTH.ERRORS.GOOGLE_REG_FAILED'))}
              theme="outline"
              shape="pill"
              text="signup_with"
            />
          </div>

          {/* Separador */}
          <div className="relative mb-8 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
            <span className="relative px-4 bg-white text-gray-400 text-[10px] font-bold uppercase tracking-widest">{t('AUTH.OR_EMAIL')}</span>
          </div>

          {/* Formulario de Datos */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Mensaje de Error persistente */}
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold flex items-center gap-2 border border-red-100 animate-shake">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <div className="space-y-4">
              {/* Campo Nombre Completo */}
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type="text"
                  required
                  className="input-field pl-12"
                  placeholder={t('AUTH.NAME')}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              {/* Campo Nombre de Usuario (NUEVO) */}
              <div className="relative group">
                <Fingerprint className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type="text"
                  required
                  className="input-field pl-12"
                  placeholder={t('AUTH.USERNAME')}
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                />
              </div>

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

              {/* Campo Contraseña con toggle de visibilidad */}
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="input-field pl-12 pr-12"
                  placeholder={t('AUTH.PASSWORD')}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Términos y Condiciones (Simulado) */}
            <div className="flex items-start gap-2 pt-2">
              <input type="checkbox" required className="mt-1 accent-primary" />
              <p className="text-xs text-gray-500 leading-tight">
                {t('AUTH.TERMS.AGREE')} <span className="text-primary font-bold cursor-pointer hover:underline">{t('AUTH.TERMS.SERVICE')}</span> {t('AUTH.TERMS.AND')} <span className="text-primary font-bold cursor-pointer hover:underline">{t('AUTH.TERMS.PRIVACY')}</span>.
              </p>
            </div>

            {/* Botón de envío */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4 shadow-lg shadow-primary/20 mt-6"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : t('AUTH.REGISTER_BTN')}
            </button>
          </form>

          {/* Enlace para usuarios ya registrados */}
          <div className="mt-8 text-center border-t border-gray-50 pt-8">
            <p className="text-sm font-medium text-gray-500">
              {t('AUTH.ALREADY_ACCOUNT')}{' '}
              <Link to="/login" className="text-primary font-bold hover:underline transition-all">
                {t('AUTH.LOGIN_LINK')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
