import React, { useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Info, HelpCircle } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  type?: 'default' | 'danger' | 'success' | 'info';
  confirmLabel?: string;
  onConfirm?: () => void;
  isLoading?: boolean;
}

export const Modal: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  type = 'default',
  confirmLabel,
  onConfirm,
  isLoading = false
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const typeStyles = {
    default: { icon: <HelpCircle className="text-primary" />, btn: 'btn-primary' },
    danger: { icon: <AlertCircle className="text-red-500" />, btn: 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' },
    success: { icon: <CheckCircle className="text-green-500" />, btn: 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/20' },
    info: { icon: <Info className="text-blue-500" />, btn: 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/20' },
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-scale-up border border-gray-100">
        <div className="p-8 md:p-10 space-y-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gray-50 rounded-2xl">
                {typeStyles[type].icon}
              </div>
              <h2 className="text-2xl font-black italic text-gray-900 tracking-tight">{title}</h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-300 hover:text-red-500 transition-colors">
              <X size={24} />
            </button>
          </div>
          
          <div className="text-gray-500 font-medium leading-relaxed">
            {children}
          </div>

          <div className="flex gap-3 pt-4">
            <button 
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-400 border-2 border-gray-50 hover:bg-gray-50 transition-all"
            >
              Cancelar
            </button>
            {onConfirm && (
              <button 
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95 disabled:opacity-50 ${typeStyles[type].btn}`}
              >
                {isLoading ? 'Procesando...' : (confirmLabel || 'Confirmar')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
