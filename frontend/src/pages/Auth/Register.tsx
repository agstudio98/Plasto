/**
 * @fileoverview Página de Registro de Usuarios
 * 
 * Permite a nuevos usuarios crear una cuenta mediante formulario.
 * Aplica principios SOLID y manejo de estados complejo (validaciones visuales).
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, Lock, Loader2, Eye, EyeOff, Fingerprint } from 'lucide-react';
import { api } from '../../services/api';

export const Register: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // -- ESTADOS LOCALES --
  const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  /**
   * Maneja el registro mediante el formulario de la plataforma.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (requiresVerification) {
        await api.post('/users/verify-email', { email: formData.email, code: verificationCode });
        setRequiresVerification(false);
        setError(null);
        navigate('/login');
        return;
      }
      // 1. Petición de creación de usuario al backend
      // Mapeo explícito para asegurar la integridad de los datos
      await api.post('/users/register', {
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      
      setRequiresVerification(true);
      setVerificationCode('');
      setError('Te enviamos un código de seis dígitos. Ingrésalo para confirmar tu correo.');
    } catch (err: any) {
      // 4. Captura de errores (ej: email ya registrado)
      setError(err || t('AUTH.ERRORS.REGISTER_FAILED'));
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
          
          {/* Formulario de Datos */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100">{error}</div>}
            {!requiresVerification && <>

            <div className="space-y-4">
              {/* Campo Nombre Completo */}
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                <input
                  type="text"
                  required
                  minLength={2}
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
                  minLength={3}
                  maxLength={30}
                  pattern="[a-z0-9._-]+"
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
                  minLength={10}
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
            </>}

            {requiresVerification && <div className="relative group">
              <label className="block text-sm font-medium text-gray-600 mb-2">Código de verificación</label>
              <input type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required value={verificationCode} onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))} className="input-field text-center tracking-[.5em]" placeholder="123456" />
            </div>}

            {/* Botón de envío */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4 shadow-lg shadow-primary/20 mt-6"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : requiresVerification ? 'Confirmar correo' : t('AUTH.REGISTER_BTN')}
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
