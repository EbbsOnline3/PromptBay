import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, Copy, Check, Play, Save, FolderOpen,
  Film, Clapperboard, ChevronUp, ChevronDown, Download,
  Upload, Edit3, X, Clock, ArrowRight, HelpCircle
} from 'lucide-react';
import VideoForm, { type SingleClipFormData } from '../components/forms/VideoForm';
import Tooltip from '../components/ui/Tooltip';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import GeneratorSidebar from '../components/ui/GeneratorSidebar';
import { useContinuityBible } from '../hooks/UseContinuityBible';
import { useLocalStorage, usePromptHistory } from '../hooks/useLocalStorage';
import {
  buildVideoClipPrompt,
  buildAllVideoClipPrompts,
} from '../utils/promptAssembler';
import type { VideoClip, VideoProject, HistoryItem } from '../types';
import { useToast } from '../components/ui/Toast';
import { useAutoSave } from '../hooks/useAutoSave';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { generateStory } from '../services/api';

type GeneratorMode = 'single' | 'multi';

export default function VideoGenerator() {
  const { playSound } = useNotifications();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { characters, locations } = useContinuityBible();

  const [mode, setMode] = useState<GeneratorMode>('single');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { data: singleClipData, setData: setSingleClipData, lastSaved, clearDraft } = useAutoSave<Partial<SingleClipFormData>>('video-single-form', {});
  const [singleClipPrompt, setSingleClipPrompt] = useState('');

  const [currentProject, setCurrentProject] = useState<VideoProject>({
    id: crypto.randomUUID(),
    name: 'Untitled Project',
    clips: [],
    createdAt: Date.now(),
  });
  const [savedProjects, setSavedProjects] = useLocalStorage<VideoProject[]>('video-projects', []);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [editingProjectName, setEditingProjectName] = useState(false);

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedClipIndex, setCopiedClipIndex] = useState<number | null>(null);

  const { history: _history, addItem, removeItem } = usePromptHistory();
  const [formKey, setFormKey] = useState(0);

  const handleSingleClipGenerate = async () => {
    if (!singleClipData.narrativeSeed && !singleClipData.subjectAction) {
      addToast('warning', 'Please fill in at least the narrative concept or subject action before generating.');
      playSound('error');
      return;
    }

    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      const parts: string[] = [];
      if (singleClipData.narrativeSeed) parts.push(`[NARRATIVE] ${singleClipData.narrativeSeed}`);
      if (singleClipData.mood) parts.push(`[MOOD] ${singleClipData.mood}`);
      if (singleClipData.pacing) parts.push(`[PACING] ${singleClipData.pacing}`);
      if (singleClipData.duration) parts.push(`[DURATION] ${singleClipData.duration} seconds`);
      if (singleClipData.startState) parts.push(`[START FRAME] ${singleClipData.startState}`);
      if (singleClipData.endState) parts.push(`[END FRAME] ${singleClipData.endState}`);
      if (singleClipData.cameraMovement) parts.push(`[CAMERA MOVEMENT] ${singleClipData.cameraMovement}`);
      if (singleClipData.movementSpeed) parts.push(`[SPEED] ${singleClipData.movementSpeed}`);
      if (singleClipData.directionAxis) parts.push(`[DIRECTION] ${singleClipData.directionAxis}`);
      if (singleClipData.cameraAngle) parts.push(`[ANGLE] ${singleClipData.cameraAngle}`);
      if (singleClipData.rackFocus) parts.push(`[FOCUS] ${singleClipData.rackFocus}`);
      if (singleClipData.subjectAction) parts.push(`[ACTION] ${singleClipData.subjectAction}`);
      if (singleClipData.microMovements) parts.push(`[MICRO-MOVEMENTS] ${singleClipData.microMovements}`);
      if (singleClipData.facialExpressionEvolution) parts.push(`[EXPRESSION EVOLUTION] ${singleClipData.facialExpressionEvolution}`);
      if (singleClipData.physicsWeight) parts.push(`[PHYSICS] ${singleClipData.physicsWeight}`);
      if (singleClipData.lightingSetup) parts.push(`[LIGHTING SETUP] ${singleClipData.lightingSetup}`);
      if (singleClipData.lightingChanges) parts.push(`[LIGHTING CHANGES] ${singleClipData.lightingChanges}`);
      if (singleClipData.colorGrade) parts.push(`[COLOR GRADE] ${singleClipData.colorGrade}`);
      if (singleClipData.dynamicRange) parts.push(`[DYNAMIC RANGE] ${singleClipData.dynamicRange}`);
      if (singleClipData.weatherMotion) parts.push(`[WEATHER] ${singleClipData.weatherMotion}`);
      if (singleClipData.atmosphereParticles) parts.push(`[PARTICLES] ${singleClipData.atmosphereParticles}`);
      if (singleClipData.backgroundAction) parts.push(`[BACKGROUND] ${singleClipData.backgroundAction}`);
      if (singleClipData.setElements) parts.push(`[SET ELEMENTS] ${singleClipData.setElements}`);
      if (singleClipData.ambience) parts.push(`[AMBIENCE] ${singleClipData.ambience}`);
      if (singleClipData.spotSounds) parts.push(`[SPOT SOUNDS] ${singleClipData.spotSounds}`);
      if (singleClipData.musicDirective) parts.push(`[MUSIC] ${singleClipData.musicDirective}`);
      if (singleClipData.syncPoints) parts.push(`[SYNC POINTS] ${singleClipData.syncPoints}`);
      if (singleClipData.visualStyle) parts.push(`[STYLE] ${singleClipData.visualStyle}`);
      if (singleClipData.frameRate) parts.push(`[FRAME RATE] ${singleClipData.frameRate}`);
      if (singleClipData.postProcessing) parts.push(`[POST-PROCESSING] ${singleClipData.postProcessing}`);
      if (singleClipData.negativePrompt) parts.push(`[NEGATIVE] ${singleClipData.negativePrompt}`);
      if (singleClipData.tweakInstructions) parts.push(`[REFERENCE TWEAKS] ${singleClipData.tweakInstructions}`);

      const rawPrompt = parts.join('\n');
      if (!rawPrompt.trim()) {
        playSound('error');
        throw new Error('No prompt could be assembled.');
      }

      clearDraft();
      playSound('generate');

      let finalPrompt: string;
      try {
        const enhancementPrompt = `You are a video prompt engineer. Take this raw video generation prompt and enhance it into a single, highly detailed, cinematic video prompt. Add more sensory detail, precise camera instructions, and atmospheric descriptions. Keep all the original specifications but make them more vivid and professional. Output ONLY the enhanced prompt, no explanations.

RAW PROMPT:
${rawPrompt}`;
        finalPrompt = await generateStory(enhancementPrompt);
      } catch {
        finalPrompt = rawPrompt;
        addToast('info', 'AI enhancement unavailable. Showing assembled prompt instead.');
      }

      setSingleClipPrompt(finalPrompt);
      setGeneratedPrompt(finalPrompt);

      const privacyKey = user ? `user-${user.id}-settings-privacy` : 'anonymous-settings-privacy';
      const privacySettings = JSON.parse(localStorage.getItem(privacyKey) || '{}');

      if (privacySettings.storeHistory !== false) {
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          type: 'video',
          prompt: finalPrompt,
          timestamp: Date.now(),
          formData: currentProject,
        };
        addItem(newItem);
      }

      addToast('success', 'Single clip prompt enhanced!');
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Generation failed.');
      playSound('error');
    } finally {
      setLoading(false);
    }
  };

  const addClip = () => {
    const newClip: VideoClip = {
      id: crypto.randomUUID(),
      duration: '8',
      sceneDescription: '',
      startFrameState: '',
      actionBlock: '',
      endFrameState: '',
      cameraMovement: '',
      transition: 'hard cut',
      characterBibleId: '',
      locationBibleId: '',
      lightingPreset: '',
    };
    setCurrentProject(prev => ({ ...prev, clips: [...prev.clips, newClip] }));
  };

  const updateClip = (id: string, field: keyof VideoClip, value: string) => {
    setCurrentProject(prev => ({
      ...prev,
      clips: prev.clips.map(clip => clip.id === id ? { ...clip, [field]: value } : clip),
    }));
  };

  const removeClip = (id: string) => {
    setCurrentProject(prev => ({ ...prev, clips: prev.clips.filter(clip => clip.id !== id) }));
  };

  const moveClip = (index: number, direction: 'up' | 'down') => {
    const newClips = [...currentProject.clips];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newClips.length) return;
    [newClips[index], newClips[targetIndex]] = [newClips[targetIndex], newClips[index]];
    setCurrentProject(prev => ({ ...prev, clips: newClips }));
  };

  const duplicateClip = (index: number) => {
    const clipToDuplicate = currentProject.clips[index];
    const duplicatedClip: VideoClip = { ...clipToDuplicate, id: crypto.randomUUID() };
    const newClips = [...currentProject.clips];
    newClips.splice(index + 1, 0, duplicatedClip);
    setCurrentProject(prev => ({ ...prev, clips: newClips }));
  };

  const handleGenerateAllClips = async () => {
    if (currentProject.clips.length === 0) {
      addToast('warning', 'Add at least one clip before generating.');
      return;
    }

    setLoading(true);

    try {
      const rawPrompts = buildAllVideoClipPrompts(currentProject.clips, characters, locations);
      if (!rawPrompts.trim()) throw new Error('No prompts could be assembled.');

      playSound('generate');

      let finalPrompts: string;
      try {
        const enhancementPrompt = `You are a video prompt engineer. Take these raw multi-clip video generation prompts and enhance them into highly detailed, cinematic prompts. Maintain the clip structure (--- CLIP X ---) but make each clip more vivid with richer sensory details, precise camera instructions, and atmospheric descriptions. Keep all original specifications. Output ONLY the enhanced prompts, no explanations.

RAW PROMPTS:
${rawPrompts}`;
        finalPrompts = await generateStory(enhancementPrompt);
      } catch {
        finalPrompts = rawPrompts;
        addToast('info', 'AI enhancement unavailable. Showing assembled prompts instead.');
      }

      setGeneratedPrompt(finalPrompts);

      const privacyKey = user ? `user-${user.id}-settings-privacy` : 'anonymous-settings-privacy';
      const privacySettings = JSON.parse(localStorage.getItem(privacyKey) || '{}');

      if (privacySettings.storeHistory !== false) {
        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          type: 'video',
          prompt: finalPrompts,
          timestamp: Date.now(),
          formData: { clips: currentProject.clips },
        };
        addItem(newItem);
      }

      addToast('success', `Enhanced prompts for ${currentProject.clips.length} clip${currentProject.clips.length !== 1 ? 's' : ''}!`);
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Generation failed.');
      playSound('error');
    } finally {
      setLoading(false);
    }
  };

  const saveProject = () => {
    try {
      const existing = savedProjects.filter(p => p.id !== currentProject.id);
      setSavedProjects([...existing, { ...currentProject }]);
      addToast('success', 'Project saved successfully!');
      playSound('success');
    } catch {
      addToast('error', 'Failed to save project.');
    }
  };

  const loadProject = (project: VideoProject) => {
    setCurrentProject(project);
    setShowLoadModal(false);
    addToast('info', `Loaded project: "${project.name}"`);
  };

  const deleteProject = (projectId: string) => {
    setSavedProjects(prev => prev.filter(p => p.id !== projectId));
    playSound('delete');
  };

  const newProject = () => {
    setCurrentProject({
      id: crypto.randomUUID(),
      name: 'Untitled Project',
      clips: [],
      createdAt: Date.now(),
    });
    setGeneratedPrompt('');
  };

  const exportProject = (project: VideoProject) => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}-promptbay.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const project = JSON.parse(ev.target?.result as string) as VideoProject;
          if (project.clips && project.id) setCurrentProject(project);
        } catch {
          alert('Invalid project file');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCopy = (text?: string) => {
    const textToCopy = text || generatedPrompt;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    playSound('copy');
  };

  const handleCopyClip = (index: number, prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedClipIndex(index);
    setTimeout(() => setCopiedClipIndex(null), 2000);
    playSound('copy');
  };

  const handleSelectPrompt = (item: HistoryItem) => {
    const text = item.prompt;
    const extracted: Partial<SingleClipFormData> = {};

    const extractField = (label: string): string => {
      const regex = new RegExp(`\\[${label}\\]\\s*(.+?)(?:\\n|$)`);
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    extracted.narrativeSeed = extractField('NARRATIVE');
    extracted.mood = extractField('MOOD');
    extracted.pacing = extractField('PACING');
    
    const durationMatch = text.match(/\[DURATION\]\s*(\d+)/);
    if (durationMatch) extracted.duration = durationMatch[1];

    extracted.startState = extractField('START FRAME');
    extracted.endState = extractField('END FRAME');
    extracted.cameraMovement = extractField('CAMERA MOVEMENT');
    extracted.movementSpeed = extractField('SPEED');
    extracted.directionAxis = extractField('DIRECTION');
    extracted.cameraAngle = extractField('ANGLE');
    extracted.rackFocus = extractField('FOCUS');
    extracted.subjectAction = extractField('ACTION');
    extracted.microMovements = extractField('MICRO-MOVEMENTS');
    extracted.facialExpressionEvolution = extractField('EXPRESSION EVOLUTION');
    extracted.physicsWeight = extractField('PHYSICS');
    extracted.lightingSetup = extractField('LIGHTING SETUP');
    extracted.lightingChanges = extractField('LIGHTING CHANGES');
    extracted.colorGrade = extractField('COLOR GRADE');
    extracted.dynamicRange = extractField('DYNAMIC RANGE');
    extracted.weatherMotion = extractField('WEATHER');
    extracted.atmosphereParticles = extractField('PARTICLES');
    extracted.backgroundAction = extractField('BACKGROUND');
    extracted.setElements = extractField('SET ELEMENTS');
    extracted.ambience = extractField('AMBIENCE');
    extracted.spotSounds = extractField('SPOT SOUNDS');
    extracted.musicDirective = extractField('MUSIC');
    extracted.syncPoints = extractField('SYNC POINTS');
    extracted.visualStyle = extractField('STYLE');
    extracted.frameRate = extractField('FRAME RATE');
    extracted.postProcessing = extractField('POST-PROCESSING');
    extracted.negativePrompt = extractField('NEGATIVE');
    extracted.tweakInstructions = extractField('REFERENCE TWEAKS');

    setSingleClipData(extracted);
    setMode('single');
    setFormKey(prev => prev + 1);
    addToast('success', 'Form populated from selected prompt!');
  };

  useEffect(() => {
    const hasData = Object.values(singleClipData).some(
      v => v && (typeof v === 'string' ? v.trim().length > 0 : Array.isArray(v) ? v.length > 0 : true)
    );
    if (hasData) {
      const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
      window.addEventListener('beforeunload', handler);
      return () => window.removeEventListener('beforeunload', handler);
    }
  }, [singleClipData]);

  // Add this useEffect to close sidebar on mobile by default
  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, []);

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const labelClass = "block text-sm font-medium mb-2";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px]";
  const btnPrimary = "px-2.5 sm:px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition flex items-center";
  const btnSecondary = "px-2.5 sm:px-4 py-2 bg-surface border border-border rounded-lg text-sm font-medium hover:border-primary/50 hover:text-primary transition flex items-center";

  return (
    <div className="flex" style={{ height: 'calc(100vh - 64px)' }}>
      <GeneratorSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        history={_history}
        generatorType="video"
        onSelectPrompt={handleSelectPrompt}
        onDeletePrompt={(id) => removeItem(id)}
      />
      <div
        className="flex-1 min-w-0 overflow-y-auto"
        style={{ height: 'calc(100vh - 64px)' }}
      >
        <div className="max-w-6xl mx-auto py-10 px-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl sm:text-3xl font-bold">Video Generator</h2>
              <p className="text-muted-foreground text-xs sm:text-sm mt-1 leading-relaxed">
                <span className="hidden sm:inline">Single clip or multi-clip sequence with Continuity Bible integration</span>
                <span className="sm:hidden">Clip sequences with Bible integration</span>
                {lastSaved && (
                  <span className="ml-2 text-[10px] sm:text-xs text-green-500">
                    • Draft saved {lastSaved.toLocaleTimeString()}
                  </span>
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setMode('single'); setGeneratedPrompt(''); }}
                title="Single Clip"
                className={`px-2.5 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 sm:gap-2 ${
                  mode === 'single'
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'bg-surface border border-border hover:border-primary/50'
                }`}
              >
                <Film className="w-4 h-4" />
                <span className="hidden sm:inline">Single Clip</span>
              </button>
              <button
                onClick={() => { setMode('multi'); setGeneratedPrompt(''); }}
                title="Multi-Clip Sequence"
                className={`px-2.5 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 sm:gap-2 ${
                  mode === 'multi'
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'bg-surface border border-border hover:border-primary/50'
                }`}
              >
                <Clapperboard className="w-4 h-4" />
                <span className="hidden sm:inline">Multi-Clip</span>
              </button>
            </div>
          </div>

          {/* ==================== SINGLE CLIP MODE ==================== */}
          <AnimatePresence mode="wait">
            {mode === 'single' && (
              <motion.div key="single" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                <VideoForm onChange={setSingleClipData} key={formKey} initialData={singleClipData} />
                <div className="mt-8 flex justify-end">
                  <button onClick={handleSingleClipGenerate} className={btnPrimary + " px-6 py-3"} disabled={loading}>
                    {loading ? <>Generating...</> : <><Play className="w-4 h-4" /> Generate Single Clip Prompt</>}
                  </button>
                </div>
                {loading && <div className="space-y-6 mt-6"><SkeletonLoader type="prompt-preview" /></div>}
                {singleClipPrompt && !loading && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-6 bg-surface rounded-xl border border-border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg">Your Single Clip Prompt</h3>
                      <button onClick={() => handleCopy(singleClipPrompt)} className={btnSecondary}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied!' : 'Copy Prompt'}</button>
                    </div>
                    <pre className="whitespace-pre-wrap text-sm bg-background p-4 rounded-lg border border-border max-h-96 overflow-y-auto">{singleClipPrompt}</pre>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ==================== MULTI-CLIP MODE ==================== */}
            {mode === 'multi' && (
              <motion.div key="multi" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
                {/* Project Header */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-5 bg-surface rounded-xl border border-border">
                  <div className="flex-1 flex items-center gap-2 sm:gap-3 flex-wrap">
                    {editingProjectName ? (
                      <input
                        className="text-lg sm:text-xl font-bold bg-transparent border-b-2 border-primary focus:outline-none"
                        value={currentProject.name}
                        onChange={e => setCurrentProject(prev => ({ ...prev, name: e.target.value }))}
                        onBlur={() => setEditingProjectName(false)}
                        onKeyDown={e => e.key === 'Enter' && setEditingProjectName(false)}
                        autoFocus
                      />
                    ) : (
                      <h3
                        className="text-lg sm:text-xl font-bold cursor-pointer hover:text-primary transition"
                        onClick={() => setEditingProjectName(true)}
                      >
                        {currentProject.name}
                      </h3>
                    )}
                    <button
                      onClick={() => setEditingProjectName(!editingProjectName)}
                      className="p-1 text-muted-foreground hover:text-primary transition"
                    >
                      <Edit3 size={14} />
                    </button>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      {currentProject.clips.length} clip{currentProject.clips.length !== 1 ? 's' : ''}
                    </span>
                    <span className="text-xs sm:text-sm text-muted-foreground hidden sm:inline">|</span>
                    <span className="text-[10px] sm:text-xs text-muted-foreground">
                      {new Date(currentProject.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    <label className={btnSecondary + " cursor-pointer"} title="Import project">
                      <Upload size={14} />
                      <span className="hidden sm:inline ml-1.5">Import</span>
                      <input type="file" accept=".json" className="hidden" onChange={importProject} />
                    </label>
                    <button onClick={() => exportProject(currentProject)} className={btnSecondary} title="Export project">
                      <Download size={14} />
                      <span className="hidden sm:inline ml-1.5">Export</span>
                    </button>
                    <button onClick={saveProject} className={btnSecondary} title="Save project">
                      <Save size={14} />
                      <span className="hidden sm:inline ml-1.5">Save</span>
                    </button>
                    <button onClick={() => setShowLoadModal(true)} className={btnSecondary} title="Load project">
                      <FolderOpen size={14} />
                      <span className="hidden sm:inline ml-1.5">Load</span>
                    </button>
                    <button onClick={newProject} className={btnSecondary} title="New project">
                      <Plus size={14} />
                      <span className="hidden sm:inline ml-1.5">New</span>
                    </button>
                    <button
                      onClick={handleGenerateAllClips}
                      className={btnPrimary}
                      disabled={currentProject.clips.length === 0}
                      title="Generate all clips"
                    >
                      <Play size={14} />
                      <span className="hidden sm:inline ml-1.5">Generate All</span>
                    </button>
                  </div>
                </div>

                {/* Load Project Modal */}
                <AnimatePresence>
                  {showLoadModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowLoadModal(false)}>
                      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg max-h-[70vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold">Load Project</h3><button onClick={() => setShowLoadModal(false)} className="p-1 rounded-lg hover:bg-border transition"><X size={20} /></button></div>
                        {savedProjects.length === 0 ? <p className="text-muted-foreground text-center py-8">No saved projects yet.</p> : (
                          <div className="space-y-2">
                            {savedProjects.sort((a, b) => b.createdAt - a.createdAt).map(project => (
                              <div key={project.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-primary/50 transition cursor-pointer group" onClick={() => loadProject(project)}>
                                <div><p className="font-medium">{project.name}</p><p className="text-xs text-muted-foreground">{project.clips.length} clips · {new Date(project.createdAt).toLocaleDateString()}</p></div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                  <button onClick={e => { e.stopPropagation(); exportProject(project); }} className="p-1.5 rounded hover:bg-border transition"><Download size={14} /></button>
                                  <button onClick={e => { e.stopPropagation(); deleteProject(project.id); }} className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition"><Trash2 size={14} /></button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Clip List */}
                <div className="space-y-4">
                  <AnimatePresence>
                    {currentProject.clips.map((clip, index) => (
                      <motion.div key={clip.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30, height: 0 }} className="p-5 border border-border rounded-xl bg-surface/30 relative group">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <span className="bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-full">Clip {index + 1}</span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1"><Clock size={12} /> {clip.duration}s</span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1"><ArrowRight size={12} /> {clip.transition}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => moveClip(index, 'up')} disabled={index === 0} className="p-1.5 rounded hover:bg-border transition disabled:opacity-30 disabled:cursor-not-allowed" title="Move up"><ChevronUp size={16} /></button>
                            <button onClick={() => moveClip(index, 'down')} disabled={index === currentProject.clips.length - 1} className="p-1.5 rounded hover:bg-border transition disabled:opacity-30 disabled:cursor-not-allowed" title="Move down"><ChevronDown size={16} /></button>
                            <button onClick={() => duplicateClip(index)} className="p-1.5 rounded hover:bg-border transition text-muted-foreground hover:text-primary" title="Duplicate clip"><Copy size={14} /></button>
                            <button onClick={() => { const character = characters.find(c => c.id === clip.characterBibleId) || null; const location = locations.find(l => l.id === clip.locationBibleId) || null; const prompt = buildVideoClipPrompt(clip, character, location); handleCopyClip(index, prompt); }} className="p-1.5 rounded hover:bg-border transition text-muted-foreground hover:text-primary" title="Copy this clip's prompt">{copiedClipIndex === index ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}</button>
                            <button onClick={() => removeClip(clip.id)} className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition text-red-500" title="Delete clip"><Trash2 size={14} /></button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 p-3 bg-surface rounded-lg border border-border">
                          <div><label className="block text-xs font-medium mb-1 text-muted-foreground">Character (Bible) <Tooltip text="Select a character from your Continuity Bible."><span className="cursor-help">ⓘ</span></Tooltip></label>
                            <select className={inputClass + " text-sm"} value={clip.characterBibleId} onChange={e => updateClip(clip.id, 'characterBibleId', e.target.value)}>
                              <option value="">None / Describe manually</option>
                              {characters.map(char => <option key={char.id} value={char.id}>{char.name || 'Unnamed Character'}</option>)}
                            </select>
                          </div>
                          <div><label className="block text-xs font-medium mb-1 text-muted-foreground">Location (Bible) <Tooltip text="Select a location from your Continuity Bible."><span className="cursor-help">ⓘ</span></Tooltip></label>
                            <select className={inputClass + " text-sm"} value={clip.locationBibleId} onChange={e => updateClip(clip.id, 'locationBibleId', e.target.value)}>
                              <option value="">None / Describe manually</option>
                              {locations.map(loc => <option key={loc.id} value={loc.id}>{loc.name || 'Unnamed Location'}</option>)}
                            </select>
                          </div>
                          <div><label className="block text-xs font-medium mb-1 text-muted-foreground">Lighting Preset <Tooltip text="Predefined lighting conditions."><span className="cursor-help">ⓘ</span></Tooltip></label>
                            <select className={inputClass + " text-sm"} value={clip.lightingPreset} onChange={e => updateClip(clip.id, 'lightingPreset', e.target.value)}>
                              <option value="">Custom / Describe below</option>
                              <option value="Morning Window Light">Morning Window Light</option>
                              <option value="Golden Hour">Golden Hour</option>
                              <option value="Night Interior">Night Interior</option>
                              <option value="Overcast Diffuse">Overcast Diffuse</option>
                              <option value="Neon Night">Neon Night</option>
                              <option value="Firelight">Firelight</option>
                              <option value="Fluorescent Institutional">Fluorescent Institutional</option>
                            </select>
                          </div>
                        </div>

                        <div className="mb-4"><label className={labelClass}>Scene Description <Tooltip text="Brief summary of what happens in this clip."><HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" /></Tooltip></label><input className={inputClass} placeholder="One-line scene description..." value={clip.sceneDescription} onChange={e => updateClip(clip.id, 'sceneDescription', e.target.value)} /></div>
                        <div className="mb-4"><label className={labelClass}>Start Frame State (Continuity Lock) <Tooltip text="CRITICAL: Describe the exact visual of the last frame of the previous clip."><HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" /></Tooltip></label><textarea className={textareaClass} rows={2} placeholder="The exact opening frame..." value={clip.startFrameState} onChange={e => updateClip(clip.id, 'startFrameState', e.target.value)} /></div>
                        <div className="mb-4"><label className={labelClass}>Action Block <Tooltip text="The complete action with timestamps."><HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" /></Tooltip></label><textarea className={textareaClass} rows={4} placeholder="Map out the full action with timestamps..." value={clip.actionBlock} onChange={e => updateClip(clip.id, 'actionBlock', e.target.value)} /></div>
                        <div className="mb-4"><label className={labelClass}>End Frame State <Tooltip text="The exact visual this clip ends on."><HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" /></Tooltip></label><textarea className={textareaClass} rows={2} placeholder="The exact closing frame..." value={clip.endFrameState} onChange={e => updateClip(clip.id, 'endFrameState', e.target.value)} /></div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div><label className="block text-xs font-medium mb-1 text-muted-foreground">Camera Movement</label><input className={inputClass} placeholder="e.g., Slow dolly in to close-up" value={clip.cameraMovement} onChange={e => updateClip(clip.id, 'cameraMovement', e.target.value)} /></div>
                          <div><label className="block text-xs font-medium mb-1 text-muted-foreground">Transition to Next Clip</label>
                            <select className={inputClass} value={clip.transition} onChange={e => updateClip(clip.id, 'transition', e.target.value)}>
                              <option value="hard cut">Hard Cut</option><option value="crossfade (1s)">Crossfade (1s)</option><option value="crossfade (2s)">Crossfade (2s)</option>
                              <option value="whip pan">Whip Pan</option><option value="match cut">Match Cut</option><option value="light leak burn">Light Leak Burn</option>
                              <option value="fade to black">Fade to Black</option><option value="fade to white">Fade to White</option><option value="dissolve">Dissolve</option>
                              <option value="smash cut">Smash Cut</option><option value="J-cut (audio first)">J-Cut</option><option value="L-cut (audio trails)">L-Cut</option>
                            </select>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {currentProject.clips.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground"><Clapperboard className="w-16 h-16 mx-auto mb-4 opacity-30" /><p className="text-lg font-medium mb-2">No clips yet</p><p className="text-sm">Add your first clip to start building your sequence.</p></div>
                  )}
                  <button onClick={addClip} className="w-full flex items-center justify-center gap-2 p-6 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-sm font-medium group"><Plus size={20} className="group-hover:scale-110 transition-transform" />Add New Clip</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Generated Prompt Output */}
          <AnimatePresence>
            {generatedPrompt && mode === 'multi' && (
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="mt-8 p-6 bg-surface rounded-xl border border-border">
                <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-lg">Generated Prompts</h3><button onClick={() => handleCopy()} className={btnPrimary}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied!' : 'Copy All Prompts'}</button></div>
                <pre className="whitespace-pre-wrap text-sm bg-background p-4 rounded-lg border border-border max-h-[500px] overflow-y-auto font-mono">{generatedPrompt}</pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}