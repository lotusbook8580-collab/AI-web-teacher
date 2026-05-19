'use client';

import { useEffect, useState } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'info' | 'error';
  duration?: number;
  onClose: () => void;
}

export function Toast({ message, type = 'success', duration = 2500, onClose }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const show = requestAnimationFrame(() => setVisible(true));
    const hide = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, duration);
    return () => {
      cancelAnimationFrame(show);
      clearTimeout(hide);
    };
  }, [duration, onClose]);

  const colorClass = {
    success: 'bg-emerald-600 text-white',
    info: 'bg-slate-800 text-white',
    error: 'bg-red-600 text-white',
  }[type];

  const icon = { success: '✓', info: 'ℹ', error: '✕' }[type];

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-xl shadow-lg text-sm font-semibold transition-all duration-300 ${colorClass} ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <span>{icon}</span>
      <span>{message}</span>
    </div>
  );
}

// Toastを簡単に使うためのカスタムhook
import { useCallback } from 'react';

interface ToastState {
  message: string;
  type: 'success' | 'info' | 'error';
  id: number;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);

  const show = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const hide = useCallback(() => setToast(null), []);

  const ToastComponent = toast ? (
    <Toast key={toast.id} message={toast.message} type={toast.type} onClose={hide} />
  ) : null;

  return { show, ToastComponent };
}
