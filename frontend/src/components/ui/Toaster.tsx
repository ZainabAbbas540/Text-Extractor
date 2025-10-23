import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle
};

const toastColors = {
  success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200'
};

let toastId = 0;
const toastStack: Toast[] = [];
const listeners: Array<(toasts: Toast[]) => void> = [];

export const toast = {
  success: (title: string, message?: string, duration = 5000) => 
    addToast({ type: 'success', title, message, duration }),
  
  error: (title: string, message?: string, duration = 5000) => 
    addToast({ type: 'error', title, message, duration }),
  
  info: (title: string, message?: string, duration = 5000) => 
    addToast({ type: 'info', title, message, duration }),
  
  warning: (title: string, message?: string, duration = 5000) => 
    addToast({ type: 'warning', title, message, duration })
};

const addToast = (toast: Omit<Toast, 'id'>) => {
  const id = `toast-${++toastId}`;
  const newToast: Toast = { id, ...toast };
  
  toastStack.push(newToast);
  listeners.forEach(listener => listener([...toastStack]));
  
  if (toast.duration && toast.duration > 0) {
    setTimeout(() => removeToast(id), toast.duration);
  }
};

const removeToast = (id: string) => {
  const index = toastStack.findIndex(toast => toast.id === id);
  if (index > -1) {
    toastStack.splice(index, 1);
    listeners.forEach(listener => listener([...toastStack]));
  }
};

export const Toaster: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const listener = (newToasts: Toast[]) => setToasts(newToasts);
    listeners.push(listener);
    
    return () => {
      const index = listeners.indexOf(listener);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => {
        const Icon = toastIcons[toast.type];
        const colorClasses = toastColors[toast.type];
        
        return (
          <div
            key={toast.id}
            className={`max-w-sm p-4 rounded-lg border shadow-lg backdrop-blur-sm animate-slide-in-from-right-full ${colorClasses}`}
          >
            <div className="flex items-start space-x-3">
              <Icon size={20} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm">{toast.title}</h4>
                {toast.message && (
                  <p className="text-sm opacity-90 mt-1">{toast.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};