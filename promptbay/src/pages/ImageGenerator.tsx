import { useEffect, useState } from 'react';
import ImageForm from '../components/forms/ImageForm';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import GeneratorSidebar from '../components/ui/GeneratorSidebar';
import ContinuityBibleManager from '../components/forms/ContinuityBibleManager';
import BibleImportCard from '../components/ui/BibleImportCard';
import { useToast } from '../components/ui/Toast';
import { buildImagePrompt } from '../utils/promptAssembler';
import { enhancePrompt } from '../services/api';
import { Copy, Check, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ImageFormData, HistoryItem, BibleCharacter } from '../types';
import { usePromptHistory } from '../hooks/useLocalStorage';
import { useAutoSave } from '../hooks/useAutoSave';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export default function ImageGenerator() {
  const { data: formData, setData: setFormData, lastSaved, clearDraft } = useAutoSave<Partial<ImageFormData>>('image-form', {});
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { addToast } = useToast();
  const { user } = useAuth();
  const { playSound } = useNotifications();
  const { history: _history, addItem, removeItem } = usePromptHistory();

  const [showBibleManager, setShowBibleManager] = useState(false);
  const [importedSubject, setImportedSubject] = useState<BibleCharacter | null>(null);
  const [formKey, setFormKey] = useState(0);

  const handleGenerate = async () => {
    if (!formData.mainSubject && !formData.action) {
      addToast('warning', 'Please describe the main subject or action before generating.');
      playSound('error');
      return;
    }
    setLoading(true);
    setPrompt('');
    try {
      const assembled = buildImagePrompt(formData);
      if (!assembled.trim()) throw new Error('No prompt could be assembled from the provided data.');
      clearDraft();
      playSound('generate');
      let result: string;
      try { result = await enhancePrompt(assembled); }
      catch { result = assembled; addToast('info', 'AI enhancement unavailable. Showing assembled prompt instead.'); }
      setPrompt(result);
      const privacyKey = user ? `user-${user.id}-settings-privacy` : 'anonymous-settings-privacy';
      const privacySettings = JSON.parse(localStorage.getItem(privacyKey) || '{}');
      if (privacySettings.storeHistory !== false) {
        const newItem: HistoryItem = { id: crypto.randomUUID(), type: 'image', prompt: result, timestamp: Date.now(), formData: formData };
        addItem(newItem);
      }
      addToast('success', 'Image prompt enhanced!');
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to generate. Please try again.');
      playSound('error');
    } finally { setLoading(false); }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true); playSound('copy'); addToast('success', 'Prompt copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch { playSound('error'); addToast('error', 'Failed to copy. Please try again or copy manually.'); }
  };

  const handleSelectCharacter = (character: BibleCharacter) => {
    setImportedSubject(character);
    setFormData(prev => ({ ...prev, mainSubject: character.description || '' }));
    setShowBibleManager(false);
    addToast('success', `"${character.name}" set as main subject.`);
  };

  const handleSelectPrompt = (item: HistoryItem) => {
    const text = item.prompt;
    const extracted: Partial<ImageFormData> = {};

    const extractField = (label: string): string => {
      const regex = new RegExp(`${label}:\\s*(.+?)(?:\\.\\s*|$)`, 'i');
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    extracted.mainSubject = extractField('Subject');
    extracted.action = extractField('Action');
    extracted.expression = extractField('Expression');
    extracted.gaze = extractField('Gaze');
    extracted.secondarySubjects = extractField('Secondary');

    extracted.ethnicity = extractField('Ethnicity');
    extracted.ageSigns = extractField('Age Signs');
    extracted.bodyType = extractField('Body');
    extracted.hairDescription = extractField('Hair');
    extracted.eyesDescription = extractField('Eyes');
    extracted.clothingDescription = extractField('Clothing');
    extracted.propsDescription = extractField('Props');

    extracted.locationType = extractField('Environment');
    extracted.weatherAtmosphere = extractField('Atmosphere');
    extracted.groundSurface = extractField('Surface');

    // Lighting
    const lightingMatch = text.match(/Lighting\s*\[(.+?)\]/);
    if (lightingMatch) {
      const lightingStr = lightingMatch[1];
      const keyMatch = lightingStr.match(/Key:\s*(.+?)(?:\s*\||$)/);
      const rimMatch = lightingStr.match(/Rim:\s*(.+?)(?:\s*\||$)/);
      const fillMatch = lightingStr.match(/Fill:\s*(.+?)(?:\s*\||$)/);
      if (keyMatch) extracted.keyLight = keyMatch[1].trim();
      if (rimMatch) extracted.rimLight = rimMatch[1].trim();
      if (fillMatch) extracted.fillLight = fillMatch[1].trim();
    }

    extracted.colorPalette = extractField('Palette');
    extracted.colorHarmony = extractField('Color Harmony');

    extracted.depthForeground = extractField('Foreground');
    extracted.depthMiddleground = extractField('Middleground');
    extracted.depthBackground = extractField('Background');

    extracted.shotType = extractField('Shot');
    extracted.cameraAngle = extractField('Angle');
    extracted.lens = extractField('Lens');
    extracted.depthOfField = extractField('DOF');
    extracted.framing = extractField('Framing');
    extracted.aspectRatio = extractField('Aspect Ratio');

    extracted.artMedium = extractField('Medium');
    extracted.artMovement = extractField('Style');
    extracted.artistReferences = extractField('Artists');
    extracted.textureEmphasis = extractField('Texture');
    extracted.eraOfTechnique = extractField('Era');

    extracted.moodWords = extractField('Mood');
    extracted.emotionalValence = extractField('Emotion');
    extracted.contrastDirective = extractField('Contrast');
    extracted.colorTemperature = extractField('Temperature');

    // Negative prompt
    const negativeMatch = text.match(/--no\s*(.+)/);
    if (negativeMatch) extracted.negativePrompt = negativeMatch[1].trim();

    setFormData(extracted);
    setFormKey(prev => prev + 1);
    addToast('success', 'Form populated from selected prompt!');
  };

  useKeyboardShortcuts({ onGenerate: handleGenerate });

  useEffect(() => {
    const hasData = Object.values(formData).some(v => v && (typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : true));
    if (hasData) {
      const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
      window.addEventListener('beforeunload', handler);
      return () => window.removeEventListener('beforeunload', handler);
    }
  }, [formData]);

  const mainContent = (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h2 className="text-2xl sm:text-3xl font-bold mb-2">Image Generator</h2>
      <p className="text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8">
        Build hyper-detailed prompts for Midjourney, DALL·E, Stable Diffusion
        {lastSaved && <span className="ml-2 text-xs text-green-500">• Draft saved {lastSaved.toLocaleTimeString()}</span>}
      </p>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Subject from Bible</h3>
          <button onClick={() => setShowBibleManager(true)} className="flex items-center gap-1.5 text-xs text-primary hover:underline"><Library size={13} /> Import Character</button>
        </div>
        {importedSubject ? (
          <BibleImportCard character={importedSubject} label="Main Subject" onChange={() => setShowBibleManager(true)}
            onRemove={() => { setImportedSubject(null); setFormData(prev => ({ ...prev, mainSubject: '' })); addToast('info', 'Subject removed.'); }} />
        ) : (
          <p className="text-xs text-muted-foreground italic py-2">No subject imported yet. Import a character from your Bible to use as the main subject.</p>
        )}
      </div>

      {loading && (<div className="space-y-6"><SkeletonLoader type="form" /><SkeletonLoader type="form" /></div>)}
      {!loading && <ImageForm key={formKey} onChange={setFormData} initialData={formData} />}
      {!loading && (
        <div className="mt-8 flex justify-end">
          <button onClick={handleGenerate} className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition flex items-center gap-2">Generate Image Prompt</button>
        </div>
      )}
      {loading && <SkeletonLoader type="prompt-preview" className="mt-6" />}
      <AnimatePresence>
        {prompt && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-6 bg-surface rounded-xl border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Your Image Prompt</h3>
              <button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 transition">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied!' : 'Copy Prompt'}</button>
            </div>
            <pre className="whitespace-pre-wrap text-sm bg-background p-4 rounded-lg border border-border max-h-96 overflow-y-auto">{prompt}</pre>
          </motion.div>
        )}
      </AnimatePresence>
      <ContinuityBibleManager isOpen={showBibleManager} onClose={() => setShowBibleManager(false)} onSelectCharacter={handleSelectCharacter} mode="select-only" preselectedTab="characters" />
    </div>
  );

  // Add this useEffect to close sidebar on mobile by default
  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, []);

  return (
    <div className="flex " style={{ height: 'calc(100vh - 64px)' }}>
      <GeneratorSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} history={_history} generatorType="image" onSelectPrompt={handleSelectPrompt} onDeletePrompt={(id) => removeItem(id)} />
      <div
        className="flex-1 min-w-0 overflow-y-auto"
      >
        {mainContent}
      </div>
    </div>
  );
}