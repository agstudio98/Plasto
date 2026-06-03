/**
 * @fileoverview Página de Creación/Edición de Cursos (Modo Creador)
 * 
 * Este componente permite a los instructores diseñar y publicar nuevos cursos
 * o modificar los existentes. Implementa la gestión dinámica de módulos.
 * Aplica principios SOLID:
 * - Single Responsibility (SRP): Maneja la lógica de construcción de la entidad Curso.
 * - Desacoplamiento: Utiliza el servicio centralizado 'api' para la persistencia.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Book, Layers, CheckCircle, Camera, Loader2, Video, FileText, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../services/api';

/**
 * Interfaz para los módulos en el formulario del creador.
 */
interface Module {
  title: string;
  content: string;
  type: 'text' | 'video';
  _id?: string;
}

export const Creator: React.FC = () => {
  // 1. GESTIÓN DE DEPENDENCIAS Y NAVEGACIÓN
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. DETECCIÓN DE MODO (Crear vs Editar)
  const queryParams = new URLSearchParams(location.search);
  const editId = queryParams.get('edit');

  // 3. ESTADOS DEL FORMULARIO
  const [course, setCourse] = useState({
    title: '',
    description: '',
    category: 'Programación',
    coverImage: ''
  });
  
  const [modules, setModules] = useState<Module[]>([
    { title: '', content: '', type: 'text' }
  ]);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingCourse, setIsLoadingCourse] = useState(!!editId);
  const [error, setError] = useState('');

  /**
   * Carga los datos del curso si estamos en modo edición.
   * Verifica que el usuario sea el autor original o administrador.
   */
  const fetchCourseForEdit = useCallback(async () => {
    if (!editId) return;
    try {
      const data = await api.get(`/courses/${editId}`);
      
      // Seguridad: Verificar autoría
      if (data.creator?._id !== user?._id && user?.role !== 'admin') {
        navigate('/catalog');
        return;
      }

      setCourse({
        title: data.title,
        description: data.description,
        category: data.category,
        coverImage: data.coverImage
      });
      setModules(data.modules);
      
      if (data.coverImage) {
         setPreviewUrl(data.coverImage.startsWith('http') ? data.coverImage : `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'}${data.coverImage}`);
      }
    } catch (err) {
      console.error('[Creator] Error al cargar curso para editar:', err);
      setError('No se pudieron cargar los datos del curso.');
    } finally {
      setIsLoadingCourse(false);
    }
  }, [editId, user, navigate]);

  useEffect(() => {
    fetchCourseForEdit();
  }, [fetchCourseForEdit]);

  // 4. LÓGICA DE MANIPULACIÓN DE MÓDULOS (CRUD Local)

  const addModule = () => setModules([...modules, { title: '', content: '', type: 'text' }]);
  
  const removeModule = (index: number) => {
    if (modules.length > 1) {
      setModules(modules.filter((_, i) => i !== index));
    }
  };

  const updateModule = (index: number, field: keyof Module, value: string) => {
    const newModules = [...modules];
    // @ts-ignore
    newModules[index][field] = value;
    setModules(newModules);
  };

  /**
   * Gestiona el cambio de archivo para la imagen de portada.
   * Crea una URL de previsualización temporal.
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  /**
   * Valida la integridad de los datos antes de enviar al servidor.
   */
  const validateForm = () => {
    if (!course.title.trim()) return "El título del curso es obligatorio.";
    if (!course.description.trim()) return "La descripción es obligatoria.";
    if (modules.some(m => !m.title.trim() || !m.content.trim())) {
      return "Todos los módulos deben tener título y contenido.";
    }
    return null;
  };

  /**
   * Procesa el envío del formulario.
   * Maneja tanto la subida de imagen como la creación/actualización del curso.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Valor por defecto si no hay imagen
      let finalCoverImage = course.coverImage || "https://picsum.photos/800/600";

      // 1. Subida de imagen si se seleccionó una nueva
      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);
        const uploadRes = await api.post('/users/upload', formData, { token, isFormData: true });
        finalCoverImage = uploadRes.path;
      }

      // 2. Preparación del payload (Objeto de datos)
      const payload = {
        title: course.title,
        description: course.description,
        category: course.category,
        coverImage: finalCoverImage,
        modules: modules.map(m => ({
          title: m.title,
          content: m.content,
          type: m.type
        }))
      };

      // 3. Persistencia (PUT para editar, POST para crear)
      if (editId) {
        await api.put(`/courses/${editId}`, payload, token);
        alert(t('CREATOR.UPDATE_SUCCESS'));
      } else {
        await api.post('/courses', payload, { token });
        alert(t('CREATOR.SUCCESS'));
      }
      
      // 4. Retorno al catálogo
      navigate('/catalog');
    } catch (err: any) {
      console.error('[Creator] Error al guardar curso:', err);
      setError(err.message || t('CREATOR.ERROR'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- RENDERIZADO CONDICIONAL: CARGANDO DATOS ---
  if (isLoadingCourse) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  const categories = ['Programación', 'IA', 'Diseño', 'DevOps', 'Negocios', 'Carreras', 'Seguridad', 'Bases de Datos', 'Herramientas'];

  // --- ESTRUCTURA DE LA VISTA ---
  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 py-12 space-y-12 w-full min-h-[calc(100vh-64px)]">
      
      {/* CABECERA: TÍTULO Y ACCIONES PRINCIPALES */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-400 hover:text-primary font-black text-[10px] uppercase tracking-[0.2em] mb-4 transition-colors group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Volver
          </button>
          <h1 className="text-5xl font-black tracking-tight text-gray-900 leading-none">
            {editId ? t('CREATOR.EDIT_COURSE') : t('CREATOR.TITLE')}
          </h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs pt-2">Diseña tu experiencia educativa.</p>
        </div>
        
        {/* Botón de Publicar (Accionador del formulario oculto) */}
        <button 
          form="creator-form"
          type="submit"
          disabled={isSubmitting}
          className="btn-primary px-10 py-5 flex items-center gap-2 shadow-2xl shadow-primary/30 text-lg font-black transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
        >
          {isSubmitting ? (
            <><Loader2 className="animate-spin" /> {t('CREATOR.PUBLISHING')}</>
          ) : (
            <><CheckCircle size={24} /> {editId ? 'Guardar Cambios' : t('CREATOR.PUBLISH')}</>
          )}
        </button>
      </div>

      {/* ÁREA DE MENSAJES DE ERROR */}
      {error && (
        <div className="p-4 bg-red-100 text-red-600 rounded-2xl font-black border border-red-200 animate-fade-in flex items-center gap-3">
          <Layers size={18} /> {error}
        </div>
      )}

      {/* FORMULARIO DIVIDIDO EN DOS COLUMNAS */}
      <form id="creator-form" className="grid lg:grid-cols-[1fr_2fr] gap-12" onSubmit={handleSubmit}>
        
        {/* COLUMNA IZQUIERDA: METADATOS DEL CURSO (Sticky) */}
        <div className="space-y-8">
          <div className="card p-8 space-y-8 sticky top-24">
            <h3 className="text-2xl font-black flex items-center gap-3 italic text-gray-900">
              <Book size={24} className="text-primary" /> 
              {t('CREATOR.COURSE_INFO')}
            </h3>
            
            <div className="space-y-6">
              {/* Carga de Imagen de Portada */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('CREATOR.COVER_PHOTO')}</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative group aspect-video rounded-3xl bg-gray-50 border-2 border-dashed border-gray-200 overflow-hidden cursor-pointer hover:border-primary hover:bg-orange-50/30 transition-all flex items-center justify-center"
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="Previsualización" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center space-y-2 p-6">
                      <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto text-primary group-hover:scale-110 transition-transform">
                        <Camera size={24} />
                      </div>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Click para subir</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                </div>
              </div>

              {/* Nombre del Curso */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('CREATOR.COURSE_NAME')}</label>
                <input 
                  type="text" 
                  required
                  placeholder={t('CREATOR.TITLE_PLACEHOLDER')}
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-primary outline-none font-black text-lg bg-gray-50/50"
                  value={course.title}
                  onChange={e => setCourse({...course, title: e.target.value})}
                />
              </div>

              {/* Selección de Categoría */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('CREATOR.CATEGORY')}</label>
                <select 
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-primary outline-none font-black bg-white"
                  value={course.category}
                  onChange={e => setCourse({...course, category: e.target.value})}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Descripción breve */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('CREATOR.DESCRIPTION')}</label>
                <textarea 
                  rows={4}
                  required
                  placeholder={t('CREATOR.DESC_PLACEHOLDER')}
                  className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-primary outline-none font-bold bg-gray-50/50 resize-none"
                  value={course.description}
                  onChange={e => setCourse({...course, description: e.target.value})}
                ></textarea>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: LISTADO DINÁMICO DE MÓDULOS */}
        <div className="space-y-8">
          {/* Cabecera del Listado */}
          <div className="flex justify-between items-center bg-gray-900 text-white p-6 rounded-3xl shadow-xl">
            <div className="flex items-center gap-3">
              <Layers size={24} className="text-primary" />
              <h3 className="text-2xl font-black italic uppercase tracking-tight">{t('CREATOR.MODULES')}</h3>
              <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-black">{modules.length}</span>
            </div>
            <button 
              type="button"
              onClick={addModule}
              className="bg-white text-gray-900 p-3 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-lg active:scale-95"
              title={t('CREATOR.ADD_MODULE')}
            >
              <Plus size={24} />
            </button>
          </div>

          {/* Iteración de Módulos (Campos editables) */}
          <div className="space-y-6">
            {modules.map((m, i) => (
              <div key={i} className="card group hover:border-primary/50 transition-all overflow-hidden border-2 border-gray-50">
                <div className="p-6 md:p-8 space-y-6">
                  {/* Cabecera interna del módulo */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <span className="w-10 h-10 rounded-2xl bg-gray-900 text-white flex items-center justify-center font-black italic shadow-lg">
                        {i + 1}
                      </span>
                      {/* Selector de tipo (Texto/Video) */}
                      <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button 
                          type="button"
                          onClick={() => updateModule(i, 'type', 'text')}
                          className={`p-2 rounded-lg flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-all ${m.type === 'text' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                          <FileText size={14} /> {t('CREATOR.MODULE_TYPE_TEXT')}
                        </button>
                        <button 
                          type="button"
                          onClick={() => updateModule(i, 'type', 'video')}
                          className={`p-2 rounded-lg flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-all ${m.type === 'video' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                          <Video size={14} /> {t('CREATOR.MODULE_TYPE_VIDEO')}
                        </button>
                      </div>
                    </div>
                    {/* Botón de eliminar (Visible solo si hay más de 1 módulo) */}
                    {modules.length > 1 && (
                      <button 
                        type="button"
                        onClick={() => removeModule(i)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                  
                  {/* Campos de texto del módulo */}
                  <div className="space-y-4">
                    <input 
                      type="text" 
                      required
                      placeholder={t('CREATOR.MODULE_TITLE')}
                      className="w-full text-2xl font-black bg-transparent border-b-2 border-gray-100 focus:border-primary outline-none pb-4 transition-all placeholder:text-gray-200"
                      value={m.title}
                      onChange={e => updateModule(i, 'title', e.target.value)}
                    />
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2">
                        {t('CREATOR.MODULE_CONTENT')}
                      </label>
                      <textarea 
                        rows={6}
                        required
                        placeholder={m.type === 'video' ? t('CREATOR.VIDEO_PLACEHOLDER') : t('CREATOR.CONTENT_PLACEHOLDER')}
                        className="w-full p-6 rounded-3xl bg-gray-50 border-2 border-transparent focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/5 outline-none transition-all font-bold text-lg"
                        value={m.content}
                        onChange={e => updateModule(i, 'content', e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Botón grande para añadir más módulos */}
            <button 
              type="button"
              onClick={addModule}
              className="w-full py-8 border-4 border-dashed border-gray-100 rounded-3xl text-gray-300 hover:border-primary/20 hover:text-primary hover:bg-orange-50/20 transition-all flex flex-col items-center justify-center gap-4 group"
            >
              <div className="w-16 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-gray-300 group-hover:text-primary transition-colors">
                <Plus size={32} />
              </div>
              <span className="font-black uppercase tracking-[0.2em] text-sm">{t('CREATOR.ADD_MODULE')}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
