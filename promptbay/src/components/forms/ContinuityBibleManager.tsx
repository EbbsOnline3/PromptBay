import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Plus, Trash2, Upload, BookOpen, Users, MapPin, Package,
  ChevronRight, Check, Copy
} from 'lucide-react';
import { useContinuityBible } from '../../hooks/UseContinuityBible';
import type { BibleCharacter, BibleLocation, BibleProp } from '../../types';

interface ContinuityBibleManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCharacter?: (character: BibleCharacter) => void;
  onSelectLocation?: (location: BibleLocation) => void;
  onSelectProp?: (prop: BibleProp) => void;
  mode?: 'full' | 'select-only';
  preselectedTab?: 'characters' | 'locations' | 'props';
}

type BibleTab = 'characters' | 'locations' | 'props';

export default function ContinuityBibleManager({
  isOpen,
  onClose,
  onSelectCharacter,
  onSelectLocation,
  onSelectProp,
  mode = 'full',
  preselectedTab = 'characters',
}: ContinuityBibleManagerProps) {
  const [activeTab, setActiveTab] = useState<BibleTab>(preselectedTab);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    characters, addCharacter, updateCharacter, removeCharacter,
    locations, addLocation, updateLocation, removeLocation,
    props, addProp, updateProp, removeProp,
  } = useContinuityBible();

  const inputClass = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[60px]";

  const tabs: { key: BibleTab; label: string; icon: React.ReactNode; count: number }[] = [
    { key: 'characters', label: 'Characters', icon: <Users size={16} />, count: characters.length },
    { key: 'locations', label: 'Locations', icon: <MapPin size={16} />, count: locations.length },
    { key: 'props', label: 'Props', icon: <Package size={16} />, count: props.length },
  ];

  const toggleExpand = (id: string) => {
    setExpandedItem(expandedItem === id ? null : id);
  };

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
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
  };

  const handleSelect = (item: any, type: BibleTab) => {
    if (type === 'characters' && onSelectCharacter) {
      onSelectCharacter(item as BibleCharacter);
      onClose();
    } else if (type === 'locations' && onSelectLocation) {
      onSelectLocation(item as BibleLocation);
      onClose();
    } else if (type === 'props' && onSelectProp) {
      onSelectProp(item as BibleProp);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-background border border-border rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border bg-surface/50">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-primary" />
              <div>
                <h2 className="text-lg font-bold">Continuity Bible</h2>
                <p className="text-xs text-muted-foreground">
                  {mode === 'select-only' ? 'Select an item to use in your prompt' : 'Manage your reusable assets'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-border transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border px-5 bg-surface/30">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-[1px] ${
                  activeTab === tab.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                {tab.icon}
                {tab.label}
                <span className="ml-1 text-xs bg-surface px-2 py-0.5 rounded-full">{tab.count}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {/* ==================== CHARACTERS ==================== */}
            {activeTab === 'characters' && (
              <>
                <AnimatePresence>
                  {characters.map(char => (
                    <motion.div
                      key={char.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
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
                          {mode === 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                handleSelect(char, 'characters');
                              }}
                              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary/90 transition"
                            >
                              Select
                            </button>
                          )}
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              const promptText = `[CHARACTER: ${char.name.toUpperCase()}]\n${char.description}\n${char.outfitBlocks ? 'Outfit: ' + char.outfitBlocks : ''}`;
                              handleCopyToClipboard(promptText, char.id);
                            }}
                            className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                            title="Copy character prompt"
                          >
                            {copiedId === char.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                          {mode !== 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                removeCharacter(char.id);
                              }}
                              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <ChevronRight
                            size={16}
                            className={`text-muted-foreground transition-transform ${
                              expandedItem === char.id ? 'rotate-90' : ''
                            }`}
                          />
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
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Name</label>
                              <input
                                className={inputClass}
                                value={char.name}
                                onChange={e => updateCharacter(char.id, { name: e.target.value })}
                                placeholder="Character name..."
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">
                                Full Physical Description
                              </label>
                              <textarea
                                className={textareaClass}
                                rows={3}
                                value={char.description}
                                onChange={e => updateCharacter(char.id, { description: e.target.value })}
                                placeholder="Describe appearance, mannerisms, voice..."
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">
                                Outfit Blocks
                              </label>
                              <textarea
                                className={textareaClass}
                                rows={2}
                                value={char.outfitBlocks}
                                onChange={e => updateCharacter(char.id, { outfitBlocks: e.target.value })}
                                placeholder="Block A: ...&#10;Block B: ..."
                              />
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <label className="block text-xs font-medium mb-1 text-muted-foreground">
                                  Seed Number
                                </label>
                                <input
                                  type="number"
                                  className={inputClass}
                                  value={char.seed || ''}
                                  onChange={e => updateCharacter(char.id, { seed: parseInt(e.target.value) || undefined })}
                                  placeholder="e.g., 2876543210"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium mb-1 text-muted-foreground">
                                  Reference Image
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

                {mode !== 'select-only' && (
                  <button
                    onClick={handleQuickAddCharacter}
                    className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-sm"
                  >
                    <Plus size={16} /> Quick Add Character
                  </button>
                )}
              </>
            )}

            {/* ==================== LOCATIONS ==================== */}
            {activeTab === 'locations' && (
              <>
                <AnimatePresence>
                  {locations.map(loc => (
                    <motion.div
                      key={loc.id}
                      initial={{ opacity: 0, height: 0 }}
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
                          {mode === 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                handleSelect(loc, 'locations');
                              }}
                              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary/90 transition"
                            >
                              Select
                            </button>
                          )}
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              const promptText = `[LOCATION: ${loc.name.toUpperCase()}]\nDimensions: ${loc.dimensions}\nWalls: ${loc.wallColor}\nFloor: ${loc.floorType}\nLighting: ${loc.lightingConditions}\nProps: ${loc.fixedProps}\nAtmosphere: ${loc.atmosphereDescription}`;
                              handleCopyToClipboard(promptText, loc.id);
                            }}
                            className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                            title="Copy location prompt"
                          >
                            {copiedId === loc.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                          {mode !== 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                removeLocation(loc.id);
                              }}
                              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <ChevronRight
                            size={16}
                            className={`text-muted-foreground transition-transform ${
                              expandedItem === loc.id ? 'rotate-90' : ''
                            }`}
                          />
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
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Name</label>
                              <input
                                className={inputClass}
                                value={loc.name}
                                onChange={e => updateLocation(loc.id, { name: e.target.value })}
                                placeholder="Location name..."
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-medium mb-1 text-muted-foreground">Dimensions</label>
                                <input
                                  className={inputClass}
                                  value={loc.dimensions}
                                  onChange={e => updateLocation(loc.id, { dimensions: e.target.value })}
                                  placeholder="e.g., 12x15 ft"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium mb-1 text-muted-foreground">Wall Color</label>
                                <input
                                  className={inputClass}
                                  value={loc.wallColor}
                                  onChange={e => updateLocation(loc.id, { wallColor: e.target.value })}
                                  placeholder="e.g., Faded sage green"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Floor</label>
                              <input
                                className={inputClass}
                                value={loc.floorType}
                                onChange={e => updateLocation(loc.id, { floorType: e.target.value })}
                                placeholder="e.g., Oak parquet, worn path"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Lighting</label>
                              <textarea
                                className={textareaClass}
                                rows={2}
                                value={loc.lightingConditions}
                                onChange={e => updateLocation(loc.id, { lightingConditions: e.target.value })}
                                placeholder="Describe lighting conditions..."
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Fixed Props</label>
                              <textarea
                                className={textareaClass}
                                rows={2}
                                value={loc.fixedProps}
                                onChange={e => updateLocation(loc.id, { fixedProps: e.target.value })}
                                placeholder="List permanent furniture and objects..."
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Atmosphere</label>
                              <input
                                className={inputClass}
                                value={loc.atmosphereDescription}
                                onChange={e => updateLocation(loc.id, { atmosphereDescription: e.target.value })}
                                placeholder="e.g., Smells of old paper, dust motes"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Camera Zones</label>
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

                {mode !== 'select-only' && (
                  <button
                    onClick={handleQuickAddLocation}
                    className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-sm"
                  >
                    <Plus size={16} /> Quick Add Location
                  </button>
                )}
              </>
            )}

            {/* ==================== PROPS ==================== */}
            {activeTab === 'props' && (
              <>
                <AnimatePresence>
                  {props.map(prop => (
                    <motion.div
                      key={prop.id}
                      initial={{ opacity: 0, height: 0 }}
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
                          {mode === 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                handleSelect(prop, 'props');
                              }}
                              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary/90 transition"
                            >
                              Select
                            </button>
                          )}
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              const promptText = `[PROP: ${prop.name.toUpperCase()}]\n${prop.description}\nSignificance: ${prop.significance}`;
                              handleCopyToClipboard(promptText, prop.id);
                            }}
                            className="p-1.5 rounded hover:bg-border transition text-muted-foreground"
                            title="Copy prop prompt"
                          >
                            {copiedId === prop.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                          {mode !== 'select-only' && (
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                removeProp(prop.id);
                              }}
                              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                          <ChevronRight
                            size={16}
                            className={`text-muted-foreground transition-transform ${
                              expandedItem === prop.id ? 'rotate-90' : ''
                            }`}
                          />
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
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Name</label>
                              <input
                                className={inputClass}
                                value={prop.name}
                                onChange={e => updateProp(prop.id, { name: e.target.value })}
                                placeholder="Prop name..."
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Description</label>
                              <textarea
                                className={textareaClass}
                                rows={2}
                                value={prop.description}
                                onChange={e => updateProp(prop.id, { description: e.target.value })}
                                placeholder="Describe the prop in detail..."
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Owner</label>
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
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Significance</label>
                              <input
                                className={inputClass}
                                value={prop.significance}
                                onChange={e => updateProp(prop.id, { significance: e.target.value })}
                                placeholder="e.g., Last gift from sister"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium mb-1 text-muted-foreground">Appears In</label>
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

                {mode !== 'select-only' && (
                  <button
                    onClick={handleQuickAddProp}
                    className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-sm"
                  >
                    <Plus size={16} /> Quick Add Prop
                  </button>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border bg-surface/30 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {activeTab === 'characters' && `${characters.length} character${characters.length !== 1 ? 's' : ''} in Bible`}
              {activeTab === 'locations' && `${locations.length} location${locations.length !== 1 ? 's' : ''} in Bible`}
              {activeTab === 'props' && `${props.length} prop${props.length !== 1 ? 's' : ''} in Bible`}
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-surface border border-border rounded-lg text-sm hover:border-primary transition"
            >
              {mode === 'select-only' ? 'Cancel' : 'Done'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
