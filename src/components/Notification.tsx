import React, { useEffect } from 'react';
import { CheckCircle, AlertTriangle, Info, X, Zap } from 'lucide-react';

interface NotificationProps {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

export default function Notification({ id, type, title, message, duration = 5000, onClose }: NotificationProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-400" />;
      default:
        return <Info className="h-5 w-5 text-cyan-400" />;
    }
  };

  const getColors = () => {
    switch (type) {
      case 'success':
        return 'border-emerald-400/30 bg-emerald-500/10';
      case 'error':
        return 'border-red-400/30 bg-red-500/10';
      case 'warning':
        return 'border-amber-400/30 bg-amber-500/10';
      default:
        return 'border-cyan-400/30 bg-cyan-500/10';
    }
  };

  return (
    <div className={`glass-morphism border ${getColors()} rounded-2xl p-4 shadow-lg hover-glow animate-slide-in`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 mr-3 mt-0.5">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center mb-1">
            <h4 className="text-sm font-semibold text-white">{title}</h4>
            <Zap className="h-3 w-3 text-purple-400 ml-2" />
          </div>
          <p className="text-sm text-gray-300">{message}</p>
        </div>
        <button
          onClick={() => onClose(id)}
          className="flex-shrink-0 ml-3 text-gray-400 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}