/**
 * @fileoverview Página de Foro de Debate - Versión Multilingüe Profesional
 * 
 * Gestiona la visualización de temas y comentarios con soporte completo para i18n.
 * Aplica el patrón de "Single Component Multi-view" y recursividad para respuestas.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, MessageSquare, Star, ChevronLeft,
  CornerDownRight, Send, Calendar, Plus, X,
  User as UserIcon, Loader2, Edit, Trash2, Save
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

// --- INTERFACES ---

interface Topic {
  _id: string;
  title: string;
  titleEn?: string;
  content: string;
  contentEn?: string;
  category: string;
  author: { _id?: string; username: string; name?: string; avatar?: string };
  createdAt: string;
  tags: string[];
  commentCount?: number;
  averageRating?: number;
  totalRatings?: number;
}

interface Comment {
  _id: string;
  content: string;
  user: { username: string; name?: string; avatar?: string };
  rating?: number;
  createdAt: string;
  replies: Comment[];
}

// --- COMPONENTES AUXILIARES ---

/**
 * Muestra la valoración cuantitativa y gráfica.
 */
const RatingDisplay: React.FC<{ rating: number; count?: number; size?: number; showNumber?: boolean }> = ({ 
  rating, count, size = 14, showNumber = true 
}) => {
  const { t } = useTranslation();
  const hasRating = rating > 0;
  
  return (
    <div className="flex items-center gap-1.5 md:gap-3 bg-gray-50/50 px-1.5 md:px-3 py-1 md:py-1.5 rounded-lg md:rounded-xl border border-gray-100 shadow-sm w-fit">
      {showNumber && (
        <span className={`text-[9px] md:text-xs font-black italic ${hasRating ? 'text-gray-900' : 'text-gray-300'}`}>
          {hasRating ? rating.toFixed(1) : '0.0'}
        </span>
      )}
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star key={s} size={size} className={`${s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-[7px] md:text-[9px] font-bold text-gray-400 uppercase tracking-widest border-l border-gray-200 pl-1.5">
          {count} <span className="hidden xs:inline">{count === 1 ? t('FORUM.VOTE') : t('FORUM.VOTES')}</span>
        </span>
      )}
    </div>
  );
};

/**
 * Componente recursivo para comentarios.
 */
const CommentItem: React.FC<{ comment: Comment; onReply: (id: string, name: string) => void }> = ({ comment, onReply }) => {
  const { t } = useTranslation();
  return (
    <div className="space-y-2 md:space-y-4 animate-fade-in min-w-0">
      <div className="bg-white p-3 md:p-6 rounded-[20px] md:rounded-[30px] border border-gray-100 shadow-sm hover:shadow-md transition-all min-w-0">
        <div className="flex justify-between items-start mb-2 md:mb-4">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-2xl bg-gray-900 flex items-center justify-center text-white shadow-lg overflow-hidden">
               <UserIcon size={14} className={`h-[14px] w-[14px] md:h-[20px] md:w-[20px]`} />
            </div>
            <div>
              <p className="font-black text-[11px] md:text-sm text-gray-900 break-words">{comment.user?.name || comment.user?.username || 'Usuario'}</p>
              <p className="text-[7px] md:text-[9px] text-gray-400 font-bold uppercase tracking-widest italic">{new Date(comment.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          {comment.rating && (
            <div className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-1.5 md:px-3 py-0.5 md:py-1 rounded-full border border-yellow-100">
              <span className="text-[8px] md:text-[10px] font-black italic">{comment.rating}.0</span>
              <Star size={8} className={`h-[8px] w-[8px] md:h-[10px] md:w-[10px]`} fill="currentColor" />
            </div>
          )}
        </div>
        <p className="text-gray-600 text-[13px] md:text-base leading-relaxed font-medium whitespace-pre-wrap [overflow-wrap:anywhere]">{comment.content}</p>
        <button 
          onClick={() => onReply(comment._id, comment.user?.username || 'Usuario')} 
          className="mt-2 md:mt-4 text-[8px] md:text-[9px] font-black text-primary uppercase tracking-widest hover:underline flex items-center gap-1 group"
        >
          <CornerDownRight size={10} className="h-[10px] w-[10px] md:h-[14px] md:w-[14px] group-hover:translate-x-0.5 transition-transform" />
          {t('FORUM.REPLY')}
        </button>
      </div>
      {comment.replies?.length > 0 && (
        <div className="pl-2 md:pl-12 border-l-2 md:border-l-4 border-gray-50 space-y-2 md:space-y-4 ml-1 md:ml-4">
          {comment.replies.map(r => <CommentItem key={r._id} comment={r} onReply={onReply} />)}
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---

export const Forum: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isEn = i18n.language === 'en';

  // ESTADOS
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [newTopic, setNewTopic] = useState({ title: '', content: '', category: 'Programación', tags: '' });
  const [commentInput, setCommentInput] = useState('');
  const [commentRating, setCommentRating] = useState(0);
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Maneja la detección de edición desde URL
   */
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const editId = params.get('editTopic');
    if (editId && token) {
      const fetchTopicToEdit = async () => {
        try {
          const data = await api.get(`/topics/${editId}`);
          setNewTopic({
            title: data.title,
            content: data.content,
            category: data.category,
            tags: data.tags ? data.tags.join(', ') : ''
          });
          setEditingTopicId(editId);
          setShowNewTopicForm(true);
        } catch (error) {
          console.error('Error fetching topic for edit:', error);
        }
      };
      fetchTopicToEdit();
    }
  }, [location.search, token]);

  /**
   * Obtiene los temas filtrados.
   */
  const fetchTopics = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      setLoading(true);
      const response = await api.get(`/topics?category=${category}&search=${searchTerm}`);
      if (response && response.topics) {
        setTopics(response.topics);
      }
    } catch (error) {
      console.error('[Forum] Sync error:', error);
    } finally {
      setLoading(false);
    }
  }, [category, searchTerm, token]);

  useEffect(() => {
    if (token && !selectedTopic) fetchTopics();
  }, [fetchTopics, selectedTopic, token]);

  /**
   * Obtiene comentarios de un tema.
   */
  const fetchComments = async (topicId: string) => {
    try {
      const data = await api.get(`/topics/${topicId}/comments`);
      setComments(data || []);
    } catch (error) {
      console.error('[Forum] Comments load error:', error);
    }
  };

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    fetchComments(topic._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Publica un comentario.
   */
  const handlePostComment = async () => {
    if (!commentInput.trim() || !selectedTopic) return;
    if (!token) return navigate('/login');
    setIsSubmitting(true);
    try {
      await api.post(`/topics/${selectedTopic._id}/comments`, {
        content: commentInput,
        rating: commentRating > 0 ? commentRating : undefined,
        parentComment: replyTo?.id || null
      }, { token });
      setCommentInput('');
      setCommentRating(0);
      setReplyTo(null);
      
      // Actualizamos comentarios Y los metadatos del tema (valoración)
      fetchComments(selectedTopic._id);
      const updatedTopic = await api.get(`/topics/${selectedTopic._id}`);
      if (updatedTopic) {
        setSelectedTopic(updatedTopic);
      }
    } catch (error) {
      console.error('[Forum] Post error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Cierra el formulario y resetea estados
   */
  const onCloseNewTopicForm = () => {
    setShowNewTopicForm(false);
    setEditingTopicId(null);
    setNewTopic({ title: '', content: '', category: 'Programación', tags: '' });
    // Limpiamos la URL si había un editTopic
    if (location.search.includes('editTopic')) {
      navigate('/forum', { replace: true });
    }
  };

  /**
   * Crea o Edita un tema.
   */
  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return navigate('/login');
    setIsSubmitting(true);
    try {
      const topicData = {
        ...newTopic,
        tags: newTopic.tags.split(',').map(t => t.trim()).filter(t => t !== '')
      };

      if (editingTopicId) {
        await api.put(`/topics/${editingTopicId}`, topicData, token);
      } else {
        await api.post('/topics', topicData, { token });
      }

      onCloseNewTopicForm();
      fetchTopics();
    } catch (error) {
      console.error('Error saving topic:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const canModerateTopic = Boolean(user && (user.role === 'admin' || selectedTopic?.author?._id === user._id || selectedTopic?.author?.username === user.username));
  const handleDeleteTopic = async () => {
    if (!selectedTopic || !token || !window.confirm('¿Eliminar este debate y sus comentarios?')) return;
    try {
      await api.delete(`/topics/${selectedTopic._id}`, token);
      setSelectedTopic(null);
      setComments([]);
      fetchTopics();
    } catch (error) {
      console.error('[Forum] Delete error:', error);
    }
  };

  const categories = ['All', 'Programación', 'IA', 'Diseño', 'DevOps', 'Negocios'];

  if (!token) {
    return <section className="flex flex-1 items-center justify-center px-4 py-16"><div className="card w-full max-w-xl p-8 sm:p-12 text-center space-y-5"><MessageSquare className="mx-auto text-primary" size={48}/><h1 className="text-3xl sm:text-4xl font-black">{t('FORUM.TITLE')}</h1><p className="text-gray-600">Inicia sesión para ver esta sección.</p><button className="btn-primary w-full sm:w-auto" onClick={() => navigate('/login', { state: { from: location.pathname + location.search } })}>Inicia sesión</button></div></section>;
  }

  // --- VISTA DETALLE ---
  if (selectedTopic) {
    return (
      <div className="forum-page max-w-5xl mx-auto w-full min-w-0 px-3 sm:px-4 py-4 md:py-12 space-y-4 md:space-y-12 animate-fade-in">
        <button 
          onClick={() => { setSelectedTopic(null); setReplyTo(null); }} 
          className="flex items-center gap-1.5 text-primary font-black uppercase tracking-widest text-[8px] md:text-[10px] hover:underline group px-2"
        >
          <ChevronLeft size={16} className="h-[16px] w-[16px] md:h-[20px] md:w-[20px] group-hover:-translate-x-1 transition-transform" />
          {t('FORUM.BACK_TO_LIST')}
        </button>

        <div className="forum-topic-detail card p-4 md:p-12 bg-white shadow-xl md:shadow-2xl space-y-4 md:space-y-10 relative overflow-hidden rounded-[20px] md:rounded-[50px]">
          <div className="absolute top-0 right-0 w-24 h-24 md:w-80 md:h-80 bg-primary/5 rounded-full -mr-12 -mt-12 md:-mr-40 md:-mt-40" />
          
          <div className="flex flex-col gap-3 relative z-10">
             <div className="flex flex-wrap items-center gap-2">
               <span className="px-2 py-1 bg-primary text-white rounded-lg text-[8px] md:text-[10px] font-black uppercase tracking-wider shadow-md">
                 {selectedTopic.category}
               </span>
               <div className="flex items-center gap-1 text-[8px] md:text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  <Calendar size={12} className="h-[12px] w-[12px] md:h-[14px] md:w-[14px] text-primary" />
                  {new Date(selectedTopic.createdAt).toLocaleDateString()}
               </div>
             </div>
             
             <div className="bg-gray-50/80 backdrop-blur px-2.5 md:px-5 py-1.5 md:py-3 rounded-xl md:rounded-2xl border border-gray-100 flex items-center gap-2 w-fit">
                <div className="flex flex-col items-center border-r border-gray-200 pr-2">
                   <span className="text-base md:text-2xl font-black italic leading-none">{selectedTopic.averageRating ? selectedTopic.averageRating.toFixed(1) : '0.0'}</span>
                   <span className="text-[6px] md:text-[8px] font-black text-gray-400 uppercase tracking-widest">{t('FORUM.SCORE')}</span>
                </div>
                <RatingDisplay rating={selectedTopic.averageRating || 0} count={selectedTopic.totalRatings || 0} size={22} showNumber={false} />
                </div>
                </div>

          <h1 className="text-xl sm:text-4xl md:text-6xl font-black text-gray-900 tracking-tighter leading-tight italic relative z-10 break-words">
            {isEn && selectedTopic.titleEn ? selectedTopic.titleEn : selectedTopic.title}
          </h1>

          <div className="flex items-center gap-3 md:gap-5 py-4 md:py-8 border-y border-gray-50 relative z-10">
             <div className="w-8 h-8 md:w-16 md:h-16 rounded-xl md:rounded-[24px] bg-gray-900 flex items-center justify-center text-white shadow-lg md:shadow-2xl">
                <UserIcon size={16} className={`h-[16px] w-[16px] md:h-[32px] md:w-[32px]`} />
             </div>
             <div>
                <p className="font-black text-sm md:text-xl text-gray-900 leading-none">
                  @{selectedTopic.author?.username || 'Anónimo'}
                </p>
                <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest mt-1 italic">{t('FORUM.AUTHOR_LABEL')}</p>
             </div>
          </div>

          {canModerateTopic && <div className="relative z-10 flex flex-wrap gap-2">
            <button onClick={() => { setNewTopic({ title: selectedTopic.title, content: selectedTopic.content, category: selectedTopic.category, tags: (selectedTopic.tags || []).join(', ') }); setEditingTopicId(selectedTopic._id); setSelectedTopic(null); setShowNewTopicForm(true); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700 hover:border-primary hover:text-primary"><Edit size={16}/>Editar debate</button>
            <button onClick={handleDeleteTopic} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50"><Trash2 size={16}/>Eliminar debate</button>
          </div>}

          <p className="text-[14px] sm:text-lg md:text-2xl text-gray-600 leading-relaxed font-medium whitespace-pre-wrap relative z-10 [overflow-wrap:anywhere]">
            {isEn && selectedTopic.contentEn ? selectedTopic.contentEn : selectedTopic.content}
          </p>
        </div>

        <div className="forum-comments space-y-4 md:space-y-10 min-w-0">
           <h3 className="text-lg md:text-3xl font-black italic flex items-center gap-2 md:gap-3 text-gray-900 uppercase tracking-tighter border-b-4 border-primary/10 pb-2 md:pb-4 w-fit ml-2">
             <MessageSquare size={20} className="h-[20px] w-[20px] md:h-[36px] md:w-[36px] text-primary" /> {comments.length} {t('FORUM.COMMENTS')}
           </h3>
           <div className="space-y-3 md:space-y-10 px-1">
             {comments.map(c => (
               <CommentItem key={c._id} comment={c} onReply={(id, name) => {
                  setReplyTo({ id, name });
                  const anchor = document.getElementById('comment-anchor');
                  if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
               }} />
             ))}
           </div>
           
           <div id="comment-anchor" className="pt-2 md:pt-10">
             <div className="card p-4 md:p-10 bg-white border-2 md:border-4 border-dashed border-primary/10 shadow-xl space-y-4 md:space-y-8 rounded-[20px] md:rounded-[40px]">
                <h4 className="text-lg md:text-3xl font-black italic text-gray-900">{replyTo ? `${t('FORUM.REPLY')} @${replyTo.name}` : t('FORUM.ADD_COMMENT')}</h4>
                {!replyTo && (
                  <div className="flex flex-col gap-2 bg-gray-50 p-3 md:p-6 rounded-xl md:rounded-[30px] border border-gray-100">
                    <span className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 tracking-widest">{t('FORUM.RATING')}:</span>
                    <div className="flex gap-1.5">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setCommentRating(s)} className={`p-2 md:p-4 rounded-lg transition-all ${s <= commentRating ? 'bg-primary text-white scale-105' : 'bg-white text-gray-200 border border-gray-100'}`}>
                          <Star size={16} className={`h-[16px] w-[16px] md:h-[24px] md:w-[24px]`} fill={s <= commentRating ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="relative space-y-3">
                  <textarea className="w-full p-4 md:p-8 rounded-[18px] md:rounded-[40px] border-2 border-gray-50 outline-none min-h-[120px] md:min-h-[220px] font-bold text-sm md:text-xl transition-all bg-gray-50/30 focus:bg-white focus:border-primary" placeholder={t('FORUM.POST_COMMENT')} value={commentInput} onChange={(e) => setCommentInput(e.target.value)} />
                  <button onClick={handlePostComment} disabled={isSubmitting || !commentInput.trim()} className="w-full sm:w-auto sm:absolute sm:bottom-6 sm:right-6 btn-primary px-6 md:px-12 py-3 md:py-6 flex items-center justify-center gap-2 md:gap-3 shadow-lg rounded-xl md:rounded-2xl disabled:opacity-50">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                    <span className="font-black uppercase tracking-widest text-[10px] md:text-[12px]">{t('FORUM.POST_COMMENT')}</span>
                  </button>
                </div>
                {replyTo && <button onClick={() => setReplyTo(null)} className="text-[9px] font-black uppercase text-gray-400 tracking-widest w-full text-center hover:text-red-500 mt-2">{t('COMMON.CANCEL')}</button>}
             </div>
           </div>
        </div>
      </div>
    );
  }

  // --- VISTA LISTADO ---
  return (
    <div className="forum-page max-w-7xl mx-auto w-full min-w-0 px-3 sm:px-6 py-4 md:py-12 space-y-6 md:space-y-16 animate-fade-in">
      
      {/* MODAL NUEVO TEMA - Optimized for Mobile */}
      {showNewTopicForm && (
        <div className="forum-editor-backdrop fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/70 backdrop-blur-md animate-fade-in">
           <div className="forum-editor bg-white w-full max-w-2xl rounded-t-[35px] sm:rounded-[50px] shadow-2xl p-6 md:p-12 space-y-6 md:space-y-8 animate-slide-up sm:animate-scale-up max-h-[95vh] overflow-y-auto">
              <div className="flex justify-between items-center sticky top-0 bg-white pb-4 z-10">
                 <h2 className="text-2xl md:text-4xl font-black italic text-gray-900 tracking-tighter">
                   {editingTopicId ? t('FORUM.EDIT_TOPIC') || 'Editar Debate' : t('FORUM.NEW_TOPIC_HEADER')}
                 </h2>
                 <button onClick={onCloseNewTopicForm} className="p-2 text-gray-300 hover:text-red-500 transition-colors"><X size={28} /></button>
              </div>
              <form onSubmit={handleCreateTopic} className="space-y-5 md:space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">{t('FORUM.TOPIC_TITLE')}</label>
                   <input 
                      type="text" required 
                      className="w-full p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 border-gray-50 outline-none font-black text-lg bg-gray-50/30 focus:bg-white focus:border-primary transition-all" 
                      placeholder={t('FORUM.TOPIC_TITLE_PLACEHOLDER')} 
                      value={newTopic.title} 
                      onChange={e => setNewTopic({...newTopic, title: e.target.value})} 
                   />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">{t('FORUM.CATEGORY')}</label>
                      <select 
                        className="w-full p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 border-gray-50 outline-none font-black bg-gray-50/30 focus:bg-white"
                        value={newTopic.category}
                        onChange={e => setNewTopic({...newTopic, category: e.target.value})}
                      >
                        {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">{t('FORUM.TAGS')}</label>
                      <input 
                        type="text"
                        className="w-full p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 border-gray-50 outline-none font-bold bg-gray-50/30 focus:bg-white"
                        placeholder={t('FORUM.TAGS_PLACEHOLDER')}
                        value={newTopic.tags}
                        onChange={e => setNewTopic({...newTopic, tags: e.target.value})}
                      />
                   </div>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">{t('FORUM.TOPIC_CONTENT')}</label>
                   <textarea 
                      required rows={4} 
                      className="w-full p-4 md:p-6 rounded-[25px] md:rounded-[40px] border-2 border-gray-50 outline-none font-bold text-base bg-gray-50/30 focus:bg-white focus:border-primary transition-all" 
                      placeholder={t('FORUM.TOPIC_CONTENT_PLACEHOLDER')} 
                      value={newTopic.content} 
                      onChange={e => setNewTopic({...newTopic, content: e.target.value})} 
                   />
                </div>
                <div className="pt-4 flex flex-col gap-4">
                  <button 
                    type="submit" disabled={isSubmitting}
                    className="w-full btn-primary py-5 md:py-7 rounded-2xl md:rounded-3xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (editingTopicId ? <Save size={24} /> : <Plus size={24} />)}
                    {isSubmitting ? t('FORUM.PUBLISHING') : (editingTopicId ? t('COMMON.SAVE') || 'Guardar Cambios' : t('FORUM.PUBLISH_BTN'))}
                  </button>
                  <button type="button" onClick={onCloseNewTopicForm} className="w-full py-2 text-[10px] font-black uppercase text-gray-400 tracking-widest hover:text-gray-600 transition-colors">{t('COMMON.CANCEL')}</button>
                </div>
              </form>
           </div>
        </div>
      )}

      {/* HEADER: Title & New Topic Button */}
      <div className="flex flex-col gap-6 md:flex-row md:justify-between md:items-end">
        <div className="space-y-1 md:space-y-4">
          <h1 className="forum-title text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter italic text-gray-900 leading-[0.9] break-words">
            {t('FORUM.TITLE')}
          </h1>
          <div className="flex items-center gap-3">
            <div className="h-1 w-12 bg-primary rounded-full" />
            <p className="text-gray-400 font-bold uppercase tracking-[0.2em] md:tracking-[0.4em] text-[8px] md:text-[11px]">Plasto Community Hub</p>
          </div>
        </div>
        <button 
          onClick={() => {
            if (!token) return navigate('/login');
            setEditingTopicId(null);
            setNewTopic({ title: '', content: '', category: 'Programación', tags: '' });
            setShowNewTopicForm(true);
          }} 
          className="btn-primary w-full md:w-auto px-8 md:px-12 py-4 md:py-6 font-black uppercase tracking-widest text-[10px] md:text-xs shadow-xl rounded-2xl md:rounded-3xl flex items-center justify-center gap-2 group active:scale-95"
        >
          <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" /> 
          {t('FORUM.NEW_TOPIC')}
        </button>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="flex flex-col gap-6">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-200 group-focus-within:text-primary transition-colors" size={24} />
          <input type="text" placeholder={t('FORUM.SEARCH')} className="w-full pl-14 pr-5 py-4 md:py-7 rounded-[20px] md:rounded-[40px] border-2 border-gray-50 bg-white focus:border-primary outline-none font-black text-lg md:text-2xl transition-all shadow-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-5 md:px-10 py-3 md:py-6 rounded-[18px] md:rounded-[30px] font-black uppercase tracking-widest text-[9px] md:text-[11px] transition-all whitespace-nowrap border-2 ${category === cat ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white text-gray-400 border-gray-50 hover:border-gray-100'}`}>{cat}</button>
          ))}
        </div>
      </div>

      {/* TOPIC LIST */}
      {loading ? (
        <div className="space-y-6">
          {[1,2,3].map(i => <div key={i} className="h-32 md:h-48 bg-gray-50/50 animate-pulse rounded-[30px] md:rounded-[55px]" />)}
        </div>
      ) : (
        <div className="space-y-5 md:space-y-10">
          {topics.length === 0 ? (
            <div className="text-center py-20 bg-gray-50/50 rounded-[40px] border-2 border-dashed border-gray-100">
              <MessageSquare className="mx-auto text-gray-200 mb-4" size={64} />
              <p className="text-gray-400 font-black uppercase tracking-widest text-sm">{t('FORUM.NO_TOPICS')}</p>
            </div>
          ) : topics.map(topic => (
            <div key={topic._id} onClick={() => handleSelectTopic(topic)} className="group card p-5 md:p-10 bg-white border-2 border-transparent hover:border-primary hover:shadow-2xl transition-all cursor-pointer flex flex-col md:flex-row gap-5 md:gap-10 items-center rounded-[30px] md:rounded-[55px]">
              
              <div className="flex items-center gap-5 w-full md:w-auto">
                <div className="bg-primary/5 p-4 md:p-8 rounded-[20px] md:rounded-[40px] text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  <MessageSquare size={32} className={`h-[32px] w-[32px] md:h-[48px] md:w-[48px]`} />
                </div>
                <div className="md:hidden flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[8px] font-black text-primary uppercase bg-primary/5 px-2 py-0.5 rounded-md">{topic.category}</span>
                    <RatingDisplay rating={topic.averageRating || 0} size={12} showNumber={true} />
                  </div>
                  <h3 className="text-lg font-black group-hover:text-primary leading-tight italic line-clamp-2">{isEn && topic.titleEn ? topic.titleEn : topic.title}</h3>
                </div>
              </div>

              <div className="hidden md:flex flex-col flex-grow space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-primary uppercase bg-primary/10 px-3 py-1 rounded-lg tracking-widest">{topic.category}</span>
                    <span className="text-[11px] text-gray-400 font-bold italic">por @{topic.author?.username}</span>
                  </div>
                  <RatingDisplay rating={topic.averageRating || 0} count={topic.totalRatings || 0} />
                </div>
                <h3 className="text-3xl lg:text-4xl font-black group-hover:text-primary transition-colors italic tracking-tight">{isEn && topic.titleEn ? topic.titleEn : topic.title}</h3>
              </div>

              <div className="w-full md:w-auto flex items-center justify-between md:flex-col md:min-w-[150px] md:border-l-2 md:border-gray-50 md:pl-10 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                <div className="flex flex-col md:items-center">
                  <span className="text-3xl md:text-7xl font-black text-gray-900 leading-none tracking-tighter">{topic.commentCount || 0}</span>
                  <span className="text-[9px] md:text-[11px] font-black uppercase text-gray-400 mt-1 md:mt-3 tracking-widest">{t('FORUM.REPLIES')}</span>
                </div>
                <div className="md:hidden flex flex-col items-end">
                  <span className="text-[10px] text-gray-400 font-bold italic">por @{topic.author?.username}</span>
                  <span className="text-[9px] text-gray-300 uppercase font-black">{new Date(topic.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
