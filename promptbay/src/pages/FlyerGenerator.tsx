import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FlyerForm from '../components/forms/FlyerForm';
import LogoForm from '../components/forms/LogoForm';
import FlyerPreview from '../components/previews/FlyerPreview';
import LogoPreview from '../components/previews/LogoPreview';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import GeneratorSidebar from '../components/ui/GeneratorSidebar';
import { useToast } from '../components/ui/Toast';
import { buildFlyerPrompt } from '../utils/promptAssembler';
import { enhancePrompt } from '../services/api';
import { Copy, Check, Eye, EyeOff, Palette, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { FlyerFormData, HistoryItem } from '../types';
import { usePromptHistory } from '../hooks/useLocalStorage';
import { useAutoSave } from '../hooks/useAutoSave';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

type DesignMode = 'flyer' | 'logo';

export default function FlyerGenerator() {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeFromUrl = searchParams.get('mode') as DesignMode | null;
  const [mode, setMode] = useState<DesignMode>(modeFromUrl === 'logo' ? 'logo' : 'flyer');
  const { data: formData, setData: setFormData, lastSaved, clearDraft } = useAutoSave<Partial<FlyerFormData>>(mode === 'flyer' ? 'flyer-form' : 'logo-form', {});
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { addToast } = useToast();
  const { user } = useAuth();
  const { playSound } = useNotifications();
  const { history: _history, addItem, removeItem } = usePromptHistory();
  const [formKey, setFormKey] = useState(0);

  const handleModeChange = (newMode: DesignMode) => { setMode(newMode); setSearchParams({ mode: newMode }); setPrompt(''); clearDraft(); };

  const handleGenerate = async () => {
    if (!formData.eventName && !formData.headline) { addToast('warning', `Please fill in at least the ${mode === 'flyer' ? 'event name' : 'brand name'} or headline before generating.`); playSound('error'); return; }
    setLoading(true); setPrompt('');
    try {
      const assembled = buildFlyerPrompt({ ...formData, designType: mode });
      if (!assembled.trim()) throw new Error('No prompt could be assembled from the provided data.');
      clearDraft(); playSound('generate');
      let result: string;
      try { result = await enhancePrompt(assembled); }
      catch { result = assembled; addToast('info', 'AI enhancement unavailable. Showing assembled prompt instead.'); }
      setPrompt(result);
      const privacyKey = user ? `user-${user.id}-settings-privacy` : 'anonymous-settings-privacy';
      const privacySettings = JSON.parse(localStorage.getItem(privacyKey) || '{}');
      if (privacySettings.storeHistory !== false) {
        const newItem: HistoryItem = { id: crypto.randomUUID(), type: mode === 'flyer' ? 'flyer' : 'logo', prompt: result, timestamp: Date.now(), formData: formData };
        addItem(newItem);
      }
      addToast('success', `${mode === 'flyer' ? 'Flyer' : 'Logo'} prompt enhanced!`);
    } catch (error) { addToast('error', error instanceof Error ? error.message : 'Failed to generate. Please try again.'); playSound('error'); }
    finally { setLoading(false); }
  };

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); playSound('copy'); addToast('success', 'Prompt copied to clipboard!'); setTimeout(() => setCopied(false), 2000); }
    catch { playSound('error'); addToast('error', 'Failed to copy. Please try again or copy manually.'); }
  };

  const handleSelectPrompt = (item: HistoryItem) => {
    const text = item.prompt;
    const extracted: Partial<FlyerFormData> = {};

    const extractField = (label: string): string => {
      const regex = new RegExp(`${label}:\\s*(.+?)(?:\\n|$)`);
      const match = text.match(regex);
      return match ? match[1].trim().replace(/"/g, '') : '';
    };

    // Detect mode
    if (text.includes('[LOGO DESIGN BRIEF]')) {
      setMode('logo');
    } else if (text.includes('[FLYER DESIGN BRIEF]')) {
      setMode('flyer');
    }

    extracted.eventName = extractField('Event');
    if (!extracted.eventName) extracted.eventName = extractField('Brand Name');
    
    extracted.vibe = extractField('Vibe');
    extracted.targetAudience = extractField('Target Audience');
    extracted.eventDate = extractField('When/Where');
    extracted.headline = extractField('Headline');
    extracted.subhead = extractField('Subhead');
    extracted.bodyCopy = extractField('Body');
    extracted.callToAction = extractField('CTA');
    extracted.slogan = extractField('Slogan');
    extracted.legalLine = extractField('Legal');

    extracted.dominantColor = extractField('Dominant Color');
    
    const accentMatch = text.match(/Accent Colors:\s*(.+)/);
    if (accentMatch) {
      extracted.accentColors = accentMatch[1].split('|').map(c => c.trim());
    }

    extracted.headingFont = extractField('Heading Font');
    extracted.headingTracking = extractField('Tracking');
    extracted.subheadingFont = extractField('Subheading Font');
    extracted.bodyFont = extractField('Body Font');
    extracted.gradientStyle = extractField('Gradient');
    extracted.paperTexture = extractField('Texture');

    if (text.includes('[LOGO DESIGN BRIEF]')) {
      extracted.logoStyle = extractField('Logo Style');
      extracted.industryType = extractField('Industry');
      extracted.brandPersonality = extractField('Brand Personality');
    }

    setFormData(extracted);
    setFormKey(prev => prev + 1);
    addToast('success', 'Form populated from selected prompt!');
  };

  useKeyboardShortcuts({ onGenerate: handleGenerate });

  useEffect(() => {
    const hasData = Object.values(formData).some(v => v && (typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : true));
    if (hasData) { const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; }; window.addEventListener('beforeunload', handler); return () => window.removeEventListener('beforeunload', handler); }
  }, [formData]);

  const mainContent = (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">{mode === 'flyer' ? 'Flyer Generator' : 'Logo Generator'}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8">{mode === 'flyer' ? 'Design event flyers and posters with precision' : 'Craft professional logo designs with exact specifications'}{lastSaved && <span className="ml-2 text-xs text-green-500">• Draft saved {lastSaved.toLocaleTimeString()}</span>}</p>
        </div>
        <div className="flex bg-surface border border-border rounded-lg p-1">
          <button onClick={() => handleModeChange('flyer')}
            className={`flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'flyer' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            title="Flyer">
            <FileText size={15} />
            <span className="hidden sm:inline">Flyer</span>
          </button>
          <button onClick={() => handleModeChange('logo')}
            className={`flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-md text-sm font-medium transition-all ${mode === 'logo' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            title="Logo">
            <Palette size={15} />
            <span className="hidden sm:inline">Logo</span>
          </button>
          <button onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 px-2 sm:px-4 py-2 bg-surface border border-border rounded-lg text-sm hover:border-primary/50 transition">
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
            <span className="hidden sm:inline">{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
          </button>
        </div>
      </div>
      <div className={`grid ${showPreview ? 'md:grid-cols-2' : 'grid-cols-1'} gap-8 flyer-layout-700`}>
        <div>
          {loading && (<div className="space-y-6"><SkeletonLoader type="form" /><SkeletonLoader type="form" /></div>)}
          {!loading && mode === 'flyer' && <FlyerForm key={formKey} onChange={setFormData} initialData={formData} />}
          {!loading && mode === 'logo' && <LogoForm key={formKey} onChange={setFormData} initialData={formData} />}
          {!loading && (<div className="mt-8 flex justify-end"><button onClick={handleGenerate} className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition flex items-center gap-2">Generate {mode === 'flyer' ? 'Flyer' : 'Logo'} Prompt</button></div>)}
          {loading && <SkeletonLoader type="prompt-preview" className="mt-6" />}
          <AnimatePresence>
            {prompt && !loading && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-6 bg-surface rounded-xl border border-border">
                <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-lg">Your {mode === 'flyer' ? 'Flyer' : 'Logo'} Prompt</h3><button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 transition">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied!' : 'Copy Prompt'}</button></div>
                <pre className="whitespace-pre-wrap text-sm bg-background p-4 rounded-lg border border-border max-h-96 overflow-y-auto">{prompt}</pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {showPreview && (<div className="hidden lg:block">{mode === 'flyer' ? <FlyerPreview eventName={formData.eventName} eventDate={formData.eventDate} eventTime={formData.eventTime} eventLocation={formData.eventLocation} headline={formData.headline} subhead={formData.subhead} bodyCopy={formData.bodyCopy} callToAction={formData.callToAction} slogan={formData.slogan} vibe={formData.vibe} dominantColor={formData.dominantColor} accentColors={formData.accentColors} /> : <LogoPreview brandName={formData.eventName || formData.headline} tagline={formData.slogan} vibe={formData.vibe} dominantColor={formData.dominantColor} accentColors={formData.accentColors} />}</div>)}
      </div>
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
      <GeneratorSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} history={_history} generatorType={mode === 'flyer' ? 'flyer' : 'logo'} onSelectPrompt={handleSelectPrompt} onDeletePrompt={(id) => removeItem(id)} />
      <div
        className="flex-1 min-w-0 overflow-y-auto"
      >
        {mainContent}
      </div>
    </div>
  );
}