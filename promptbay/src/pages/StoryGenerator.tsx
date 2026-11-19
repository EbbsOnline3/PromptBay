import { useEffect, useState } from 'react';
import StoryForm from '../components/forms/StoryForm';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import GeneratorSidebar from '../components/ui/GeneratorSidebar';
import ContinuityBibleManager from '../components/forms/ContinuityBibleManager';
import BibleImportCard from '../components/ui/BibleImportCard';
import { useToast } from '../components/ui/Toast';
import { buildStoryPrompt } from '../utils/promptAssembler';
import { generateStory } from '../services/api';
import { Copy, Check, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { StoryFormData, HistoryItem, BibleCharacter } from '../types';
// import { useLocalStorage } from '../hooks/useLocalStorage';
import { useAutoSave } from '../hooks/useAutoSave';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { usePromptHistory } from '../hooks/useLocalStorage';


export default function StoryGenerator() {
  const { data: formData, setData: setFormData, lastSaved, clearDraft } = useAutoSave<Partial<StoryFormData>>('story-form', {});
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { addToast } = useToast();
  const { user } = useAuth();
  const { history: _history, addItem, removeItem } = usePromptHistory();
  const { playSound } = useNotifications();

  // Bible import state
  const [showBibleManager, setShowBibleManager] = useState(false);
  const [importedProtagonist, setImportedProtagonist] = useState<BibleCharacter | null>(null);
  const [importedAntagonist, setImportedAntagonist] = useState<BibleCharacter | null>(null);
  const [pendingImport, setPendingImport] = useState<BibleCharacter | null>(null);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [importedSupporting, setImportedSupporting] = useState<BibleCharacter[]>([]);
  const [formKey, setFormKey] = useState(0);

  const handleGenerate = async () => {
    if (!formData.logline && !formData.whatIf && !formData.protagonistName) {
      addToast('warning', 'Please fill in at least the logline or protagonist name before generating.');
      playSound('error');
      return;
    }

    setLoading(true);
    setPrompt('');

    try {
      const assembled = buildStoryPrompt(formData);

      if (!assembled.trim()) {
        throw new Error('No prompt could be assembled from the provided data.');
      }

      clearDraft();
      playSound('generate');

      let result: string;
      try {
        result = await generateStory(assembled);
      } catch {
        result = assembled;
        addToast('info', 'AI generation unavailable. Showing assembled prompt instead.');
      }

      setPrompt(result);

      const privacyKey = user
        ? `user-${user.id}-settings-privacy`
        : 'anonymous-settings-privacy';
      const privacySettings = JSON.parse(localStorage.getItem(privacyKey) || '{}');

      if (privacySettings.storeHistory !== false) {
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          type: 'story',
          prompt: result,
          rawPrompt: assembled,
          timestamp: Date.now(),
          formData: formData ,
        };
        addItem(newItem);
      }

      addToast('success', 'Story generated successfully!');
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to generate. Please try again.');
      playSound('error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      playSound('copy');
      addToast('success', 'Prompt copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      playSound('error');
      addToast('error', 'Failed to copy. Please try again or copy manually.');
    }
  };

  // Bible — select character from manager
  const handleSelectCharacter = (character: BibleCharacter) => {
    setPendingImport(character);
    setShowBibleManager(false);
    setShowRoleDropdown(true);
  };

  // Bible — assign role to imported character
  const assignRole = (role: 'protagonist' | 'antagonist' | 'supporting') => {
    if (!pendingImport) return;
    const character = pendingImport;

    switch (role) {
      case 'protagonist':
        setImportedProtagonist(character);
        setFormData(prev => ({
          ...prev,
          protagonistName: character.name || '',
          protagonistPhysical: character.description || '',
        }));
        break;
      case 'antagonist':
        setImportedAntagonist(character);
        setFormData(prev => ({
          ...prev,
          antagonistName: character.name || '',
          antagonistPhysical: character.description || '',
        }));
        break;
      case 'supporting':
        setImportedSupporting(prev => [...prev, character]);
        setFormKey(prev => prev + 1);
        break;
    }

    setPendingImport(null);
    setShowRoleDropdown(false);
    addToast('success', `"${character.name}" assigned as ${role}.`);
  };

  // Sidebar — populate form from past prompt
  const handleSelectPrompt = (item: HistoryItem) => {
    // If we have the raw form data, use it directly
    if (item.formData && Object.keys(item.formData).length > 0) {
      setFormData(item.formData);
      setFormKey(prev => prev + 1);
      addToast('success', 'Form populated from saved data!');
      return;
    }
    const text = item.rawPrompt || item.prompt;
    const extracted: Partial<StoryFormData> = {};

    // Helper to extract a field value from the structured prompt
    const extract = (label: string): string => {
      const regex = new RegExp(`${label}:\\s*(.+?)(?:\\n|$)`);
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    
    // Core Concept
    const loglineMatch = text.match(/\[LOGLINE\]\s*(.+)/);
    if (loglineMatch) extracted.logline = loglineMatch[1].trim();

    const whatIfMatch = text.match(/\[WHAT IF\?\]\s*(.+)/);
    if (whatIfMatch) extracted.whatIf = whatIfMatch[1].trim();

    const genreMatch = text.match(/\[GENRE\]\s*(.+)/);
    if (genreMatch) {
      extracted.genres = genreMatch[1].split('|').map(g => g.trim());
    }

    const subgenreMatch = text.match(/\[SUBGENRE BLEND\]\s*(.+)/);
    if (subgenreMatch) extracted.subgenreBlend = subgenreMatch[1].trim();

    const audienceMatch = text.match(/\[AUDIENCE\]\s*(.+)/);
    if (audienceMatch) {
      const audienceStr = audienceMatch[1].trim();
      const parts = audienceStr.split('/').map(s => s.trim());
      extracted.targetAudience = parts[0] || '';
      if (parts[1]) extracted.maturityRating = parts[1];
    }

    // Protagonist
    extracted.protagonistName = extract('Name');
    extracted.protagonistAge = extract('Age');
    extracted.protagonistPhysical = extract('Physical Description');
    extracted.protagonistAccent = extract('Accent/Region/Class');
    extracted.protagonistVoice = extract('Voice Quality');
    extracted.protagonistPetPhrases = extract('Pet Phrases');
    extracted.protagonistVocabulary = extract('Vocabulary Level');
    extracted.protagonistCoreFear = extract('Core Fear');
    extracted.protagonistCoreDesire = extract('Core Desire');
    extracted.protagonistDeepestShame = extract('Deepest Shame');
    extracted.protagonistSecret = extract('Hidden Secret');
    extracted.protagonistFlaw = extract('Major Flaw');
    extracted.protagonistStrength = extract('Unique Strength');
    extracted.protagonistOccupation = extract('Occupation');
    extracted.protagonistLivingSituation = extract('Living Situation');

    // Backstory moments
    const backstorySection = text.match(/Defining Backstory Moments:\s*([\s\S]*?)(?=\n\n|\n\[|$)/);
    if (backstorySection) {
      const moments = backstorySection[1].trim().split(/\n\s*\d+\.\s*/);
      if (moments.length > 1) extracted.protagonistDefiningMoment1 = moments[1]?.replace(/The Wound:\s*/, '').trim();
      if (moments.length > 2) extracted.protagonistDefiningMoment2 = moments[2]?.replace(/The First Love:\s*/, '').trim();
      if (moments.length > 3) extracted.protagonistDefiningMoment3 = moments[3]?.replace(/The Greatest Failure:\s*/, '').trim();
    }

    // Antagonist
    const antagTypeMatch = text.match(/Type:\s*(.+)/);
    if (antagTypeMatch) {
      const type = antagTypeMatch[1].trim().toLowerCase();
      if (['person', 'institution', 'nature', 'self'].includes(type)) {
        extracted.antagonistType = type as any;
      }
    }
    extracted.antagonistName = extract('Name');
    extracted.antagonistPhysical = extract('Physical');
    extracted.antagonistJustification = extract('Justification');
    extracted.antagonistHabit = extract('Mundane Habit');
    extracted.antagonistFlaw = extract('Fatal Flaw');
    extracted.antagonistPower = extract('Power Over Protagonist');

    // World & Setting
    extracted.timePeriod = extract('Time Period');
    extracted.season = extract('Season/Weather');
    extracted.weatherPurpose = extract("Weather's Purpose");
    extracted.locationHierarchy = extract('Location');
    extracted.sensorySound = extract('Sound');
    extracted.sensorySmell = extract('Smell');
    extracted.sensoryTexture = extract('Texture');
    extracted.societyLaws = extract('Unusual Laws');
    extracted.societyTaboo = extract('Biggest Taboo');
    extracted.worldHistory = extract('Recent Conflict');
    extracted.worldMyth = extract('Misquoted Myth');
    extracted.foodPoor = extract('Food \\(Poor\\)');
    extracted.foodRich = extract('Food \\(Rich\\)');

    // Plot
    extracted.incitingIncident = extract('Inciting Incident');
    extracted.firstPlotPoint = extract('First Plot Point \\(Door of No Return\\)');
    extracted.midpointRevelation = extract('Midpoint Revelation');
    extracted.darkNightSoul = extract('Dark Night of the Soul');
    extracted.climaxDilemma = extract('Climax Dilemma');
    extracted.resolutionImage = extract('Final Image');
    extracted.fatalElement = extract('Fatal/Tragic Element');

    // Voice & Style
    extracted.pointOfView = extract('POV');
    extracted.tense = extract('Tense');
    extracted.proseStyle = extract('Prose Style');
    extracted.forbiddenWords = extract('Forbidden Words');
    extracted.mandatoryMotif = extract('Mandatory Motif');

    // Dialogue
    extracted.dialogueRule = extract('Rule');
    extracted.unspokenSentence = extract('Unspoken Sentence');
    extracted.silenceBeat = extract('Silence Beat');

    // Theme
    extracted.centralTheme = extract('Central Theme');
    extracted.secondaryThemes = extract('Secondary Themes');
    extracted.emotionalTarget = extract('Emotional Target');

    setFormData(extracted);
    setFormKey(prev => prev + 1); // Force StoryForm to re-mount
    addToast('success', 'Form populated from selected prompt!');
  };

  useKeyboardShortcuts({ onGenerate: handleGenerate });

  useEffect(() => {
    const hasData = Object.values(formData).some(
      v => v && (typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : true)
    );

    if (hasData) {
      const handler = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = '';
      };
      window.addEventListener('beforeunload', handler);
      return () => window.removeEventListener('beforeunload', handler);
    }
  }, [formData]);

  const mainContent = (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h2 className="text-2xl sm:text-3xl font-bold mb-2">Story Generator</h2>
      <p className="text-xs sm:text-sm text-muted-foreground mb-6 sm:mb-8">
        Craft fatal narratives with surgical precision
        {lastSaved && <span className="ml-2 text-xs text-green-500">• Draft saved {lastSaved.toLocaleTimeString()}</span>}
      </p>

      {/* Bible Import Section */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Characters from Bible</h3>
          <button onClick={() => setShowBibleManager(true)} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
            <Library size={13} /> Import Character
          </button>
        </div>
        {showRoleDropdown && pendingImport && (
          <div className="p-3 rounded-xl border border-primary/30 bg-primary/5">
            <p className="text-xs text-muted-foreground mb-2">Assign <strong className="text-foreground">{pendingImport.name}</strong> as:</p>
            <div className="flex flex-wrap gap-2">
              {([
                { role: 'protagonist' as const, label: 'Protagonist', color: 'bg-violet-500/10 text-violet-500 border-violet-500/30' },
                { role: 'antagonist' as const, label: 'Antagonist', color: 'bg-red-500/10 text-red-500 border-red-500/30' },
                { role: 'supporting' as const, label: 'Supporting Character', color: 'bg-blue-500/10 text-blue-500 border-blue-500/30' },
              ]).map(opt => (
                <button key={opt.role} onClick={() => assignRole(opt.role)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:scale-105 ${opt.color}`}>{opt.label}</button>
              ))}
              <button onClick={() => { setPendingImport(null); setShowRoleDropdown(false); }} className="px-3 py-1.5 rounded-lg text-xs font-medium border border-border text-muted-foreground hover:text-foreground transition">Cancel</button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {importedProtagonist && (
            <BibleImportCard character={importedProtagonist} label="Protagonist"
              onChange={() => { setPendingImport(importedProtagonist); setImportedProtagonist(null); setShowBibleManager(true); }}
              onRemove={() => { setImportedProtagonist(null); setFormData(prev => ({ ...prev, protagonistName: '', protagonistPhysical: '' })); addToast('info', 'Protagonist removed.'); }} />
          )}
          {importedAntagonist && (
            <BibleImportCard character={importedAntagonist} label="Antagonist"
              onChange={() => { setPendingImport(importedAntagonist); setImportedAntagonist(null); setShowBibleManager(true); }}
              onRemove={() => { setImportedAntagonist(null); setFormData(prev => ({ ...prev, antagonistName: '', antagonistPhysical: '' })); addToast('info', 'Antagonist removed.'); }} />
          )}
          {importedSupporting.map((char, idx) => (
            <BibleImportCard key={idx} character={char} label={`Supporting #${idx + 1}`}
              onChange={() => { setImportedSupporting(prev => prev.filter((_, i) => i !== idx)); setPendingImport(char); setShowBibleManager(true); }}
              onRemove={() => { setImportedSupporting(prev => prev.filter((_, i) => i !== idx)); addToast('info', 'Supporting character removed.'); }} />
          ))}
          {!importedProtagonist && !importedAntagonist && importedSupporting.length === 0 && !showRoleDropdown && (
            <p className="text-xs text-muted-foreground italic py-2">No characters imported yet. Click "Import Character" to pull from your Continuity Bible.</p>
          )}
        </div>
      </div>

      {loading && (<div className="space-y-6"><SkeletonLoader type="form" /><SkeletonLoader type="form" /><SkeletonLoader type="form" /></div>)}
      {!loading && <StoryForm key={formKey} onChange={setFormData} initialData={formData} />}
      {!loading && (
        <div className="mt-8 flex justify-end">
          <button onClick={handleGenerate} className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition flex items-center gap-2">Generate Fatal Prompt</button>
        </div>
      )}
      {loading && <SkeletonLoader type="prompt-preview" className="mt-6" />}
      <AnimatePresence>
        {prompt && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-6 bg-surface rounded-xl border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Your Story</h3>
              <button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 transition">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied!' : 'Copy'}</button>
            </div>
            <div className="text-sm bg-background p-4 rounded-lg border border-border max-h-[600px] overflow-y-auto leading-relaxed whitespace-pre-wrap">{prompt}</div>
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
      <GeneratorSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} history={_history} generatorType="story" onSelectPrompt={handleSelectPrompt} onDeletePrompt={(id) => removeItem(id)} />
      <div
        className="flex-1 min-w-0 overflow-y-auto"
      >
        {mainContent}
      </div>
    </div>
  );
}