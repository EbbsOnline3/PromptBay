import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLocalStorage } from './useLocalStorage';
import type { BibleCharacter, BibleLocation, BibleProp } from '../types';

export function useContinuityBible() {
  const { user } = useAuth();

  const [localCharacters, setLocalCharacters] = useLocalStorage<BibleCharacter[]>('bible-characters', []);
  const [localLocations, setLocalLocations] = useLocalStorage<BibleLocation[]>('bible-locations', []);
  const [localProps, setLocalProps] = useLocalStorage<BibleProp[]>('bible-props', []);

  const [characters, setCharacters] = useState<BibleCharacter[]>([]);
  const [locations, setLocations] = useState<BibleLocation[]>([]);
  const [props, setProps] = useState<BibleProp[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { fetchCharacters, fetchLocations, fetchProps } = await import('../services/api.js');
      const [charData, locData, propData] = await Promise.all([
        fetchCharacters(user.id),
        fetchLocations(user.id),
        fetchProps(user.id),
      ]);
      setCharacters(charData.characters || []);
      setLocations(locData.locations || []);
      setProps(propData.props || []);
    } catch {
      // Fall back to local
      setCharacters(localCharacters);
      setLocations(localLocations);
      setProps(localProps);
    } finally {
      setLoading(false);
    }
  }, [user]); // Only depend on user — NOT localCharacters/localLocations/localProps

  // Fetch once when user changes
  useEffect(() => {
    if (user) {
      fetchAll();
    } else {
      setCharacters(localCharacters);
      setLocations(localLocations);
      setProps(localProps);
    }
  }, [user]); // Only depend on user

  // Character CRUD
  const addCharacter = useCallback(async (char: BibleCharacter) => {
    // Update UI immediately
    setCharacters(prev => [...prev, char]);
    if (user) {
      try {
        const { saveCharacter } = await import('../services/api.js');
        await saveCharacter(user.id, char);
      } catch {
        setLocalCharacters(prev => [...prev, char]);
      }
    } else {
      setLocalCharacters(prev => [...prev, char]);
    }
  }, [user, setLocalCharacters]);

  const updateCharacter = useCallback(async (id: string, updates: Partial<BibleCharacter>) => {
    if (user) {
      try {
        const { updateCharacterAPI } = await import('../services/api.js');
        await updateCharacterAPI(id, updates);
        setCharacters(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
      } catch {
        setLocalCharacters(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
      }
    } else {
      setLocalCharacters(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    }
  }, [user, setLocalCharacters]);

  const removeCharacter = useCallback(async (id: string) => {
    if (user) {
      try {
        const { deleteCharacterAPI } = await import('../services/api.js');
        await deleteCharacterAPI(id);
        setCharacters(prev => prev.filter(c => c.id !== id));
      } catch {
        setLocalCharacters(prev => prev.filter(c => c.id !== id));
      }
    } else {
      setLocalCharacters(prev => prev.filter(c => c.id !== id));
    }
  }, [user, setLocalCharacters]);

  // Location CRUD
  const addLocation = useCallback(async (loc: BibleLocation) => {
    // Update UI immediately
    setLocations(prev => [...prev, loc]);
    if (user) {
      try {
        const { saveLocation } = await import('../services/api.js');
        await saveLocation(user.id, loc);
      } catch {
        setLocalLocations(prev => [...prev, loc]);
      }
    } else {
      setLocalLocations(prev => [...prev, loc]);
    }
  }, [user, setLocalLocations]);

  const updateLocation = useCallback(async (id: string, updates: Partial<BibleLocation>) => {
    if (user) {
      try {
        const { updateLocationAPI } = await import('../services/api.js');
        await updateLocationAPI(id, updates);
        setLocations(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
      } catch {
        setLocalLocations(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
      }
    } else {
      setLocalLocations(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    }
  }, [user, setLocalLocations]);

  const removeLocation = useCallback(async (id: string) => {
    if (user) {
      try {
        const { deleteLocationAPI } = await import('../services/api.js');
        await deleteLocationAPI(id);
        setLocations(prev => prev.filter(l => l.id !== id));
      } catch {
        setLocalLocations(prev => prev.filter(l => l.id !== id));
      }
    } else {
      setLocalLocations(prev => prev.filter(l => l.id !== id));
    }
  }, [user, setLocalLocations]);

  // Prop CRUD
  const addProp = useCallback(async (prop: BibleProp) => {
    setProps(prev => [...prev, prop]);
    if (user) {
      try {
        const { saveProp } = await import('../services/api.js');
        await saveProp(user.id, prop);
      } catch {
        setLocalProps(prev => [...prev, prop]);
      }
    } else {
      setLocalProps(prev => [...prev, prop]);
    }
  }, [user, setLocalProps]);

  const updateProp = useCallback(async (id: string, updates: Partial<BibleProp>) => {
    if (user) {
      try {
        const { updatePropAPI } = await import('../services/api.js');
        await updatePropAPI(id, updates);
        setProps(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
      } catch {
        setLocalProps(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
      }
    } else {
      setLocalProps(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    }
  }, [user, setLocalProps]);

  const removeProp = useCallback(async (id: string) => {
    if (user) {
      try {
        const { deletePropAPI } = await import('../services/api.js');
        await deletePropAPI(id);
        setProps(prev => prev.filter(p => p.id !== id));
      } catch {
        setLocalProps(prev => prev.filter(p => p.id !== id));
      }
    } else {
      setLocalProps(prev => prev.filter(p => p.id !== id));
    }
  }, [user, setLocalProps]);

  return {
    characters: user && characters.length > 0 ? characters : localCharacters,
    locations: user && locations.length > 0 ? locations : localLocations,
    props: user && props.length > 0 ? props : localProps,
    loading,
    addCharacter, updateCharacter, removeCharacter,
    addLocation, updateLocation, removeLocation,
    addProp, updateProp, removeProp,
    refresh: fetchAll,
  };
}