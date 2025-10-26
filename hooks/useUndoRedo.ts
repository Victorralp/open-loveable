'use client';

import { useState, useCallback } from 'react';

interface UseUndoRedoOptions<T> {
  maxHistory?: number;
  initialValue: T;
}

export function useUndoRedo<T>({ maxHistory = 50, initialValue }: UseUndoRedoOptions<T>) {
  const [history, setHistory] = useState<T[]>([initialValue]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentValue = history[currentIndex];
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  const set = useCallback((value: T | ((prev: T) => T)) => {
    setHistory((prev) => {
      const newValue = typeof value === 'function' 
        ? (value as (prev: T) => T)(prev[currentIndex])
        : value;

      // Remove any history after current index (when making a new change after undo)
      const newHistory = prev.slice(0, currentIndex + 1);
      
      // Add new value
      newHistory.push(newValue);

      // Limit history size
      if (newHistory.length > maxHistory) {
        newHistory.shift();
        setCurrentIndex(maxHistory - 1);
      } else {
        setCurrentIndex(newHistory.length - 1);
      }

      return newHistory;
    });
  }, [currentIndex, maxHistory]);

  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [canUndo]);

  const redo = useCallback(() => {
    if (canRedo) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [canRedo]);

  const reset = useCallback((value: T = initialValue) => {
    setHistory([value]);
    setCurrentIndex(0);
  }, [initialValue]);

  const clear = useCallback(() => {
    setHistory([currentValue]);
    setCurrentIndex(0);
  }, [currentValue]);

  return {
    value: currentValue,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
    clear,
    history,
    currentIndex
  };
}
