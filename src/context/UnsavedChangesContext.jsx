import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';

const UnsavedChangesContext = createContext(null);

export function UnsavedChangesProvider({ children }) {
  const [dirtyEntries, setDirtyEntries] = useState({});

  const setDirtyEntry = useCallback((key, isDirty, label = '') => {
    setDirtyEntries((prev) => {
      if (!isDirty) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      if (prev[key]?.label === label) return prev;
      return { ...prev, [key]: { label } };
    });
  }, []);

  const clearAllDirty = useCallback(() => {
    setDirtyEntries({});
  }, []);

  const hasDirtyChanges = Object.keys(dirtyEntries).length > 0;
  const firstDirtyLabel = useMemo(() => {
    const first = Object.values(dirtyEntries)[0];
    return first?.label || '';
  }, [dirtyEntries]);

  useEffect(() => {
    if (!hasDirtyChanges) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasDirtyChanges]);

  const value = useMemo(
    () => ({
      hasDirtyChanges,
      firstDirtyLabel,
      setDirtyEntry,
      clearAllDirty,
    }),
    [hasDirtyChanges, firstDirtyLabel, setDirtyEntry, clearAllDirty]
  );

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
    </UnsavedChangesContext.Provider>
  );
}

export function useUnsavedChangesContext() {
  return useContext(UnsavedChangesContext);
}

export function useUnsavedChangesGuard(key, isDirty, label = '') {
  const ctx = useContext(UnsavedChangesContext);
  const setDirtyEntry = ctx?.setDirtyEntry;

  useEffect(() => {
    if (!setDirtyEntry) return undefined;
    setDirtyEntry(key, Boolean(isDirty), label);
    return () => setDirtyEntry(key, false, '');
  }, [setDirtyEntry, key, isDirty, label]);
}
