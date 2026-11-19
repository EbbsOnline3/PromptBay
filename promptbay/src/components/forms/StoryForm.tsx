import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '../ui/CollapsibleSection';
import Tooltip from '../ui/Tooltip';
import {
  HelpCircle, Plus, Trash2, Target, User, Users, Skull, Globe, BarChart3,
  Mic, MessageSquare, Palette} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
interface SupportingCharacter {
  id: string;
  name: string;
  role: string;
  physicalSignature: string;
  psychologicalTic: string;
  hiddenAgenda: string;
}

interface StoryFormData {
  // Core Concept
  logline: string;
  whatIf: string;
  genres: string[];
  subgenreBlend: string;
  targetAudience: string;
  maturityRating: string;

  // Protagonist
  protagonistName: string;
  protagonistAge: string;
  protagonistPhysical: string;
  protagonistVoice: string;
  protagonistAccent: string;
  protagonistPetPhrases: string;
  protagonistVocabulary: string;
  protagonistCoreFear: string;
  protagonistCoreDesire: string;
  protagonistDeepestShame: string;
  protagonistSecret: string;
  protagonistFlaw: string;
  protagonistStrength: string;
  protagonistOccupation: string;
  protagonistLivingSituation: string;
  protagonistDefiningMoment1: string;
  protagonistDefiningMoment2: string;
  protagonistDefiningMoment3: string;

  // Supporting Characters
  supportingCharacters: SupportingCharacter[];

  // Antagonist
  antagonistType: 'person' | 'institution' | 'nature' | 'self';
  antagonistName: string;
  antagonistPhysical: string;
  antagonistJustification: string;
  antagonistHabit: string;
  antagonistFlaw: string;
  antagonistPower: string;

  // World/Setting
  timePeriod: string;
  season: string;
  locationHierarchy: string;
  weatherDescription: string;
  weatherPurpose: string;
  sensorySound: string;
  sensorySmell: string;
  sensoryTexture: string;
  societyLaws: string;
  societyTaboo: string;
  worldHistory: string;
  worldMyth: string;
  foodPoor: string;
  foodRich: string;

  // Plot
  incitingIncident: string;
  firstPlotPoint: string;
  midpointRevelation: string;
  darkNightSoul: string;
  climaxDilemma: string;
  resolutionImage: string;
  fatalElement: string;

  // Voice & Style
  pointOfView: string;
  tense: string;
  proseStyle: string;
  forbiddenWords: string;
  mandatoryMotif: string;

  // Dialogue
  unspokenSentence: string;
  silenceBeat: string;
  dialogueRule: string;

  // Theme
  centralTheme: string;
  secondaryThemes: string;
  emotionalTarget: string;
}

interface StoryFormProps {
  onChange: (data: Partial<StoryFormData>) => void;
  initialData?: Partial<StoryFormData>;
}

const GENRE_OPTIONS = [
  'Grimdark Fantasy', 'Cozy Mystery', 'Tragic Romance', 'Psychological Horror',
  'Legal Thriller', 'Gaslamp Fantasy', 'Cyberpunk Noir', 'Space Opera',
  'Southern Gothic', 'Magical Realism', 'Dystopian', 'Historical Fiction',
  'Literary Fiction', 'Speculative Fiction', 'Dark Comedy', 'Romantic Comedy', 'Adventure', 'Coming-of-Age', 'Satire', 'Epic Fantasy', 'Urban Fantasy', 'Steampunk', 'Time Travel', 'Post-Apocalyptic', 'Mythic Fiction', 'Political Thriller', 'Science Fiction', 'Supernatural Mystery', 'Paranormal Romance', 'Spy Thriller', 'Western', 'Fairy Tale Retelling', 'Anime/Manga Inspired', 'Noir', 'Chick Lit', 'Bildungsroman', 'Sword and Sorcery', 'High Fantasy', 'Low Fantasy', 'Space Western', 'Military Science Fiction', 'Romantic Suspense', 'Horror Comedy', 'Gothic Romance', 'Action Adventure', 'Historical Romance', 'Urban Thriller', 'Fantasy Romance', 'Science Fantasy', 'Magical Adventure', 'Psychological Thriller', 'Dark Fantasy', 'Romantic Drama', 'Superhero Fiction', 'Crime Fiction', 'Fantasy Mystery', 'Romantic Fantasy', 'Science Thriller', 'Historical Mystery', 'Fantasy Adventure', 'Romantic Comedy-Drama', 'Science Fiction Romance', 'Fantasy Horror', 'Romantic Suspense Thriller', 'Science Fiction Mystery', 'Fantasy Drama', 'Romantic Fantasy Adventure', 'Science Fiction Thriller', 'Fantasy Romance Comedy', 'Romantic Drama Thriller'
];

const POV_OPTIONS = [
  'First Person (Confessional)', 'First Person (Unreliable)',
  'Third Person Close (Free Indirect)', 'Third Person Omniscient (Baroque)',
  'Third Person Omniscient (Gossipy)', 'Second Person (Accusatory)',
  'Second Person (Hypnotic)', 'Multiple POV'
];

const TENSE_OPTIONS = ['Present (Urgent)', 'Past (Reflective)', 'Mixed (Temporal shifts)'];

const AUDIENCE_OPTIONS = ['Middle Grade', 'Young Adult', 'New Adult', 'Adult', 'All Ages'];
const RATING_OPTIONS = ['G - General', 'PG - Mild', 'PG-13 - Moderate', 'R - Mature', 'Explicit'];

export default function StoryForm({ onChange, initialData = {} }: StoryFormProps) {
  const [data, setData] = useState<Partial<StoryFormData>>(initialData);

  const update = useCallback((field: keyof StoryFormData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  }, []);

  useEffect(() => {
    onChange(data);
  }, [data, onChange]);

  const addSupportingCharacter = () => {
    const newChar: SupportingCharacter = {
      id: crypto.randomUUID(),
      name: '',
      role: '',
      physicalSignature: '',
      psychologicalTic: '',
      hiddenAgenda: ''
    };
    update('supportingCharacters', [...(data.supportingCharacters || []), newChar]);
  };

  const updateSupportingCharacter = (id: string, field: keyof SupportingCharacter, value: string) => {
    const updated = (data.supportingCharacters || []).map(char =>
      char.id === id ? { ...char, [field]: value } : char
    );
    update('supportingCharacters', updated);
  };

  const removeSupportingCharacter = (id: string) => {
    update('supportingCharacters', (data.supportingCharacters || []).filter(char => char.id !== id));
  };

  const toggleGenre = (genre: string) => {
    const current = data.genres || [];
    const updated = current.includes(genre)
      ? current.filter(g => g !== genre)
      : [...current, genre];
    update('genres', updated);
  };

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder:text-muted-foreground/50";
  const labelClass = "block text-sm font-medium mb-2 text-foreground/90";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder:text-muted-foreground/50 resize-y min-h-[80px]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* ==================== CORE CONCEPT ==================== */}
      <CollapsibleSection title={<><Target className="w-4 h-4 inline mr-2 text-primary" />Core Concept</>} defaultOpen>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Logline{' '}
              <Tooltip text="One sentence that hooks the reader. Be specific, include irony or twist. Example: 'A terminally ill hitman must protect the daughter he never knew from his former employers before the poison in his blood kills him.'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="One sentence to rule them all..."
              value={data.logline || ''}
              onChange={e => update('logline', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              "What If?" Question{' '}
              <Tooltip text="The high-concept thought experiment that drives your story. Example: 'What if memories could be inherited, and you suddenly remembered a murder your grandmother committed?'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="What if...?"
              value={data.whatIf || ''}
              onChange={e => update('whatIf', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Genre(s){' '}
              <Tooltip text="Select all that apply. Be specific - not just 'fantasy' but 'grimdark gaslamp fantasy'. This shapes tone, expectations, and tropes.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <div className="flex flex-wrap gap-2">
              {GENRE_OPTIONS.map(genre => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    (data.genres || []).includes(genre)
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-surface border border-border hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Subgenre Blend{' '}
              <Tooltip text="Mix unexpected genres for originality. Example: 'Psychological horror meets legal thriller with elements of dark comedy'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Gothic romance + cosmic horror"
              value={data.subgenreBlend || ''}
              onChange={e => update('subgenreBlend', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Target Audience{' '}
                <Tooltip text="Determines complexity, vocabulary, and thematic depth.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.targetAudience || ''}
                onChange={e => update('targetAudience', e.target.value)}
              >
                <option value="">Select audience...</option>
                {AUDIENCE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Maturity Rating{' '}
                <Tooltip text="Content flags for violence, language, intimacy, and thematic weight.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.maturityRating || ''}
                onChange={e => update('maturityRating', e.target.value)}
              >
                <option value="">Select rating...</option>
                {RATING_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== PROTAGONIST DEEP DIVE ==================== */}
      <CollapsibleSection title={<><User className="w-4 h-4 inline mr-2 text-primary" />Protagonist Deep Dive</>}>
        <div className="space-y-6">
          {/* Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Full Name{' '}
                <Tooltip text="Include meaning or nickname. Names carry weight. Example: 'Maya Kessler (Kessler means 'kettle maker' - she's always about to boil over)'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Full name and meaning..."
                value={data.protagonistName || ''}
                onChange={e => update('protagonistName', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Exact Age{' '}
                <Tooltip text="Be precise. '34 years, 7 months, 3 days' if it matters for a coming-of-age ritual or countdown.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 34 (appears exactly 34)"
                value={data.protagonistAge || ''}
                onChange={e => update('protagonistAge', e.target.value)}
              />
            </div>
          </div>

          {/* Physical Description */}
          <div>
            <label className={labelClass}>
              Physical Appearance{' '}
              <Tooltip text="Every scar tells a story. Describe height, build, eyes, hair texture/style, skin tone, distinguishing marks (scars, tattoos, birthmarks), posture, typical gait, style of dress including fabrics, colors, wear and tear, accessories. Example: '5'7', lean but not athletic, slight slouch, dark brown almond eyes, a 2mm chickenpox scar on right cheekbone, charcoal grey wool coat missing the bottom button, scuffed black Chelsea boots with a worn-down left heel.'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={4}
              placeholder="Paint them in words. Every detail matters..."
              value={data.protagonistPhysical || ''}
              onChange={e => update('protagonistPhysical', e.target.value)}
            />
          </div>

          {/* Voice & Speech */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Accent/Region/Class{' '}
                <Tooltip text="Where they're from, how they sound. Example: 'South Boston Irish, working-class, dropped Rs'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., South London, upper-middle class"
                value={data.protagonistAccent || ''}
                onChange={e => update('protagonistAccent', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Voice Quality{' '}
                <Tooltip text="Pitch, cadence, speed. Example: 'Gravelly low voice, speaks slowly, rarely raises volume, mouth moves minimally'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Slow, measured, gravelly"
                value={data.protagonistVoice || ''}
                onChange={e => update('protagonistVoice', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Pet Phrases / Verbal Tics{' '}
                <Tooltip text="Words or phrases they repeat unconsciously. Example: 'Starts sentences with 'Look...' when defensive, says 'fair enough' when she disagrees but won't argue'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 'You know what I mean?' every other sentence"
                value={data.protagonistPetPhrases || ''}
                onChange={e => update('protagonistPetPhrases', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Vocabulary Level{' '}
                <Tooltip text="Education and word choice. Example: 'High school dropout but reads constantly, so vocabulary is uneven - uses words like 'ameliorate' but mispronounces them'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., College-educated, precise, no slang"
                value={data.protagonistVocabulary || ''}
                onChange={e => update('protagonistVocabulary', e.target.value)}
              />
            </div>
          </div>

          {/* Psychology */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Core Fear{' '}
                <Tooltip text="The one thing that paralyses them. The dark engine of all their decisions. Example: 'Being forgotten, not just dying - that her existence made no mark on anyone'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What keeps them up at night?"
                value={data.protagonistCoreFear || ''}
                onChange={e => update('protagonistCoreFear', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Core Desire{' '}
                <Tooltip text="What they think will fix everything. Often the wrong solution to their real problem. Example: 'To be seen and remembered - thinks fame will do it, but actually needs genuine connection'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What do they want most?"
                value={data.protagonistCoreDesire || ''}
                onChange={e => update('protagonistCoreDesire', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Deepest Shame{' '}
                <Tooltip text="The thing they'd rather die than have revealed. Example: 'Let her younger brother take the blame for a fire she started; he went to juvie, she never confessed'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Their darkest secret..."
                value={data.protagonistDeepestShame || ''}
                onChange={e => update('protagonistDeepestShame', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Secret They'll Never Tell{' '}
                <Tooltip text="Different from shame - this might not be shameful, but it's hidden. Example: 'She can read but pretends she can't to stay invisible in her illiterate community'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What truth do they guard?"
                value={data.protagonistSecret || ''}
                onChange={e => update('protagonistSecret', e.target.value)}
              />
            </div>
          </div>

          {/* Flaws & Strengths */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Major Flaw{' '}
                <Tooltip text="The character defect that drives the plot and must be overcome (or that destroys them). Example: 'Pathological inability to ask for help - would rather bleed out than admit need'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Their fatal weakness..."
                value={data.protagonistFlaw || ''}
                onChange={e => update('protagonistFlaw', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Unique Strength/Skill{' '}
                <Tooltip text="What makes them uniquely capable. Example: 'Can read micro-expressions - knows when anyone is lying, but this has made her deeply paranoid'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What can they do that others can't?"
                value={data.protagonistStrength || ''}
                onChange={e => update('protagonistStrength', e.target.value)}
              />
            </div>
          </div>

          {/* Current State */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Occupation{' '}
                <Tooltip text="What they do for money or purpose. Example: 'Night-shift janitor at a morgue - chose it so she wouldn't have to talk to living people'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="How do they survive?"
                value={data.protagonistOccupation || ''}
                onChange={e => update('protagonistOccupation', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Living Situation{' '}
                <Tooltip text="Describe the room they wake up in. Example: 'A basement studio with a single barred window at sidewalk level - she watches feet walk past, categorizes them by shoe wear'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Where do they call home?"
                value={data.protagonistLivingSituation || ''}
                onChange={e => update('protagonistLivingSituation', e.target.value)}
              />
            </div>
          </div>

          {/* Backstory Moments */}
          <div>
            <label className={labelClass}>
              Three Defining Backstory Moments{' '}
              <Tooltip text="These happened before page one. They shaped who the character is. 1) The Wound (what broke them), 2) The First Love (what opened them), 3) The Greatest Failure (what haunts them).">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <div className="space-y-3">
              <textarea
                className={textareaClass}
                placeholder="1. The Wound - what broke them..."
                value={data.protagonistDefiningMoment1 || ''}
                onChange={e => update('protagonistDefiningMoment1', e.target.value)}
              />
              <textarea
                className={textareaClass}
                placeholder="2. The First Love - what opened them..."
                value={data.protagonistDefiningMoment2 || ''}
                onChange={e => update('protagonistDefiningMoment2', e.target.value)}
              />
              <textarea
                className={textareaClass}
                placeholder="3. The Greatest Failure - what haunts them..."
                value={data.protagonistDefiningMoment3 || ''}
                onChange={e => update('protagonistDefiningMoment3', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== SUPPORTING CHARACTERS ==================== */}
      <CollapsibleSection title={<><Users className="w-4 h-4 inline mr-2 text-primary" />Supporting Characters</>}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Define at least 2 supporting characters. For each, capture their role, signature traits, and hidden agenda.
          </p>

          <AnimatePresence>
            {(data.supportingCharacters || []).map((char, index) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="p-5 border border-border rounded-xl bg-surface/50 relative group"
              >
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => removeSupportingCharacter(char.id)}
                    className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="text-xs font-semibold text-primary mb-4 uppercase tracking-wider">
                  Character #{index + 1}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">
                      Name{' '}
                      <Tooltip text="Full name, nickname, or title.">
                        <HelpCircle className="w-3 h-3 inline cursor-help" />
                      </Tooltip>
                    </label>
                    <input
                      className={inputClass}
                      placeholder="Character name..."
                      value={char.name}
                      onChange={e => updateSupportingCharacter(char.id, 'name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">
                      Role{' '}
                      <Tooltip text="Ally, Mentor, Herald, Trickster, Love Interest, Rival, etc.">
                        <HelpCircle className="w-3 h-3 inline cursor-help" />
                      </Tooltip>
                    </label>
                    <input
                      className={inputClass}
                      placeholder="e.g., Trickster Mentor"
                      value={char.role}
                      onChange={e => updateSupportingCharacter(char.id, 'role', e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-medium mb-1 text-muted-foreground">
                    Physical Signature{' '}
                    <Tooltip text="One distinctive visual trait. Example: 'A glass eye that doesn't quite track, always polished to a high shine'.">
                      <HelpCircle className="w-3 h-3 inline cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="e.g., Always wears a frayed red ribbon around left wrist"
                    value={char.physicalSignature}
                    onChange={e => updateSupportingCharacter(char.id, 'physicalSignature', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">
                      Psychological Tic{' '}
                      <Tooltip text="A mental habit or quirk. Example: 'Compulsive truth-teller, even when it hurts people - especially when it hurts people'.">
                        <HelpCircle className="w-3 h-3 inline cursor-help" />
                      </Tooltip>
                    </label>
                    <input
                      className={inputClass}
                      placeholder="e.g., Never blinks during confrontation"
                      value={char.psychologicalTic}
                      onChange={e => updateSupportingCharacter(char.id, 'psychologicalTic', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">
                      Hidden Agenda{' '}
                      <Tooltip text="What they really want from the protagonist. Example: 'Needs the protagonist to take the fall for a crime they committed together years ago'.">
                        <HelpCircle className="w-3 h-3 inline cursor-help" />
                      </Tooltip>
                    </label>
                    <input
                      className={inputClass}
                      placeholder="What do they actually want?"
                      value={char.hiddenAgenda}
                      onChange={e => updateSupportingCharacter(char.id, 'hiddenAgenda', e.target.value)}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button
            onClick={addSupportingCharacter}
            className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-xl hover:border-primary hover:text-primary transition-all duration-200 text-sm font-medium"
          >
            <Plus size={18} /> Add Supporting Character
          </button>
        </div>
      </CollapsibleSection>

      {/* ==================== ANTAGONIST ==================== */}
      <CollapsibleSection title={<><Skull className="w-4 h-4 inline mr-2 text-primary" />Antagonist / Antagonistic Force</>}>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Antagonist Type{' '}
              <Tooltip text="Is it a person, an institution, nature itself, or the protagonist's own mind?">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <div className="flex flex-wrap gap-2">
              {(['person', 'institution', 'nature', 'self'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => update('antagonistType', type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
                    data.antagonistType === type
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-surface border border-border hover:border-primary/50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {data.antagonistType === 'person' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Name{' '}
                    <Tooltip text="Even villains have names. Make it meaningful.">
                      <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="Antagonist name..."
                    value={data.antagonistName || ''}
                    onChange={e => update('antagonistName', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Physical Description{' '}
                    <Tooltip text="Same level of detail as the protagonist. Include a signature that makes them recognizable.">
                      <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="Describe their appearance..."
                    value={data.antagonistPhysical || ''}
                    onChange={e => update('antagonistPhysical', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>
                  Their Justification{' '}
                  <Tooltip text="The antagonist is the hero of their own story. Why are they right? Example: 'She's eliminating corrupt officials who the law can't touch - she's not a killer, she's a cleaner'.">
                    <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                  </Tooltip>
                </label>
                <textarea
                  className={textareaClass}
                  rows={3}
                  placeholder="Why are they the hero of their own story?"
                  value={data.antagonistJustification || ''}
                  onChange={e => update('antagonistJustification', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>
                    Mundane Habit{' '}
                    <Tooltip text="A small, humanizing detail. Example: 'Eats the exact same sandwich at 12:17 every day, cuts the crusts off with surgical precision'.">
                      <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="e.g., Folds origami during interrogations"
                    value={data.antagonistHabit || ''}
                    onChange={e => update('antagonistHabit', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Their Fatal Flaw{' '}
                    <Tooltip text="What will ultimately undo them. Example: 'Cannot tolerate being laughed at - will abandon perfect plans to punish mockery'.">
                      <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="What weakness will destroy them?"
                    value={data.antagonistFlaw || ''}
                    onChange={e => update('antagonistFlaw', e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Power Over Protagonist{' '}
                    <Tooltip text="What do they control? Information, resources, a hostage, time itself? Example: 'Controls the only supply of the medicine the protagonist's daughter needs'.">
                      <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                    </Tooltip>
                  </label>
                  <input
                    className={inputClass}
                    placeholder="What leverage do they hold?"
                    value={data.antagonistPower || ''}
                    onChange={e => update('antagonistPower', e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {data.antagonistType !== 'person' && data.antagonistType && (
            <div>
              <label className={labelClass}>
                Describe the Force{' '}
                <Tooltip text="If it's an institution, describe its rules and reach. If nature, describe its behavior. If self, describe the internal war.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={4}
                placeholder={`Describe the ${data.antagonistType} that opposes the protagonist...`}
                value={data.antagonistJustification || ''}
                onChange={e => update('antagonistJustification', e.target.value)}
              />
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* ==================== WORLD / SETTING ==================== */}
      <CollapsibleSection title={<><Globe className="w-4 h-4 inline mr-2 text-primary" />World & Setting - Sensory Scaffolding</>}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Time Period{' '}
                <Tooltip text="Year, era, or specific date. Example: '1987, October 19th - Black Monday, the stock market just crashed'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 1920s Chicago, autumn"
                value={data.timePeriod || ''}
                onChange={e => update('timePeriod', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Season / Weather{' '}
                <Tooltip text="Weather creates mood and obstacle. Be sensory. Example: 'A thin, needling rain that smells of creosote and iron, driven sideways by a wind that finds every gap in clothing'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Late autumn, perpetual drizzle"
                value={data.season || ''}
                onChange={e => update('season', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Weather's Emotional Purpose{' '}
                <Tooltip text="Weather isn't just backdrop - it's character. Example: 'The rain represents the protagonist's grief - it stops the moment she makes peace with her loss'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What does the weather MEAN?"
                value={data.weatherPurpose || ''}
                onChange={e => update('weatherPurpose', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Location Hierarchy{' '}
              <Tooltip text="Zoom in from continent to the corner of a room. Example: 'Europe > England > London > Soho > 14B Dean Street > third-floor flat > the cracked leather armchair facing the rain-streaked window'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="Continent > Country > City > District > Street > Building > Room > Corner"
              value={data.locationHierarchy || ''}
              onChange={e => update('locationHierarchy', e.target.value)}
            />
          </div>

          {/* Sensory Landscape */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Signature Sound{' '}
                <Tooltip text="One sound that defines this world. Example: 'A distant foghorn that sounds like a wounded whale, every 47 seconds, day and night'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Church bells that ring the wrong hour"
                value={data.sensorySound || ''}
                onChange={e => update('sensorySound', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Signature Smell{' '}
                <Tooltip text="Smell is memory. Example: 'Rotting jasmine and wet copper - the smell of the old money district after rain'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Fresh bread hiding decay beneath"
                value={data.sensorySmell || ''}
                onChange={e => update('sensorySmell', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Signature Texture{' '}
                <Tooltip text="What do characters touch repeatedly? Example: 'The flaking paint on the banister - everyone picks at it as they climb the stairs, wearing it down to bare wood'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Smooth river stone worn by worry"
                value={data.sensoryTexture || ''}
                onChange={e => update('sensoryTexture', e.target.value)}
              />
            </div>
          </div>

          {/* Society */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Three Unusual Laws{' '}
                <Tooltip text="Laws reveal what a society values and fears. Example: '1) It's illegal to wear the color of the ruling house, 2) All mirrors must be covered after sunset, 3) Speaking the dead's name extends their taxes by one year'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="1. ...&#10;2. ...&#10;3. ..."
                value={data.societyLaws || ''}
                onChange={e => update('societyLaws', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Biggest Taboo{' '}
                <Tooltip text="What must never be done, said, or questioned? Example: 'Never acknowledge the existence of the twin moons - the official story is there's only one'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="What is unthinkable in this world?"
                value={data.societyTaboo || ''}
                onChange={e => update('societyTaboo', e.target.value)}
              />
            </div>
          </div>

          {/* Food & Class */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Food of the Poor{' '}
                <Tooltip text="Describe taste, color, texture. Example: 'Gray porridge made from root starch, topped with a single preserved leaf - tastes of dirt and salt, the color of wet cement'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="What do the poor eat?"
                value={data.foodPoor || ''}
                onChange={e => update('foodPoor', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Food of the Rich{' '}
                <Tooltip text="Extravagance or austerity? Example: 'Tiny birds roasted whole, eaten in one bite - bones and all - served on a bed of edible gold leaf that dissolves on the tongue like sweet nothing'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="What do the rich feast on?"
                value={data.foodRich || ''}
                onChange={e => update('foodRich', e.target.value)}
              />
            </div>
          </div>

          {/* History & Myth */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Recent War/Conflict{' '}
                <Tooltip text="Every world has scars. Example: 'The Glass War, fought with sonic weapons that shattered every window in the capital - citizens still flinch at high notes'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., The Seven-Day Siege of '59"
                value={data.worldHistory || ''}
                onChange={e => update('worldHistory', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Myth Everyone Misquotes{' '}
                <Tooltip text="A story people tell wrong. Example: 'Everyone says the founder built the city on seven hills - there are actually nine, but two were leveled for the palace and erased from maps'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What story does everyone get wrong?"
                value={data.worldMyth || ''}
                onChange={e => update('worldMyth', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== PLOT & STRUCTURE ==================== */}
      <CollapsibleSection title={<><BarChart3 className="w-4 h-4 inline mr-2 text-primary" />Plot & Structure Architecture</>}>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Inciting Incident{' '}
              <Tooltip text="The precise moment everything changes. Show it with a sensory beat. Example: 'A wrong-number text at 3:47 AM - a photo of a body in a place she recognizes - her childhood bedroom'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="The domino that starts it all..."
              value={data.incitingIncident || ''}
              onChange={e => update('incitingIncident', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              First Plot Point (Door of No Return){' '}
              <Tooltip text="The moment the protagonist commits - they can never go back to their old life. Example: 'She lies to the FBI agent, giving her lover an alibi she knows is false - she's now an accessory'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="The point of no return..."
              value={data.firstPlotPoint || ''}
              onChange={e => update('firstPlotPoint', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Midpoint Revelation (False Victory or False Defeat){' '}
              <Tooltip text="The story pivots. Everything the protagonist believed is wrong. Example: 'The mentor she trusted reveals he's been working for the antagonist since the beginning - every piece of advice was a trap'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="The rug-pull moment..."
              value={data.midpointRevelation || ''}
              onChange={e => update('midpointRevelation', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Dark Night of the Soul{' '}
              <Tooltip text="The lowest point. What the protagonist loses that can never come back. Example: 'She burns the last letter from her mother, the only proof of her love, to keep it from the antagonist - and watches the ashes scatter'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Rock bottom. What is lost forever?"
              value={data.darkNightSoul || ''}
              onChange={e => update('darkNightSoul', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Climax Dilemma{' '}
              <Tooltip text="The impossible choice that proves the protagonist has changed (or failed to). Example: 'Save the city OR save her daughter - she can't do both, and the clock is ticking'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="The final, terrible choice..."
              value={data.climaxDilemma || ''}
              onChange={e => update('climaxDilemma', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Final Image (Resolution){' '}
                <Tooltip text="The last sensory impression. Example: 'A closed door, a child's laugh echoing from the other side, and a single shoe left on the threshold'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="What's the last thing the reader sees?"
                value={data.resolutionImage || ''}
                onChange={e => update('resolutionImage', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Fatal/Tragic Element{' '}
                <Tooltip text="What must die? A person, a dream, innocence, the truth? Example: 'Her belief in justice dies - she learns the system was designed by the criminals it claims to prosecute'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="What dies by the end?"
                value={data.fatalElement || ''}
                onChange={e => update('fatalElement', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== VOICE & STYLE ==================== */}
      <CollapsibleSection title={<><Mic className="w-4 h-4 inline mr-2 text-primary" />Narrative Voice & Style</>}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Point of View{' '}
                <Tooltip text="The lens through which the story is told. Affects every sentence.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.pointOfView || ''}
                onChange={e => update('pointOfView', e.target.value)}
              >
                <option value="">Select POV...</option>
                {POV_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Tense{' '}
                <Tooltip text="Present tense creates urgency, past tense creates reflection. Choose intentionally and never waver.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.tense || ''}
                onChange={e => update('tense', e.target.value)}
              >
                <option value="">Select tense...</option>
                {TENSE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Prose Style Benchmark{' '}
              <Tooltip text="Give the AI a target. Example: 'Gillian Flynn's sharp cynicism meets Madeline Miller's lush imagery - sentences that cut like glass but bleed like poetry'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Cormac McCarthy's spare brutality + Toni Morrison's lyrical gravity"
              value={data.proseStyle || ''}
              onChange={e => update('proseStyle', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Forbidden Words{' '}
                <Tooltip text="Words the AI must never use. Example: 'suddenly, very, really, just, actually, literally, a single tear rolled down'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., suddenly, very, just, literally"
                value={data.forbiddenWords || ''}
                onChange={e => update('forbiddenWords', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Mandatory Motif{' '}
                <Tooltip text="A recurring symbol or image. Example: 'All metaphors must be maritime - the world seen through a sailor's eyes, even though the story is set in a desert'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Every simile must be botanical"
                value={data.mandatoryMotif || ''}
                onChange={e => update('mandatoryMotif', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== DIALOGUE & SUBTEXT ==================== */}
      <CollapsibleSection title={<><MessageSquare className="w-4 h-4 inline mr-2 text-primary" />Dialogue & Subtext Rules</>}>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              The Unspoken Sentence{' '}
              <Tooltip text="The truth that must hang between every exchange. Example: 'I know what you did, and I'm deciding whether to destroy you with it' - never said aloud, but felt in every pause.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="What is never said but always present?"
              value={data.unspokenSentence || ''}
              onChange={e => update('unspokenSentence', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              The Silence Beat{' '}
              <Tooltip text="What happens in the gap when no one speaks. Example: 'A clock ticks three times, a floorboard creaks in the next room, and both characters pretend not to notice'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="What fills the silence?"
              value={data.silenceBeat || ''}
              onChange={e => update('silenceBeat', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Dialogue Rule{' '}
              <Tooltip text="A rule that governs all conversation. Example: 'No two characters speak with the same rhythm. Every exchange must change the power balance - someone gains, someone loses'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Every conversation is a negotiation"
              value={data.dialogueRule || ''}
              onChange={e => update('dialogueRule', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* ==================== THEME & EMOTION ==================== */}
      <CollapsibleSection title={<><Palette className="w-4 h-4 inline mr-2 text-primary" />Theme & Emotional Architecture</>}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Central Theme{' '}
                <Tooltip text="One phrase that captures the story's soul. Example: 'The cost of mercy in a world that punishes kindness'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Memory as poison"
                value={data.centralTheme || ''}
                onChange={e => update('centralTheme', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Secondary Themes{' '}
                <Tooltip text="Two related themes that complicate the central one. Example: 'The burden of inheritance, the lie of legacy'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Redemption, sacrifice"
                value={data.secondaryThemes || ''}
                onChange={e => update('secondaryThemes', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Emotional Target for Reader{' '}
              <Tooltip text="What should the reader feel when they close the book? Example: 'A hollow, beautiful ache - the kind that makes you stare at the ceiling for an hour, not sad exactly, but profoundly moved'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Cold dread mixed with fierce hope"
              value={data.emotionalTarget || ''}
              onChange={e => update('emotionalTarget', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>
    </motion.div>
  );
}