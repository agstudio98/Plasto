/**
 * @fileoverview Página de Inicio (Home)
 * 
 * Muestra la bienvenida, características principales, cursos destacados y eventos.
 * Aplica el principio de Responsabilidad Única (SRP) y utiliza el servicio API
 * para la obtención de datos, desacoplando la lógica de red del componente.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Users, Sparkles, ArrowRight, Star, X, Calendar, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { CourseIcon } from '../../components/Icons/CourseIcon';

/**
 * Interfaz para la entidad Curso reducida para la vista de inicio.
 */
interface Course {
  _id: string;
  title: string;
  category: string;
  creator: { name: string };
  coverImage: string;
}

/**
 * Interfaz para los detalles de un evento/workshop.
 */
interface EventDetail {
  id: number;
  title: string;
  date: string;
  desc: string;
  location: string;
}

export const Home: React.FC = () => {
  const { t } = useTranslation();
  
  // -- ESTADOS LOCALES --
  const [topCourses, setTopCourses] = useState<Course[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventDetail | null>(null);

  /**
   * Obtiene los cursos más relevantes desde la API.
   * Se limita a los primeros 6 para la sección destacados.
   */
  const fetchTopCourses = useCallback(async () => {
    try {
      // Usamos el servicio centralizado 'api'
      const data = await api.get('/courses');
      setTopCourses(data.slice(0, 6));
    } catch (error) {
      console.error('[Home] Error al cargar cursos destacados:', error);
    }
  }, []);

  // Efecto para cargar datos al montar el componente
  useEffect(() => {
    fetchTopCourses();
  }, [fetchTopCourses]);

  // -- CONFIGURACIÓN DE UI (Desacoplada de la estructura JSX) --
  
  // Lista de características principales (Features)
  const features = [
    { 
      icon: <BookOpen className="text-primary" />, 
      title: t('HOME.FEATURES.FREE.TITLE'), 
      desc: t('HOME.FEATURES.FREE.DESC') 
    },
    { 
      icon: <Users className="text-primary" />, 
      title: t('HOME.FEATURES.COMMUNITY.TITLE'), 
      desc: t('HOME.FEATURES.COMMUNITY.DESC') 
    },
    { 
      // Nota: 'Sparkles' representa ahora la "Asistencia Directa" optimizada.
      icon: <Sparkles className="text-primary" />, 
      title: t('HOME.FEATURES.AI.TITLE'), 
      desc: t('HOME.FEATURES.AI.DESC') 
    }
  ];

  // Construcción dinámica de la lista de eventos basada en las traducciones i18n
  const events: EventDetail[] = [1, 2, 3, 4].map(i => ({
    id: i,
    title: t(`HOME.FEATURED_EVENTS.EVENT_${i}.TITLE`),
    date: t(`HOME.FEATURED_EVENTS.EVENT_${i}.DATE`),
    desc: t(`HOME.FEATURED_EVENTS.EVENT_${i}.DESC`),
    location: t(`HOME.FEATURED_EVENTS.EVENT_${i}.LOCATION`)
  }));

  // --- RENDERIZADO DE LA VISTA ---
  return (
    <div className="space-y-20 pb-20 relative">
      
      {/* MODAL DE DETALLES DEL EVENTO (Overlay) */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-scale-up">
            {/* Cabecera del Modal */}
            <div className="relative h-40 bg-primary flex items-center justify-center text-white">
              <button 
                onClick={() => setSelectedEvent(null)}
                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
              <div className="text-center space-y-2 px-6">
                <div className="inline-block p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                  <Calendar size={32} />
                </div>
                <h2 className="text-2xl font-black italic uppercase tracking-tight leading-tight">{selectedEvent.title}</h2>
              </div>
            </div>
            
            {/* Cuerpo del Modal */}
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl space-y-1 border border-gray-100">
                  <div className="flex items-center gap-2 text-primary">
                    <Clock size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Fecha</span>
                  </div>
                  <p className="font-bold text-gray-900">{selectedEvent.date}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl space-y-1 border border-gray-100">
                  <div className="flex items-center gap-2 text-primary">
                    <MapPin size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Lugar</span>
                  </div>
                  <p className="font-bold text-gray-900">{selectedEvent.location}</p>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Descripción del Evento</span>
                <p className="text-gray-600 leading-relaxed font-medium">
                  {selectedEvent.desc}
                </p>
              </div>

              <button 
                onClick={() => setSelectedEvent(null)}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black hover:bg-black transition-all shadow-xl shadow-gray-200"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN HERO (Bienvenida principal) */}
      <section className="relative h-[calc(100vh-64px)] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white z-10" />
          <img 
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80" 
            alt="Fondo Hero" 
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        
        <div className="relative z-20 text-center space-y-6 max-w-4xl px-4">
          <h1 className="text-7xl md:text-9xl font-bold tracking-tighter animate-fade-in font-fascinate text-black">
            {t('HOME.MAIN_TITLE')}
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 font-medium">
            {t('HOME.SLOGAN')}
          </p>
          <div className="pt-4">
            <Link to="/catalog" className="inline-flex items-center btn-primary text-lg px-8 py-4">
              {t('HOME.EXPLORE')} <ArrowRight className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECCIÓN "QUIÉNES SOMOS" */}
      <section className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-4xl font-bold">{t('HOME.WHO_WE_ARE')}</h2>
          <p className="text-lg leading-relaxed text-gray-600">
            {t('HOME.WHO_WE_ARE_DESC')}
          </p>
          <p className="text-lg leading-relaxed text-gray-600">
            {t('HOME.WHO_WE_ARE_EXTRA')}
          </p>
        </div>
        <div className="rounded-2xl overflow-hidden shadow-2xl transform rotate-2">
          <img 
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" 
            alt="Equipo Plasto" 
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* TARJETAS DE CARACTERÍSTICAS (Features) */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="card p-8 text-center space-y-4">
                <div className="inline-block p-3 bg-orange-100 rounded-full">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold">{f.title}</h3>
                <p className="text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CURSOS MEJOR VALORADOS (Dinámico desde API) */}
      <section className="max-w-7xl mx-auto px-4 space-y-10">
        <div className="flex justify-between items-end">
          <h2 className="text-4xl font-bold">{t('HOME.TOP_COURSES')}</h2>
          <Link to="/catalog" className="text-primary font-semibold hover:underline">{t('HOME.VIEW_ALL')}</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {topCourses.map(course => (
            <Link to={`/course/${course._id}`} key={course._id} className="group card overflow-hidden">
              <div className="h-48 bg-gray-50 flex items-center justify-center relative overflow-hidden group-hover:bg-primary/5 transition-colors duration-500">
                <CourseIcon 
                  category={course.category} 
                  title={course.title} 
                  className="text-gray-300 group-hover:text-primary group-hover:scale-110 transition-all duration-500" 
                  size={64}
                />
              </div>
              <div className="p-6 space-y-2">
                <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{course.title}</h3>
                <p className="text-sm text-gray-500">por {course.creator?.name || 'Admin'}</p>
                <div className="flex items-center justify-between pt-4">
                  <span className="text-primary font-bold flex items-center gap-1">
                    <Star size={16} className="fill-current" /> 5.0
                  </span>
                  <span className="text-xs text-gray-400">Popular</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BANNER DE EVENTOS COMUNITARIOS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-primary rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-primary/20">
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-4xl font-bold text-white">{t('HOME.EVENTS')}</h2>
            <p className="text-lg text-orange-100">{t('HOME.EVENTS_DESC')}</p>
          </div>
          <div className="flex -space-x-4">
            {[1,2,3,4].map(i => (
              <img key={i} className="w-12 h-12 rounded-full border-4 border-primary" src={`https://i.pravatar.cc/150?u=${i}`} alt="usuario" />
            ))}
            <div className="w-12 h-12 rounded-full border-4 border-primary bg-orange-400 flex items-center justify-center text-xs font-bold">
              +50
            </div>
          </div>
        </div>
      </section>

      {/* LISTADO DE PRÓXIMOS EVENTOS Y WORKSHOPS */}
      <section className="max-w-7xl mx-auto px-4 space-y-10 pb-20">
        <h2 className="text-4xl font-bold">{t('HOME.FEATURED_EVENTS.TITLE')}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {events.map((event) => (
            <div 
              key={event.id} 
              className="group card p-6 space-y-4 hover:border-primary hover:shadow-xl transition-all cursor-pointer relative"
              onClick={() => setSelectedEvent(event)}
            >
              <div className="flex justify-between items-start">
                <div className="bg-orange-50 text-primary p-3 rounded-xl group-hover:bg-primary group-hover:text-white transition-all">
                  <Calendar size={24} />
                </div>
                <div className="text-right">
                  <span className="block text-sm font-black text-gray-900">{event.date}</span>
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">{t('HOME.EVENTS')}</span>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors min-h-[3rem] flex items-center">
                  {event.title}
                </h3>
                <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">
                  {event.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-xs font-bold">
                <span className="text-gray-400 flex items-center gap-1">
                  <MapPin size={14} className="text-primary" /> {event.location}
                </span>
                <span className="text-primary group-hover:translate-x-1 transition-transform">
                  Detalles →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
