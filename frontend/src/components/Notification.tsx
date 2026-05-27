import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export const Notification: React.FC<NotificationProps> = ({ 
  message, 
  type, 
  onClose, 
  duration = 5000 
}) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const styles = {
    success: { bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-600', icon: <CheckCircle size={18} /> },
    error: { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', icon: <AlertCircle size={18} /> },
    info: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600', icon: <Info size={18} /> },
  };

  if (!message) return null;

  return (
    <div className={`fixed bottom-8 right-8 z-[300] flex items-center gap-4 p-5 pr-12 rounded-[25px] border shadow-2xl animate-slide-up-right ${styles[type].bg} ${styles[type].border} ${styles[type].text}`}>
      <div className="flex-shrink-0">
        {styles[type].icon}
      </div>
      <p className="font-black uppercase tracking-widest text-[10px] whitespace-nowrap">
        {message}
      </p>
      <button onClick={onClose} className="absolute right-4 p-1 hover:opacity-50 transition-opacity">
        <X size={14} />
      </button>
    </div>
  );
};
