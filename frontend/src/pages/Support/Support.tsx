/**
 * @fileoverview Support Page (PlastoBot)
 * 
 * Implements a strictly tag-based chat interface for technical assistance.
 * Features:
 * - Full Internationalization (i18n) support via JSON decision tree.
 * - No free-text input (UX focused on guided discovery).
 * - Automatic scrolling and state management for conversation flow.
 * - Modular design following SOLID principles.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Bot, User, Loader2, RefreshCw, MessageSquare, ChevronRight, HelpCircle } from 'lucide-react';
import { api } from '../../services/api';

/**
 * Represents an interactive option within the decision tree.
 */
interface Option {
  label: string;
  value: string;
}

/**
 * Represents a single message in the chat history.
 */
interface Message {
  role: 'user' | 'bot';
  content: string;
  options?: Option[];
}

export const Support: React.FC = () => {
  const { t, i18n } = useTranslation();
  
  // Ref for auto-scrolling to the latest message
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // -- COMPONENT STATE --
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Generates the initial bot message using the localized tree.
   * Uses 'START' as the root node of the decision tree.
   */
  const getInitialNode = useCallback((): Message => {
    const startNode = t('SUPPORT.TREE.START', { returnObjects: true }) as any;
    
    // Safety check for initialization
    if (!startNode || typeof startNode === 'string' || !Array.isArray(startNode.OPTIONS)) {
      return { 
        role: 'bot', 
        content: 'Loading support system...',
        options: []
      };
    }

    return { 
      role: 'bot', 
      content: startNode.CONTENT,
      options: startNode.OPTIONS
        .filter((optKey: string) => optKey !== 'START')
        .map((optKey: string) => ({
          label: t(`SUPPORT.TREE.${optKey}.LABEL`),
          value: optKey
        }))
    };
  }, [t]);

  /**
   * Effect: Initialize chat on mount if empty.
   */
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([getInitialNode()]);
    }
  }, [getInitialNode, messages.length]);

  /**
   * Effect: Auto-scroll to bottom whenever messages or loading state changes.
   */
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  /**
   * Effect: Reset chat to initial localized state if language changes.
   * Ensures the bot is always in the correct language.
   */
  useEffect(() => {
    if (messages.length > 0) {
      setMessages([getInitialNode()]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language]);

  /**
   * Core logic for handling tag selection.
   * 1. Displays user choice.
   * 2. Queries backend for the next logical step.
   * 3. Updates chat with bot response and new options.
   * 
   * @param {string} optionValue - The key identifier for the selected branch.
   * @param {string} optionLabel - The localized label displayed to the user.
   */
  const handleTagSelection = async (optionValue: string, optionLabel: string) => {
    if (isLoading) return;

    // 1. Show user choice
    setMessages(prev => [...prev, { role: 'user', content: optionLabel }]);
    setIsLoading(true);

    try {
      // 2. Fetch logic from backend
      const data = await api.post('/support', { 
        option: optionValue,
        lang: i18n.language 
      });

      // Backend returns { step: 'NODE_KEY' }
      const { step } = data;
      const treePath = `SUPPORT.TREE.${step}`;
      
      // 3. Get localized content from i18n tree
      const nextNode = t(treePath, { returnObjects: true }) as any;

      // Safety: If nextNode is missing or invalid, show a generic error
      if (!nextNode || typeof nextNode === 'string' || !nextNode.CONTENT) {
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: i18n.language === 'es' 
            ? 'Lo siento, no pude encontrar la información solicitada. Por favor, reinicia la conversación.' 
            : 'I am sorry, I could not find the requested information. Please restart the conversation.',
          options: [] 
        }]);
        return;
      }

      // 4. Filter and Map options
      // Requirement: Remove repetitive "Back to start" if it's already in the sidebar
      const botOptions = (Array.isArray(nextNode.OPTIONS) ? nextNode.OPTIONS : [])
        .filter((optKey: string) => optKey !== 'START') 
        .map((optKey: string) => ({
          label: t(`SUPPORT.TREE.${optKey}.LABEL`) || optKey,
          value: optKey
        }));

      // 5. Ensure content is a renderable string (not an object)
      const finalContent = typeof nextNode.CONTENT === 'string' 
        ? nextNode.CONTENT 
        : JSON.stringify(nextNode.CONTENT);

      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: finalContent, 
        options: botOptions
      }]);
    } catch (error) {
      console.error('[PlastoBot] Error:', error);
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: "I'm having trouble connecting. Please try again later." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Resets the entire conversation to the starting point.
   */
  const handleReset = () => {
    setMessages([getInitialNode()]);
  };

  // --- UI RENDER ---
  return (
    <div className="flex-grow max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8 w-full h-[calc(100vh-64px)] overflow-hidden">
      
      {/* SIDEBAR: Information and Control */}
      <div className="md:w-1/3 flex flex-col space-y-6 shrink-0">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
            <HelpCircle size={14} />
            {t('SUPPORT.CHAT_TITLE')}
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-gray-900 leading-tight">
            {t('SUPPORT.TITLE')}
          </h1>
          <p className="text-gray-500 font-medium leading-relaxed">
            {t('SUPPORT.DESC')}
          </p>
        </div>

        <div className="p-1 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-inner">
          <div className="bg-white p-6 rounded-[22px] space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-gray-900">
              <RefreshCw size={18} className="text-primary animate-spin-slow" />
              <h2 className="text-sm font-black uppercase tracking-widest">{t('SUPPORT.RESTART')}</h2>
            </div>
            <button 
              onClick={handleReset}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-primary transition-all active:scale-[0.98] shadow-lg shadow-gray-200"
            >
              {t('SUPPORT.RESTART_BTN')}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden relative">
        
        {/* Chat Header */}
        <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-white/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/30">
                <Bot size={28} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-white rounded-full"></div>
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg leading-none">{t('SUPPORT.BOT_NAME')}</h3>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{t('SUPPORT.BOT_STATUS')}</span>
            </div>
          </div>
          <MessageSquare className="text-gray-100" size={32} />
        </div>

        {/* Message History */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-8 py-10 space-y-10 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent"
        >
          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar Icon */}
                <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${
                  msg.role === 'user' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-primary border border-gray-100'
                }`}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>

                {/* Message Bubble */}
                <div className={`px-6 py-4 rounded-[26px] ${
                  msg.role === 'user' 
                    ? 'bg-gray-900 text-white rounded-tr-none' 
                    : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
                }`}>
                  <p className="text-sm md:text-base font-semibold leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
              
              {/* Interaction Tags (Only for the latest bot message) */}
              {msg.options && i === messages.length - 1 && (
                <div className="flex flex-wrap gap-2.5 mt-6 ml-14 animate-in fade-in zoom-in-95 delay-300 duration-500">
                  {msg.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleTagSelection(opt.value, opt.label)}
                      disabled={isLoading}
                      className="px-5 py-3 bg-white border border-gray-200 text-gray-700 rounded-2xl text-xs font-black hover:border-primary hover:text-primary hover:bg-primary/5 transition-all shadow-sm active:scale-95 flex items-center gap-2 group"
                    >
                      {opt.label}
                      <ChevronRight size={14} className="text-gray-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-start animate-pulse ml-14">
              <div className="flex items-center gap-3 bg-gray-50/50 px-6 py-4 rounded-[26px] rounded-tl-none border border-gray-100">
                <Loader2 size={18} className="animate-spin text-primary" />
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{t('SUPPORT.PROCESSING')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer info (since text input is removed) */}
        <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex justify-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
            Selection-based interface • Zero-typing experience • Plasto Bot v2.0
          </p>
        </div>
      </div>
    </div>
  );
};
