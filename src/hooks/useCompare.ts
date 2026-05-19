'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'ai-matching-compare';
const MAX = 3;

export function useCompare() {
  const [list, setList] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setList(JSON.parse(stored));
    } catch {}
  }, []);

  const save = (next: string[]) => {
    setList(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  };

  const toggle = useCallback((id: string) => {
    setList((prev) => {
      if (prev.includes(id)) return save(prev.filter((x) => x !== id)), prev.filter((x) => x !== id);
      if (prev.length >= MAX) return prev;
      const next = [...prev, id];
      save(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => save([]), []);
  const isComparing = (id: string) => mounted && list.includes(id);
  const isFull = list.length >= MAX;

  return { list, toggle, clear, isComparing, isFull, mounted };
}
