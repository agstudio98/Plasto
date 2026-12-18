/**
 * @fileoverview Página de Catálogo de Cursos
 * 
 * Esta página permite a los usuarios explorar, buscar y filtrar todos los cursos
 * disponibles en la plataforma. 
 * Aplica principios SOLID:
 * - Single Responsibility (SRP): El componente se encarga de la visualización y filtrado local.
 * - Desacoplamiento: Utiliza el servicio centralizado 'api' para la obtención de datos.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, BookOpen, Clock, User as UserIcon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { CourseIcon } from '../../components/Icons/CourseIcon';
import { useAuth } from '../../context/AuthContext';

/**
 * Interfaz que define la estructura de un Curso en el catálogo.
 */
interface Course {
  _id: string;
  title: string;
  description: string;
  translationKey?: string;
  category: string;
  coverImage: string;
  modules: any[];
  creator: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

export const Catalog: React.FC = () => {
  const { t } = useTranslation();
  const { token, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // -- ESTADOS DE LA PÁGINA --
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  /**
   * Obtiene la lista completa de cursos desde el servidor.
   * Se utiliza useCallback para memorizar la función y evitar re-renders innecesarios.
   */
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      // Usamos el servicio de API centralizado para desacoplar la lógica de red
      const data = await api.get('/courses');
      setCourses(data);
    } catch (error) {
      console.error('[Catalog] Error al obtener cursos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Efecto inicial para cargar los datos
  useEffect(() => {
    if (token) fetchCourses();
  }, [fetchCourses, token]);

  /**
   * Helper para obtener los datos del curso (Título/Descripción) 
   * considerando la internacionalización (i18n).
   * Si el curso tiene una clave de traducción y el idioma es inglés, se traduce.
   */
  const getCourseData = (course: Course) => {
    if (course.translationKey) {
      return {
        title: t(`COURSES_DATA.${course.translationKey}.TITLE`),
        description: t(`COURSES_DATA.${course.translationKey}.DESC`)
      };
    }
    return {
      title: course.title,
      description: course.description
    };
  };

  /**
   * Genera la lista única de categorías disponibles basándose en los cursos cargados.
   */
  const categories = ['All', ...new Set(courses.map(c => c.category))];

  /**
   * Lógica de Filtrado: Se ejecuta en cada render para mantener la lista actualizada
   * según el término de búsqueda y la categoría seleccionada.
   */
  const filteredCourses = courses.filter(course => {
    const data = getCourseData(course);
    
    // Filtro por texto (Título o Descripción)
    const matchesSearch = data.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          data.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtro por categoría seleccionada
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // --- RENDERIZADO CONDICIONAL: ESTADO DE CARGA ---
  if (authLoading || (token && loading)) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!token) return <section className="flex flex-1 items-center justify-center px-4 py-16"><div className="card w-full max-w-xl p-8 sm:p-12 text-center space-y-5"><BookOpen className="mx-auto text-primary" size={48}/><h1 className="text-3xl sm:text-4xl font-black">{t('NAV.CATALOG')}</h1><p className="text-gray-600">Inicia sesión para ver esta sección.</p><button className="btn-primary w-full sm:w-auto" onClick={() => navigate('/login', { state: { from: location.pathname + location.search } })}>Inicia sesión</button></div></section>;

  // --- VISTA PRINCIPAL ---
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-10">
      
      {/* SECCIÓN DE ENCABEZADO Y BÚSQUEDA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold">{t('NAV.CATALOG')}</h1>
          <p className="text-gray-600 mt-2">{t('HOME.SLOGAN')}</p>
        </div>
        
        {/* Barra de búsqueda interactiva */}
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder={t('CATALOG.SEARCH')}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* SELECTOR DE CATEGORÍAS (Pills) */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === category
                ? 'bg-primary text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* LISTADO DE CURSOS FILTRADOS */}
      {filteredCourses.length === 0 ? (
        /* Caso: Sin resultados */
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
          <BookOpen className="mx-auto text-gray-200 mb-4" size={48} />
          <p className="text-xl text-gray-400 font-medium">{t('CATALOG.NO_COURSES')}</p>
        </div>
      ) : (
        /* Caso: Con resultados (Grid de tarjetas) */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map(course => (
            <Link 
              to={`/course/${course._id}`} 
              key={course._id} 
              className="group card overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
            >
              {/* Imagen / Icono de Portada */}
              <div className="h-48 bg-gray-50 flex items-center justify-center relative overflow-hidden group-hover:bg-primary/5 transition-colors duration-500">
                <CourseIcon 
                  category={course.category} 
                  title={course.title} 
                  className="text-gray-300 group-hover:text-primary group-hover:scale-110 transition-all duration-500" 
                  size={64}
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-primary uppercase tracking-wider border border-gray-100 shadow-sm">
                    {course.category}
                  </span>
                </div>
              </div>

              {/* Contenido de la Tarjeta */}
              <div className="p-6 space-y-4">
                <h3 className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-2">
                  {getCourseData(course).title}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-2 font-medium">
                  {getCourseData(course).description}
                </p>
                
                {/* Meta-información del curso (Autor y Módulos) */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center text-sm text-gray-500">
                    <UserIcon size={16} className="mr-1.5 text-primary/60" />
                    {course.creator?.name || 'Admin'}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock size={16} className="mr-1.5 text-primary/60" />
                    {course.modules.length} {t('CATALOG.MODULES')}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
