import { useState, useEffect } from 'react';
import { useContinuityBible } from '../hooks/UseContinuityBible';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import Tooltip from '../components/ui/Tooltip';
import { HelpCircle, Plus, Trash2, Upload, Users, MapPin, Package, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BibleCharacter, BibleLocation, BibleProp } from '../types';
import { useToast } from '../components/ui/Toast';

type BibleTab = 'characters' | 'locations' | 'props';

export default function ContinuityBible() {
  const [activeTab, setActiveTab] = useState<BibleTab>('characters');
  const [pageLoading, setPageLoading] = useState(true);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const { addToast } = useToast();

  const {
    characters, updateCharacter, addCharacter, removeCharacter,
    locations, updateLocation, addLocation, removeLocation,
    props, updateProp, addProp, removeProp,
  } = useContinuityBible();

  const handleDeleteCharacter = (id: string, name: string) => {
    if (deleteConfirmId === id) {
      removeCharacter(id);
      setDeleteConfirmId(null);
      addToast('info', `"${name || 'Character'}" deleted.`);
    } else {
      setDeleteConfirmId(id);
      addToast('warning', `Click again to confirm delete "${name || 'character'}".`);
      setTimeout(() => setDeleteConfirmId(null), 3000);
    }
  };

  const handleDeleteLocation = (id: string, name: string) => {
    if (deleteConfirmId === id) {
      removeLocation(id);
      setDeleteConfirmId(null);
      addToast('info', `"${name || 'Location'}" deleted.`);
    } else {
      setDeleteConfirmId(id);
      addToast('warning', `Click again to confirm delete "${name || 'location'}".`);
      setTimeout(() => setDeleteConfirmId(null), 3000);
    }
  };

  const handleDeleteProp = (id: string, name: string) => {
    if (deleteConfirmId === id) {
      removeProp(id);
      setDeleteConfirmId(null);
      addToast('info', `"${name || 'Prop'}" deleted.`);
    } else {
      setDeleteConfirmId(id);
      addToast('warning', `Click again to confirm delete "${name || 'prop'}".`);
      setTimeout(() => setDeleteConfirmId(null), 3000);
    }
  };

  // Simulate initial data load from localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      setPageLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const labelClass = "block text-sm font-medium mb-2";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px]";

  const toggleExpand = (id: string) => {
    setExpandedItem(expandedItem === id ? null : id);
  };

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast('success', 'Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickAddCharacter = () => {
    const newChar: BibleCharacter = {
      id: crypto.randomUUID(),
      name: 'New Character',
      description: '',
      outfitBlocks: '',
      seed: undefined,
      referenceImage: undefined,
    };
    addCharacter(newChar);
    setExpandedItem(newChar.id);
    // Scroll to the new item after render
    setTimeout(() => {
      document.getElementById(`character-${newChar.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleQuickAddLocation = () => {
    const newLoc: BibleLocation = {
      id: crypto.randomUUID(),
      name: 'New Location',
      dimensions: '',
      wallColor: '',
      floorType: '',
      lightingConditions: '',
      fixedProps: '',
      atmosphereDescription: '',
      cameraBlockingZones: '',
    };
    addLocation(newLoc);
    setExpandedItem(newLoc.id);
    setTimeout(() => {
      document.getElementById(`location-${newLoc.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleQuickAddProp = () => {
    const newProp: BibleProp = {
      id: crypto.randomUUID(),
      name: 'New Prop',
      description: '',
      ownerCharacterId: '',
      significance: '',
      appearanceInScenes: '',
    };
    addProp(newProp);
    setExpandedItem(newProp.id);
    setTimeout(() => {
      document.getElementById(`prop-${newProp.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const tabs: { key: BibleTab; label: string; icon: React.ReactNode; count: number }[] = [
    { key: 'characters', label: 'Characters', icon: <Users size={16} />, count: characters.length },
    { key: 'locations', label: 'Locations', icon: <MapPin size={16} />, count: locations.length },
    { key: 'props', label: 'Props', icon: <Package size={16} />, count: props.length },
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h2 className="text-2xl sm:text-3xl font-bold mb-2">Continuity Bible</h2>
      <p className="text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8">
        Define characters, locations, and props once. They'll be available in all generators for perfect consistency.
      </p>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 border-b border-border">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            title={tab.label}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-[1px] ${
              activeTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="text-xs bg-surface px-1.5 sm:px-2 py-0.5 rounded-full">{tab.count}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {pageLoading ? (
        <div className="space-y-3">
          <SkeletonLoader type="list" count={4} />
        </div>
      ) : (
        <>
          {/* ==================== CHARACTERS ==================== */}
          {activeTab === 'characters' && (
            <motion.div
              key="characters"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <AnimatePresence>
                {characters.map(char => (
                  <motion.div
                    key={char.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    id={`character-${char.id}`}
                    className="border border-border rounded-xl overflow-hidden bg-surface/30"
                  >
                    {/* Collapsed Row */}
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 transition"
                      onClick={() => toggleExpand(char.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {char.referenceImage ? (
                            <img
                              src={char.referenceImage}
                              alt={char.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <Users size={18} className="text-primary" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {char.name || 'Unnamed Character'}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {char.description
                              ? char.description.substring(0, 80) + (char.description.length > 80 ? '...' : '')
                              : 'No description yet'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const promptText = `[CHARACTER: ${char.name.toUpperCase()}]\n${char.description}\n${char.outfitBlocks ? 'Outfit: ' + char.outfitBlocks : ''}`;
                            handleCopyToClipboard(promptText, char.id);
                          }}
                          className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                          title="Copy character prompt"
                        >
                          {copiedId === char.id ? (
                            <span className="text-green-500 text-xs font-medium">Copied!</span>
                          ) : (
                            <span className="text-xs">Copy</span>
                          )}
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteCharacter(char.id, char.name);
                          }}
                          className={`p-1.5 rounded transition ${
                            deleteConfirmId === char.id
                              ? 'bg-red-500 text-white'
                              : 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500'
                          }`}
                          title={deleteConfirmId === char.id ? 'Click again to confirm' : 'Delete character'}
                        >
                          <Trash2 size={14} />
                        </button>
                        <svg
                          className={`w-4 h-4 text-muted-foreground transition-transform ${expandedItem === char.id ? 'rotate-90' : ''}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {expandedItem === char.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-border px-4 py-4 space-y-3 bg-surface/20"
                        >
                          <div>
                            <label className={labelClass}>
                              Name{' '}
                              <Tooltip text="The character's full name.">
                                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                              </Tooltip>
                            </label>
                            <input
                              className={inputClass}
                              value={char.name}
                              onChange={e => updateCharacter(char.id, { name: e.target.value })}
                              placeholder="Character name..."
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Full Physical Description{' '}
                              <Tooltip text="Include every detail: ethnicity, age signs, body type, facial structure, hair, eyes, distinguishing marks, posture, gait. Example: '5'7&quot;, lean, olive skin, dark almond eyes, chickenpox scar on right cheekbone, slight slouch, walks with left foot turned slightly out'.">
                                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                              </Tooltip>
                            </label>
                            <textarea
                              className={textareaClass}
                              rows={4}
                              placeholder="Describe every physical detail..."
                              value={char.description}
                              onChange={e => updateCharacter(char.id, { description: e.target.value })}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>
                              Outfit Blocks{' '}
                              <Tooltip text="Define different outfits for different scenes. Example: 'Block A (Default): Charcoal wool coat, black turtleneck, dark jeans, scuffed Chelsea boots. Block B (Formal): Navy suit, white shirt, no tie, same boots'.">
                                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                              </Tooltip>
                            </label>
                            <textarea
                              className={textareaClass}
                              rows={3}
                              placeholder="Outfit Block A: ...&#10;Outfit Block B: ..."
                              value={char.outfitBlocks}
                              onChange={e => updateCharacter(char.id, { outfitBlocks: e.target.value })}
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex-1">
                              <label className={labelClass}>
                                Seed Number (for Stable Diffusion){' '}
                                <Tooltip text="A fixed seed ensures the same face across generations. Example: 2876543210">
                                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                                </Tooltip>
                              </label>
                              <input
                                type="number"
                                className={inputClass}
                                placeholder="e.g., 2876543210"
                                value={char.seed || ''}
                                onChange={e => updateCharacter(char.id, { seed: parseInt(e.target.value) || undefined })}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>
                                Reference Image{' '}
                                <Tooltip text="Upload a reference image for this character.">
                                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                                </Tooltip>
                              </label>
                              <label className="cursor-pointer flex items-center gap-2 px-3 py-2 border border-border rounded-lg text-xs hover:border-primary transition">
                                <Upload size={14} />
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={e => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onload = (ev) => {
                                        updateCharacter(char.id, { referenceImage: ev.target?.result as string });
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>

              {characters.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium mb-1">No characters yet</p>
                  <p className="text-sm">Add your first character to the Bible.</p>
                </div>
              )}

              <button
                onClick={handleQuickAddCharacter}
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 p-3 sm:p-4 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-xs sm:text-sm font-medium"
              >
                <Plus size={18} /> Add Character
              </button>
            </motion.div>
          )}

          {/* ==================== LOCATIONS ==================== */}
          {activeTab === 'locations' && (
            <motion.div
              key="locations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <AnimatePresence>
                {locations.map(loc => (
                  <motion.div
                    key={loc.id}
                    initial={{ opacity: 0, height: 0 }}
                    id={`location-${loc.id}`}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border border-border rounded-xl overflow-hidden bg-surface/30"
                  >
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 transition"
                      onClick={() => toggleExpand(loc.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                          <MapPin size={18} className="text-green-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {loc.name || 'Unnamed Location'}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {loc.dimensions || 'No dimensions set'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const promptText = `[LOCATION: ${loc.name.toUpperCase()}]\nDimensions: ${loc.dimensions}\nWalls: ${loc.wallColor}\nFloor: ${loc.floorType}\nLighting: ${loc.lightingConditions}\nProps: ${loc.fixedProps}\nAtmosphere: ${loc.atmosphereDescription}`;
                            handleCopyToClipboard(promptText, loc.id);
                          }}
                          className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                          title="Copy location prompt"
                        >
                          {copiedId === loc.id ? (
                            <span className="text-green-500 text-xs font-medium">Copied!</span>
                          ) : (
                            <span className="text-xs">Copy</span>
                          )}
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteLocation(loc.id, loc.name);
                          }}
                          className={`p-1.5 rounded transition ${
                            deleteConfirmId === loc.id
                              ? 'bg-red-500 text-white'
                              : 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500'
                          }`}
                          title={deleteConfirmId === loc.id ? 'Click again to confirm' : 'Delete location'}
                        >
                          <Trash2 size={14} />
                        </button>
                        <svg
                          className={`w-4 h-4 text-muted-foreground transition-transform ${expandedItem === loc.id ? 'rotate-90' : ''}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedItem === loc.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-border px-4 py-4 space-y-3 bg-surface/20"
                        >
                          <div>
                            <label className={labelClass}>Name</label>
                            <input
                              className={inputClass}
                              value={loc.name}
                              onChange={e => updateLocation(loc.id, { name: e.target.value })}
                              placeholder="Location name..."
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className={labelClass}>Dimensions</label>
                              <input
                                className={inputClass}
                                value={loc.dimensions}
                                onChange={e => updateLocation(loc.id, { dimensions: e.target.value })}
                                placeholder="e.g., 12x15 ft"
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Wall Color & Condition</label>
                              <input
                                className={inputClass}
                                value={loc.wallColor}
                                onChange={e => updateLocation(loc.id, { wallColor: e.target.value })}
                                placeholder="e.g., Faded sage green"
                              />
                            </div>
                          </div>
                          <div>
                            <label className={labelClass}>Floor Type</label>
                            <input
                              className={inputClass}
                              value={loc.floorType}
                              onChange={e => updateLocation(loc.id, { floorType: e.target.value })}
                              placeholder="e.g., Oak parquet, worn path"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Lighting Conditions</label>
                            <textarea
                              className={textareaClass}
                              rows={2}
                              value={loc.lightingConditions}
                              onChange={e => updateLocation(loc.id, { lightingConditions: e.target.value })}
                              placeholder="Describe lighting at different times..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Fixed Props</label>
                            <textarea
                              className={textareaClass}
                              rows={2}
                              value={loc.fixedProps}
                              onChange={e => updateLocation(loc.id, { fixedProps: e.target.value })}
                              placeholder="List permanent furniture and objects..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Atmosphere</label>
                            <input
                              className={inputClass}
                              value={loc.atmosphereDescription}
                              onChange={e => updateLocation(loc.id, { atmosphereDescription: e.target.value })}
                              placeholder="e.g., Smells of old paper, dust motes"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Camera Blocking Zones</label>
                            <input
                              className={inputClass}
                              value={loc.cameraBlockingZones}
                              onChange={e => updateLocation(loc.id, { cameraBlockingZones: e.target.value })}
                              placeholder="e.g., Never show fourth wall"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>

              {locations.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium mb-1">No locations yet</p>
                  <p className="text-sm">Add your first location to the Bible.</p>
                </div>
              )}

              <button
                onClick={handleQuickAddLocation}
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 p-3 sm:p-4 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-xs sm:text-sm font-medium"
              >
                <Plus size={18} /> Add Location
              </button>
            </motion.div>
          )}

          {/* ==================== PROPS ==================== */}
          {activeTab === 'props' && (
            <motion.div
              key="props"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <AnimatePresence>
                {props.map(prop => (
                  <motion.div
                    key={prop.id}
                    initial={{ opacity: 0, height: 0 }}
                    id={`prop-${prop.id}`}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border border-border rounded-xl overflow-hidden bg-surface/30"
                  >
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface/50 transition"
                      onClick={() => toggleExpand(prop.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                          <Package size={18} className="text-amber-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {prop.name || 'Unnamed Prop'}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {prop.significance || 'No significance set'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            const promptText = `[PROP: ${prop.name.toUpperCase()}]\n${prop.description}\nSignificance: ${prop.significance}`;
                            handleCopyToClipboard(promptText, prop.id);
                          }}
                          className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                          title="Copy prop prompt"
                        >
                          {copiedId === prop.id ? (
                            <span className="text-green-500 text-xs font-medium">Copied!</span>
                          ) : (
                            <span className="text-xs">Copy</span>
                          )}
                        </button>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteProp(prop.id, prop.name);
                          }}
                          className={`p-1.5 rounded transition ${
                            deleteConfirmId === prop.id
                              ? 'bg-red-500 text-white'
                              : 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500'
                          }`}
                          title={deleteConfirmId === prop.id ? 'Click again to confirm' : 'Delete prop'}
                        >
                          <Trash2 size={14} />
                        </button>
                        <svg
                          className={`w-4 h-4 text-muted-foreground transition-transform ${expandedItem === prop.id ? 'rotate-90' : ''}`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedItem === prop.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-border px-4 py-4 space-y-3 bg-surface/20"
                        >
                          <div>
                            <label className={labelClass}>Name</label>
                            <input
                              className={inputClass}
                              value={prop.name}
                              onChange={e => updateProp(prop.id, { name: e.target.value })}
                              placeholder="Prop name..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Description</label>
                            <textarea
                              className={textareaClass}
                              rows={2}
                              value={prop.description}
                              onChange={e => updateProp(prop.id, { description: e.target.value })}
                              placeholder="Describe the prop in detail..."
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Belongs To (Character)</label>
                            <select
                              className={inputClass}
                              value={prop.ownerCharacterId}
                              onChange={e => updateProp(prop.id, { ownerCharacterId: e.target.value })}
                            >
                              <option value="">Select character...</option>
                              {characters.map(c => (
                                <option key={c.id} value={c.id}>{c.name || 'Unnamed'}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>Significance</label>
                            <input
                              className={inputClass}
                              value={prop.significance}
                              onChange={e => updateProp(prop.id, { significance: e.target.value })}
                              placeholder="e.g., Last gift from sister"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Appears In (Scenes)</label>
                            <input
                              className={inputClass}
                              value={prop.appearanceInScenes}
                              onChange={e => updateProp(prop.id, { appearanceInScenes: e.target.value })}
                              placeholder="e.g., Apartment scenes, climax"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>

              {props.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium mb-1">No props yet</p>
                  <p className="text-sm">Add your first prop to the Bible.</p>
                </div>
              )}

              <button
                onClick={handleQuickAddProp}
                className="w-full flex items-center justify-center gap-1.5 sm:gap-2 p-3 sm:p-4 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-xs sm:text-sm font-medium"
              >
                <Plus size={18} /> Add Prop
              </button>
            </motion.div>
          )}
        </>
      )}

      {/* Export/Import */}
      {!pageLoading && (
        <div className="mt-8 p-4 border border-border rounded-xl bg-surface/30">
          <h3 className="text-sm sm:text-base font-semibold mb-3">Bible Data Management</h3>
          <div className="flex gap-3 sm:gap-3">
            <button
              onClick={() => {
                const data = { characters, locations, props };
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'promptbay-bible.json';
                a.click();
                URL.revokeObjectURL(url);
                addToast('success', 'Bible exported successfully!');
              }}
              className="px-3 sm:px-4 py-2 bg-primary text-white rounded-lg text-xs sm:text-sm hover:bg-primary/90 transition flex items-center gap-1.5 sm:gap-2"
            >
              <Download size={14} /> Export Bible (JSON)
            </button>
            <label className="px-3 sm:px-4 py-2 bg-surface border border-border rounded-lg text-xs sm:text-sm cursor-pointer hover:border-primary transition flex items-center gap-1.5 sm:gap-2">
              <Upload size={14} className="sm:w-3.5 sm:h-3.5" /> Import Bible (JSON)
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPageLoading(true);
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      try {
                        const data = JSON.parse(ev.target?.result as string);
                        if (data.characters) {
                          data.characters.forEach((c: BibleCharacter) => addCharacter(c));
                        }
                        if (data.locations) {
                          data.locations.forEach((l: BibleLocation) => addLocation(l));
                        }
                        if (data.props) {
                          data.props.forEach((p: BibleProp) => addProp(p));
                        }
                        addToast('success', 'Bible data imported successfully!');
                      } catch {
                        addToast('error', 'Invalid JSON file.');
                      }
                      setTimeout(() => setPageLoading(false), 300);
                    };
                    reader.readAsText(file);
                    // Reset input so same file can be imported again
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}