/**
 * @fileoverview Página de Gestión de Usuario (Perfil y Configuración)
 * 
 * Permite a los usuarios actualizar sus datos personales (Nombre, Email),
 * cambiar su foto de perfil y gestionar la seguridad (Contraseña).
 * Aplica principios SOLID:
 * - Single Responsibility (SRP): El componente gestiona las diferentes pestañas de configuración.
 * - Desacoplamiento: Utiliza el servicio 'api' y el 'AuthContext' para sincronizar el estado global.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Shield, LogOut, Save, Camera, Loader2, Key, Eye, EyeOff, Check, X, MessageSquare, Trash2, ExternalLink, BookOpen, Edit } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../../components/Modal';
import { Notification } from '../../components/Notification';

/**
 * Representación simplificada de un tema para el listado del gestor.
 */
interface UserTopic {
  _id: string;
  title: string;
  titleEn?: string;
  category: string;
  createdAt: string;
  commentCount?: number;
}

/**
 * Representación simplificada de un curso para el listado del gestor.
 */
interface UserCourse {
  _id: string;
  title: string;
  titleEn?: string;
  category: string;
  createdAt: string;
}

export const GestorUser: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isEn = i18n.language === 'en';
  
  // 1. ACCESO AL ESTADO GLOBAL DE AUTENTICACIÓN
  const { user, token, login, logout, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. ESTADOS DE NAVEGACIÓN INTERNA
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'topics' | 'courses' | 'logout'>('profile');
  
  // 3. ESTADOS DE DATOS DE PERFIL
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // 4. ESTADOS DE UI Y FEEDBACK
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info', text: string }>({ type: 'info', text: '' });
  
  // 5. ESTADOS DE MODALES DE CONFIRMACIÓN
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'default' | 'danger';
    confirmLabel?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'default'
  });

  // 6. ESTADOS DE SEGURIDAD (Cambio de Contraseña)
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  // 6. ESTADO DE HILOS DEL USUARIO
  const [userTopics, setUserTopics] = useState<UserTopic[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);

  // 7. ESTADO DE CURSOS DEL USUARIO
  const [userCourses, setUserCourses] = useState<UserCourse[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  /**
   * Obtiene los hilos publicados por el usuario actual.
   */
  const fetchUserTopics = useCallback(async () => {
    // Verificación exhaustiva del ID del usuario
    const userId = user?._id || (user as any)?.id;
    if (!token || !userId) return;

    setIsLoadingTopics(true);
    try {
      // Pasamos tanto author como authorId por compatibilidad
      const response = await api.get(`/topics?author=${userId}&authorId=${userId}`);
      if (response && response.topics) {
        setUserTopics(response.topics);
      }
    } catch (error) {
      console.error('[GestorUser] Error loading topics:', error);
    } finally {
      setIsLoadingTopics(false);
    }
  }, [token, user]);

  /**
   * Obtiene los cursos creados por el usuario actual.
   */
  const fetchUserCourses = useCallback(async () => {
    const userId = user?._id || (user as any)?.id;
    // Evitamos peticiones accidentales sin ID real
    if (!token || !userId || userId === 'undefined') return;

    setIsLoadingCourses(true);
    try {
      const response = await api.get(`/courses?creator=${userId}`);
      if (response) {
        // Filtro de seguridad adicional en el frontend
        const filtered = Array.isArray(response) 
          ? response.filter((c: any) => (c.creator?._id || c.creator) === userId)
          : [];
        setUserCourses(filtered);
      }
    } catch (error) {
      console.error('[GestorUser] Error loading courses:', error);
    } finally {
      setIsLoadingCourses(false);
    }
  }, [token, user]);

  /**
   * Carga hilos o cursos cuando se activa la pestaña correspondiente.
   */
  useEffect(() => {
    if (activeTab === 'topics') {
      fetchUserTopics();
    } else if (activeTab === 'courses') {
      fetchUserCourses();
    }
  }, [activeTab, fetchUserTopics, fetchUserCourses]);

  /**
   * Navega a la edición del curso.
   */
  const handleEditCourse = (courseId: string) => {
    navigate(`/creator?edit=${courseId}`);
  };

  /**
   * Elimina un curso desde el gestor.
   */
  const handleDeleteCourse = (courseId: string) => {
    setConfirmModal({
      isOpen: true,
      title: t('CREATOR.DELETE_COURSE') || 'Eliminar Curso',
      message: t('CREATOR.DELETE_CONFIRM') || '¿Estás seguro de que deseas eliminar este curso?',
      type: 'danger',
      confirmLabel: 'Eliminar permanentemente',
      onConfirm: async () => {
        if (!token) return;
        try {
          setIsLoadingCourses(true);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          await api.delete(`/courses/${courseId}`, token);
          setMessage({ type: 'success', text: t('CREATOR.DELETE_SUCCESS') || 'Curso eliminado con éxito' });
          fetchUserCourses(); 
        } catch (error: any) {
          setMessage({ type: 'error', text: error.toString() || 'Error al eliminar el curso' });
        } finally {
          setIsLoadingCourses(false);
        }
      }
    });
  };

  /**
   * Navega a la edición del debate.
   */
  const handleEditTopic = (topicId: string) => {
    navigate(`/forum?editTopic=${topicId}`);
  };

  /**
   * Elimina un hilo desde el gestor.
   */
  const handleDeleteTopic = (topicId: string) => {
    setConfirmModal({
      isOpen: true,
      title: t('FORUM.DELETE_TOPIC') || 'Eliminar Debate',
      message: t('FORUM.DELETE_CONFIRM') || '¿Eliminar este debate?',
      type: 'danger',
      confirmLabel: 'Eliminar permanentemente',
      onConfirm: async () => {
        if (!token) return;
        try {
          setIsLoadingTopics(true);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          await api.delete(`/topics/${topicId}`, token);
          setMessage({ type: 'success', text: t('FORUM.DELETE_SUCCESS_MSG') || 'Debate eliminado con éxito' });
          fetchUserTopics(); 
        } catch (error: any) {
          setMessage({ type: 'error', text: error.toString() || 'Error al eliminar el debate' });
        } finally {
          setIsLoadingTopics(false);
        }
      }
    });
  };

  /**
   * Sincroniza el estado local cuando los datos del usuario global cambian.
   */
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setAvatar(user.avatar || '');
    }
  }, [user]);

  /**
   * Calcula la fortaleza de la contraseña basándose en múltiples criterios.
   */
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { score: 0, label: t('AUTH.STRENGTH.VERY_WEAK'), color: 'bg-gray-200' };
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 0:
      case 1: return { score: 25, label: t('AUTH.STRENGTH.WEAK'), color: 'bg-red-500' };
      case 2: return { score: 50, label: t('AUTH.STRENGTH.MEDIUM'), color: 'bg-orange-500' };
      case 3: return { score: 75, label: t('AUTH.STRENGTH.STRONG'), color: 'bg-yellow-500' };
      case 4: return { score: 100, label: t('AUTH.STRENGTH.VERY_STRONG'), color: 'bg-green-500' };
      default: return { score: 0, label: t('AUTH.STRENGTH.VERY_WEAK'), color: 'bg-gray-200' };
    }
  };

  /**
   * Valida si la contraseña cumple con los requisitos mínimos de seguridad del sistema.
   */
  const isPasswordSecure = (pass: string) => {
    return pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass) && /[^A-Za-z0-9]/.test(pass);
  };

  const strength = getPasswordStrength(newPassword);

  /**
   * Procesa la selección de una nueva imagen de avatar.
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  /**
   * Persiste los cambios del perfil en el servidor.
   * Maneja tanto la subida de imagen como la actualización de campos de texto.
   */
  const handleSave = async () => {
    if (!token) return;
    setIsLoading(true);
    setMessage({ type: 'info', text: '' });

    try {
      let finalAvatar = avatar;
      
      // 1. Subida de imagen (si se ha seleccionado una nueva)
      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);
        const uploadRes = await api.post('/users/upload', formData, { token, isFormData: true });
        finalAvatar = uploadRes.path;
      }

      // 2. Actualización de datos mediante petición PUT
      const userData = await api.put('/users/profile', {
        name,
        email,
        avatar: finalAvatar
      }, token);

      // 3. Sincronización del estado global (Context)
      // Extraemos el token si el backend lo renueva, sino mantenemos el actual.
      const { token: newToken, ...rest } = userData;
      if (newToken) {
         login(newToken, rest);
      } else {
         updateUser(rest);
      }
      
      setMessage({ type: 'success', text: t('USER.SAVE_SUCCESS') || 'Perfil actualizado con éxito' });
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.toString() || 'Error al actualizar el perfil' });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Ejecuta la actualización de la contraseña del usuario.
   */
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    // Validaciones de negocio antes del envío
    if (!isPasswordSecure(newPassword)) {
      setMessage({ type: 'error', text: 'La nueva contraseña no cumple los requisitos de seguridad.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden.' });
      return;
    }

    setIsLoading(true);
    try {
      await api.put('/users/profile', { password: newPassword }, token);
      setMessage({ type: 'success', text: 'Contraseña actualizada con éxito' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setMessage({ type: 'error', text: 'Error al actualizar la contraseña' });
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: t('USER.INFO'), icon: <User size={18} /> },
    { id: 'courses', label: t('USER.MY_COURSES') || 'Mis Cursos', icon: <BookOpen size={18} /> },
    { id: 'topics', label: t('FORUM.MY_TOPICS') || 'Mis Debates', icon: <MessageSquare size={18} /> },
    { id: 'security', label: t('USER.SECURITY'), icon: <Shield size={18} /> },
    { id: 'logout', label: t('USER.LOGOUT'), icon: <LogOut size={18} /> },
  ];

  // --- ESTRUCTURA DE LA VISTA ---
  return (
    <div className="flex-grow max-w-5xl mx-auto px-4 py-12 w-full min-h-[calc(100vh-64px)]">
      <div className="card shadow-2xl overflow-hidden bg-white border border-gray-100">
        <div className="md:flex">
          
          {/* BARRA LATERAL DE NAVEGACIÓN DE AJUSTES */}
          <div className="md:w-64 bg-gray-50/50 p-8 border-r border-gray-100">
            <h2 className="text-xl font-black mb-8 italic text-gray-900 tracking-tight">{t('USER.CONFIG')}</h2>
            <nav className="space-y-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${
                    activeTab === tab.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105' 
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* ÁREA DE CONTENIDO DINÁMICO */}
          <div className="flex-1 p-8 md:p-12">
            
            {/* PESTAÑA: PERFIL PERSONAL */}
            {activeTab === 'profile' && (
              <div className="space-y-10 animate-fade-in">
                
                {/* Gestión de Avatar */}
                <div className="flex items-center gap-6 pb-10 border-b border-gray-50">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary text-4xl font-bold overflow-hidden border-4 border-white shadow-xl">
                      {previewUrl ? (
                        <img src={previewUrl} alt="Vista previa" className="w-full h-full object-cover" />
                      ) : (
                        <img 
                          src={avatar ? (avatar.startsWith('http') ? avatar : `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'}${avatar}`) : "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                          alt="Avatar" 
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"; }}
                        />
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="text-white" size={24} />
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 leading-none">{user?.name}</h3>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2 italic">{user?.email}</p>
                    <button onClick={() => fileInputRef.current?.click()} className="mt-4 text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:underline">
                      {t('USER.CHANGE_AVATAR') || 'Cambiar foto de perfil'}
                    </button>
                  </div>
                </div>

                {/* Campos de edición */}
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('USER.INFO')}</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold" 
                    />
                  </div>
                </div>

                {/* Botón Guardar Cambios */}
                <div className="flex justify-end pt-4">
                  <button 
                    onClick={handleSave} 
                    disabled={isLoading} 
                    className="btn-primary flex items-center gap-2 px-10 py-4 shadow-xl shadow-primary/20 uppercase tracking-widest text-xs font-black"
                  >
                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} 
                    {isLoading ? t('USER.SAVING') : t('USER.SAVE')}
                  </button>
                </div>
              </div>
            )}

            {/* PESTAÑA: GESTIÓN DE CURSOS */}
            {activeTab === 'courses' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-black italic text-gray-900">{t('USER.MY_COURSES') || 'Mis Cursos Creados'}</h3>
                  <button 
                    onClick={() => navigate('/creator')} 
                    className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:underline"
                  >
                    {t('CREATOR.PUBLISH') || 'Nuevo Curso'} <ExternalLink size={12} />
                  </button>
                </div>

                {isLoadingCourses ? (
                  <div className="flex justify-center py-20">
                    <Loader2 size={32} className="animate-spin text-primary" />
                  </div>
                ) : userCourses.length === 0 ? (
                  <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                    <BookOpen size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{t('CATALOG.NO_COURSES') || 'No has creado ningún curso aún.'}</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {userCourses.map(course => (
                      <div key={course._id} className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group">
                        <div className="flex-grow">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[8px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded">{course.category}</span>
                            <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">{new Date(course.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h4 className="font-black text-gray-900 group-hover:text-primary transition-colors">
                            {isEn && course.titleEn ? course.titleEn : course.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button 
                            onClick={() => handleEditCourse(course._id)}
                            className="flex-1 sm:flex-none p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-primary hover:bg-primary/5 transition-all"
                            title="Editar curso"
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            onClick={() => navigate(`/catalog/${course._id}`)}
                            className="flex-1 sm:flex-none p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-primary hover:bg-primary/5 transition-all"
                            title="Ver en el catálogo"
                          >
                            <ExternalLink size={18} />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteCourse(course._id)}
                            className="flex-1 sm:flex-none p-2.5 bg-red-50 text-red-400 rounded-xl hover:text-white hover:bg-red-500 transition-all shadow-sm"
                            title="Eliminar permanentemente"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PESTAÑA: GESTIÓN DE HILOS */}
            {activeTab === 'topics' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-black italic text-gray-900">{t('FORUM.MY_TOPICS') || 'Mis Debates Publicados'}</h3>
                  <button 
                    onClick={() => navigate('/forum')} 
                    className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2 hover:underline"
                  >
                    {t('FORUM.NEW_TOPIC') || 'Nuevo Debate'} <ExternalLink size={12} />
                  </button>
                </div>

                {isLoadingTopics ? (
                  <div className="flex justify-center py-20">
                    <Loader2 size={32} className="animate-spin text-primary" />
                  </div>
                ) : userTopics.length === 0 ? (
                  <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                    <MessageSquare size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">{t('FORUM.NO_TOPICS') || 'No has publicado ningún debate aún.'}</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {userTopics.map(topic => (
                      <div key={topic._id} className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group">
                        <div className="flex-grow">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[8px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded">{topic.category}</span>
                            <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">{new Date(topic.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h4 className="font-black text-gray-900 group-hover:text-primary transition-colors">
                            {isEn && topic.titleEn ? topic.titleEn : topic.title}
                          </h4>
                          <div className="flex items-center gap-1 mt-1">
                            <MessageSquare size={10} className="text-gray-400" />
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{topic.commentCount || 0} {t('FORUM.REPLIES')}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button 
                            onClick={() => handleEditTopic(topic._id)}
                            className="flex-1 sm:flex-none p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-primary hover:bg-primary/5 transition-all"
                            title="Editar debate"
                          >
                            <Edit size={18} />
                          </button>
                          <button 
                            onClick={() => navigate('/forum')} // Se podría mejorar pasando el topicId al foro
                            className="flex-1 sm:flex-none p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:text-primary hover:bg-primary/5 transition-all"
                            title="Ver en el foro"
                          >
                            <ExternalLink size={18} />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteTopic(topic._id)}
                            className="flex-1 sm:flex-none p-2.5 bg-red-50 text-red-400 rounded-xl hover:text-white hover:bg-red-500 transition-all shadow-sm"
                            title="Eliminar permanentemente"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PESTAÑA: SEGURIDAD (Password) */}
            {activeTab === 'security' && (
              <div className="space-y-8 animate-fade-in">
                <div className="space-y-6">
                  <h3 className="text-xl font-black flex items-center gap-2 italic text-gray-900">
                    <Key size={20} className="text-primary" />
                    {t('USER.CHANGE_PASSWORD') || 'Cambiar Contraseña'}
                  </h3>
                  
                  <form onSubmit={handlePasswordChange} className="space-y-8">
                    <div className="grid gap-6">
                      {/* Campo Nueva Contraseña */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('AUTH.PASSWORD')}</label>
                        <div className="relative">
                          <input 
                            type={showPasswords ? "text" : "password"}
                            value={newPassword} 
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full p-4 pr-12 rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary outline-none transition-all font-bold"
                            placeholder="Mínimo 8 caracteres"
                          />
                          <button type="button" onClick={() => setShowPasswords(!showPasswords)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors">
                            {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      {/* Medidor de Fortaleza Dinámico */}
                      {newPassword && (
                        <div className="space-y-4 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em]">
                            <span className="text-gray-400">{t('AUTH.STRENGTH.LABEL')}:</span>
                            <span className={strength.label === t('AUTH.STRENGTH.VERY_STRONG') ? 'text-green-500' : 'text-orange-500'}>{strength.label}</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${strength.color}`} style={{ width: `${strength.score}%` }} />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {[
                              { label: t('AUTH.REQUIREMENTS.MIN_CHAR'), check: newPassword.length >= 8 },
                              { label: t('AUTH.REQUIREMENTS.UPPER'), check: /[A-Z]/.test(newPassword) },
                              { label: t('AUTH.REQUIREMENTS.NUMBER'), check: /[0-9]/.test(newPassword) },
                              { label: t('AUTH.REQUIREMENTS.SPECIAL'), check: /[^A-Za-z0-9]/.test(newPassword) }
                            ].map((req, i) => (
                              <div key={i} className={`flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ${req.check ? 'text-green-500' : 'text-gray-300'}`}>
                                {req.check ? <Check size={12} /> : <X size={12} />}
                                {req.label}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Confirmación de Contraseña */}
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('AUTH.CONFIRM_PASSWORD') || 'Confirmar Nueva Contraseña'}</label>
                        <input 
                          type={showPasswords ? "text" : "password"} 
                          value={confirmPassword} 
                          onChange={(e) => setConfirmPassword(e.target.value)} 
                          className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary outline-none transition-all font-bold" 
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={isLoading || !isPasswordSecure(newPassword) || newPassword !== confirmPassword} 
                      className="btn-primary w-full md:w-auto px-10 py-4 uppercase tracking-widest text-xs font-black shadow-xl shadow-primary/20 disabled:opacity-50 disabled:grayscale transition-all active:scale-95"
                    >
                      {isLoading && <Loader2 size={18} className="animate-spin mr-2 inline" />}
                      {t('USER.UPDATE_PASSWORD') || 'Actualizar Contraseña'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* PESTAÑA: CIERRE DE SESIÓN */}
            {activeTab === 'logout' && (
              <div className="space-y-6 animate-fade-in text-center py-12">
                <div className="w-24 h-24 bg-red-50 rounded-3xl flex items-center justify-center text-red-500 mx-auto mb-6 shadow-sm rotate-3">
                  <LogOut size={48} />
                </div>
                <h3 className="text-3xl font-black text-gray-900 italic tracking-tight leading-none">{t('USER.LOGOUT_CONFIRM') || '¿Estás seguro que deseas salir?'}</h3>
                <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] max-w-sm mx-auto">{t('USER.LOGOUT_DESC') || 'Deberás volver a ingresar tus credenciales para acceder a tu perfil y cursos.'}</p>
                <div className="flex gap-4 justify-center pt-8">
                  <button 
                    onClick={() => setActiveTab('profile')} 
                    className="px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-400 border-2 border-gray-100 hover:bg-gray-50 transition-all"
                  >
                    {t('COMMON.CANCEL') || 'Cancelar'}
                  </button>
                  <button 
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: t('USER.LOGOUT') || 'Cerrar Sesión',
                        message: t('USER.LOGOUT_DESC') || '¿Estás seguro que deseas salir?',
                        type: 'danger',
                        confirmLabel: 'Cerrar Sesión',
                        onConfirm: logout
                      });
                    }} 
                    className="px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-red-500 text-white shadow-xl shadow-red-500/20 hover:bg-red-600 hover:scale-105 active:scale-95 transition-all"
                  >
                    {t('USER.LOGOUT')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* COMPONENTES DE FEEDBACK Y DIÁLOGOS GLOBALES */}
      <Notification 
        message={message.text} 
        type={message.type} 
        onClose={() => setMessage({ ...message, text: '' })} 
      />

      <Modal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        type={confirmModal.type}
        confirmLabel={confirmModal.confirmLabel}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      >
        <p>{confirmModal.message}</p>
      </Modal>
    </div>
  );
};
