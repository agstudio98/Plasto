/**
 * @fileoverview Página de Detalle de Curso
 * 
 * Muestra la información extendida de un curso, incluyendo su descripción
 * y el visor interactivo de sus módulos educativos.
 * Aplica principios SOLID:
 * - Single Responsibility (SRP): El componente maneja el estado del visor de módulos.
 * - Desacoplamiento: Consumo de datos centralizado a través del servicio 'api'.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, BookOpen, User as UserIcon, Calendar, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { CourseIcon } from '../../components/Icons/CourseIcon';
import { useAuth } from '../../context/AuthContext';

/**
 * Interfaz para los módulos de contenido del curso.
 */
interface Module {
  _id: string;
  title: string;
  content: string;
  contentEn?: string;
  type: 'text' | 'video';
}

/**
 * Interfaz completa de la entidad Curso.
 */
interface Course {
  _id: string;
  title: string;
  description: string;
  translationKey?: string;
  category: string;
  coverImage: string;
  modules: Module[];
  creator: {
    _id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export const CourseDetail: React.FC = () => {
  // 1. GESTIÓN DE RUTAS Y TRADUCCIONES
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, loading: authLoading } = useAuth();
  const { t, i18n } = useTranslation();

  // 2. ESTADOS LOCALES
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState<Module | null>(null);

  /**
   * Obtiene la información del curso por ID.
   * Selecciona el primer módulo como activo por defecto al cargar.
   */
  const fetchCourse = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api.get(`/courses/${id}`);
      setCourse(data);
      
      // Lógica inicial: Activar el primer módulo si existe
      if (data.modules && data.modules.length > 0) {
        setActiveModule(data.modules[0]);
      }
    } catch (error) {
      console.error('[CourseDetail] Error al cargar el curso:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (token) fetchCourse();
  }, [fetchCourse, token]);

  if (authLoading) return <div className="flex flex-1 justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" /></div>;
  if (!token) return <section className="flex flex-1 items-center justify-center px-4 py-16"><div className="card w-full max-w-xl p-8 sm:p-12 text-center space-y-5"><BookOpen className="mx-auto text-primary" size={48}/><h1 className="text-3xl sm:text-4xl font-black">{t('NAV.CATALOG')}</h1><p className="text-gray-600">Inicia sesión para ver esta sección.</p><button className="btn-primary w-full sm:w-auto" onClick={() => navigate('/login', { state: { from: location.pathname + location.search } })}>Inicia sesión</button></div></section>;

  // --- RENDERIZADO CONDICIONAL: ESTADO DE CARGA ---
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // --- RENDERIZADO CONDICIONAL: CURSO NO ENCONTRADO ---
  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">{t('CATALOG.NO_COURSES')}</h2>
        <button 
          onClick={() => navigate('/catalog')}
          className="mt-4 text-primary font-bold hover:underline flex items-center justify-center mx-auto"
        >
          <ChevronLeft size={20} /> {t('CATALOG.BACK_TO_CATALOG')}
        </button>
      </div>
    );
  }

  // 3. LOGICA DE TRADUCCIÓN DINÁMICA
  const isEn = i18n.language === 'en';
  
  // Títulos y descripciones adaptados al idioma
  const displayTitle = course.translationKey ? t(`COURSES_DATA.${course.translationKey}.TITLE`) : course.title;
  const displayDesc = course.translationKey ? t(`COURSES_DATA.${course.translationKey}.DESC`) : course.description;

  /**
   * Obtiene el título del módulo considerando las traducciones predefinidas.
   */
  const getModuleTitle = (index: number) => {
    if (course.translationKey) {
      const key = `COURSES_DATA.${course.translationKey}.M${index + 1}`;
      const translated = t(key);
      return translated !== key ? translated : (course.modules[index]?.title || (isEn ? 'Module' : 'Módulo'));
    }
    return course.modules[index]?.title || (isEn ? 'Module' : 'Módulo');
  };

  /**
   * Obtiene el contenido del módulo según el idioma.
   */
  const getModuleContent = (module: Module) => {
    if (isEn && module.contentEn) {
      return module.contentEn;
    }
    return module.content;
  };

  // --- ESTRUCTURA DE LA VISTA ---
  return (
    <div className="min-h-screen bg-gray-50/50">
      
      {/* SECCIÓN SUPERIOR: HERO DEL CURSO */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Botón de retorno */}
          <button 
            onClick={() => navigate('/catalog')}
            className="flex items-center text-gray-500 hover:text-primary transition-colors mb-6 font-medium group"
          >
            <ChevronLeft size={20} className="mr-1 group-hover:-translate-x-1 transition-transform" /> 
            {t('CATALOG.BACK_TO_CATALOG')}
          </button>
          
          <div className="grid md:grid-cols-[1fr_300px] gap-12 items-start">
            <div className="space-y-6">
              <span className="bg-orange-100 text-primary px-3 py-1 rounded-lg text-sm font-bold uppercase tracking-wider">
                {course.category}
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight tracking-tight">
                {displayTitle}
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed max-w-2xl font-medium">
                {displayDesc}
              </p>
              
              {/* Meta-datos visuales */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-500 pt-4">
                <div className="flex items-center">
                  <UserIcon size={18} className="mr-2 text-primary" />
                  <span className="font-bold text-gray-700">{t('CATALOG.CREATOR')}:</span>
                  <span className="ml-1">{course.creator?.name || 'Admin'}</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={18} className="mr-2 text-primary" />
                  <span className="font-bold text-gray-700">{t('CATALOG.LAST_UPDATE')}:</span>
                  <span className="ml-1">{new Date(course.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center">
                  <BookOpen size={18} className="mr-2 text-primary" />
                  <span className="font-bold text-gray-700">{course.modules.length} {t('CATALOG.MODULES')}</span>
                </div>
              </div>
            </div>
            
            {/* Imagen/Icono de portada lateral (Desktop) */}
            <div className="hidden md:block">
              <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white aspect-video relative bg-gray-50 flex items-center justify-center">
                <CourseIcon 
                  category={course.category} 
                  title={course.title} 
                  className="text-gray-300" 
                  size={80}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN INFERIOR: VISOR DE CONTENIDO */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-[350px_1fr] gap-8">
          
          {/* BARRA LATERAL: LISTADO DE MÓDULOS */}
          <div className="space-y-4">
            <h3 className="text-xl font-black flex items-center mb-6 text-gray-900 italic">
              <BookOpen size={24} className="mr-2 text-primary" />
              {t('CATALOG.CONTENT')}
            </h3>
            <div className="space-y-2">
              {course.modules.map((module, index) => (
                <button
                  key={module._id}
                  onClick={() => setActiveModule(module)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-4 ${
                    activeModule?._id === module._id
                      ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-[1.02]'
                      : 'bg-white border-gray-100 text-gray-700 hover:border-primary/30 hover:bg-orange-50/30'
                  }`}
                >
                  <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${
                    activeModule?._id === module._id ? 'bg-white/20' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-bold leading-tight">{getModuleTitle(index)}</h4>
                    <span className={`text-[10px] mt-1 block uppercase font-black tracking-widest ${
                      activeModule?._id === module._id ? 'text-white/80' : 'text-gray-400'
                    }`}>
                      {module.type}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* VISOR PRINCIPAL: CONTENIDO DEL MÓDULO SELECCIONADO */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
            {activeModule ? (
              <div className="p-8 md:p-12 space-y-8 animate-fade-in flex-grow">
                {/* Cabecera del Módulo */}
                <div className="space-y-2">
                  <span className="text-primary font-black uppercase tracking-[0.2em] text-[10px]">
                    {t('CATALOG.MODULES')} {course.modules.indexOf(activeModule) + 1}
                  </span>
                  <h2 className="text-3xl font-black text-gray-900 leading-tight italic">
                    {getModuleTitle(course.modules.indexOf(activeModule))}
                  </h2>
                </div>
                
                {/* Visualización de Contenido (Manejo básico de Markdown/Texto) */}
                <div className="prose prose-orange max-w-none">
                  {getModuleContent(activeModule).split('\n').map((line, i) => {
                    // Soporte simple para encabezados (#)
                    if (line.trim().startsWith('# ')) {
                      return <h1 key={i} className="text-3xl font-black text-gray-900 mt-10 mb-6 pb-2 border-b-2 border-primary/20 italic">{line.replace('# ', '')}</h1>;
                    }
                    // Párrafos estándar
                    return line.trim() && <p key={i} className="text-gray-600 text-lg leading-relaxed mb-4 font-medium">{line}</p>;
                  })}
                </div>

                {/* Pie del Módulo: Estado de Disponibilidad */}
                <div className="pt-12 border-t border-gray-100 flex justify-between items-center">
                  <div className="flex items-center text-green-600 font-black bg-green-50 px-4 py-2 rounded-full text-xs uppercase tracking-widest">
                    <CheckCircle size={18} className="mr-2" />
                    {isEn ? 'Module available' : 'Módulo disponible'}
                  </div>
                </div>
              </div>
            ) : (
              /* Fallback: Ningún módulo seleccionado */
              <div className="flex flex-col items-center justify-center h-full text-gray-300 p-12 text-center space-y-4">
                <BookOpen size={64} className="opacity-10" />
                <p className="text-xl font-black uppercase tracking-widest">{isEn ? 'Select a module to start learning' : 'Selecciona un módulo para comenzar'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
