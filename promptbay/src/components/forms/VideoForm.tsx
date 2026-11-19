import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '../ui/CollapsibleSection';
import Tooltip from '../ui/Tooltip';
import {
  HelpCircle, Upload, X,
  Film, Clapperboard, Camera, User, Lightbulb,
  Globe, Volume2, Palette, ShieldAlert, RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';

export interface SingleClipFormData {
  narrativeSeed: string;
  duration: string;
  pacing: string;
  mood: string;
  startState: string;
  endState: string;
  cameraMovement: string;
  movementSpeed: string;
  directionAxis: string;
  cameraAngle: string;
  rackFocus: string;
  subjectAction: string;
  microMovements: string;
  facialExpressionEvolution: string;
  physicsWeight: string;
  lightingSetup: string;
  lightingChanges: string;
  colorGrade: string;
  dynamicRange: string;
  weatherMotion: string;
  atmosphereParticles: string;
  backgroundAction: string;
  setElements: string;
  ambience: string;
  spotSounds: string;
  musicDirective: string;
  syncPoints: string;
  visualStyle: string;
  frameRate: string;
  postProcessing: string;
  negativePrompt: string;
  referenceVideo: File | null;
  referencePreview: string | null;
  tweakInstructions: string;
}

interface VideoFormProps {
  onChange: (data: Partial<SingleClipFormData>) => void;
  initialData?: Partial<SingleClipFormData>;
}

const PACING_OPTIONS = [
  'Slow, hypnotic, dreamlike',
  'Fast, jittery, strobe-cut, music video energy',
  'Natural, observational, documentary',
  'Tension-building slow push',
  'Erratic, unpredictable, fever-dream',
  'Meditative, contemplative, still',
];

const CAMERA_MOVEMENTS = [
  'Static tripod (no movement)',
  'Handheld shaky (subtle, natural)',
  'Handheld shaky (intense, documentary)',
  'Smooth dolly in (slow push)',
  'Smooth dolly out (slow reveal)',
  'Crane up (ascending)',
  'Crane down (descending)',
  'Tracking shot alongside subject',
  'Drone orbit around subject',
  'Snap zoom (sudden)',
  'Dolly zoom (Hitchcock vertigo effect)',
  'Whip pan',
  'Pedestal up/down',
  'Truck left/right',
];

const COLOR_GRADES = [
  'Kodak Portra 400 (warm, natural)',
  'Kodak Vision3 500T (cinematic, pushed)',
  'Teal and Orange (blockbuster)',
  'Desaturated, crushed blacks (bleak)',
  'Bleach bypass (high contrast, desaturated)',
  'Cross-processed (color shifts)',
  'Warm golden hour (nostalgic)',
  'Cool blue moonlight (melancholic)',
  'High saturation, vibrant (pop)',
  'Sepia tone (vintage)',
  'Black and white (high contrast)',
  'Black and white (soft, grey)',
];

const VISUAL_STYLES = [
  'Live-action photorealistic',
  'Stop-motion animation (12fps, slight jitter)',
  'Rotoscope animation (smeared motion blur)',
  'Anime cel-shaded 3D',
  'Ghibli-style 2D animation',
  'Oil painting animation',
  'Charcoal sketch animation',
  'Claymation',
  '8-bit pixel art animation',
  'Cyberpunk neon noir',
  '1980s practical effects',
  '1920s silent film (soft focus, flicker)',
];

const FRAME_RATES = [
  '24fps (cinematic)',
  '12fps (stop-motion feel)',
  '8fps (jerky, artistic)',
  '30fps (smooth video)',
  '60fps (hyper-real)',
];

export default function VideoForm({ onChange, initialData = {} }: VideoFormProps) {
  const [data, setData] = useState<Partial<SingleClipFormData>>(initialData);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);

  const update = useCallback(
    (field: keyof SingleClipFormData, value: any) => {
     setData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  useEffect(() => {
    onChange(data);
  }, [data, onChange]);

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      update('referenceVideo', file);
      const reader = new FileReader();
      reader.onload = event => setReferencePreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const clearReference = () => {
    update('referenceVideo', null);
    update('referencePreview', null);
    setReferencePreview(null);
  };

  const inputClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder:text-muted-foreground/50';
  const labelClass = 'block text-sm font-medium mb-2 text-foreground/90';
  const textareaClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px] placeholder:text-muted-foreground/50';
  const selectClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Core Narrative Seed */}
      <CollapsibleSection
        title={<><Film className="w-4 h-4 inline mr-2 text-primary" />Core Narrative Seed</>}
        defaultOpen
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Narrative Concept{' '}
              <Tooltip text="One-line concept that drives the entire clip. Example: 'A woman discovers a glowing seed in a frozen garden and plants it in her own chest, causing roots to spread beneath her skin like veins of light'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="The core story in one compelling sentence..."
              value={data.narrativeSeed || ''}
              onChange={e => update('narrativeSeed', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Duration (seconds){' '}
                <Tooltip text="AI video tools typically generate 4-16 seconds. Specify exact duration. Example: '8 seconds, seamless loop'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                type="text"
                className={inputClass}
                placeholder="e.g., 8"
                value={data.duration || ''}
                onChange={e => update('duration', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Pacing{' '}
                <Tooltip text="The rhythm and speed of the entire shot.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.pacing || ''}
                onChange={e => update('pacing', e.target.value)}
              >
                <option value="">Select pacing...</option>
                {PACING_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Mood / Tone{' '}
                <Tooltip text="One to three words. Example: 'Melancholic wonder', 'Visceral terror', 'Retro-futuristic optimism tinged with dread'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Haunting beauty"
                value={data.mood || ''}
                onChange={e => update('mood', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Shot Breakdown */}
      <CollapsibleSection
        title={<><Clapperboard className="w-4 h-4 inline mr-2 text-primary" />Shot Breakdown</>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Start State{' '}
                <Tooltip text="The exact visual at frame 0. Describe everything the viewer sees. Example: 'Black screen. A single match flares to life, illuminating a woman's face from below - she's in her 40s, a chickenpox scar on her right cheekbone, eyes hollow. The match flame reflects in her pupils.'">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={4}
                placeholder="What do we see at the very start?"
                value={data.startState || ''}
                onChange={e => update('startState', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                End State{' '}
                <Tooltip text="The exact visual at the final frame. This should complete an arc. Example: 'The match burns down to her fingers. She doesn't flinch. The flame dies, plunging the frame into near-blackness, with only the orange ember of the match tip glowing and a single wisp of smoke curling upward.'">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={4}
                placeholder="What do we see at the very end?"
                value={data.endState || ''}
                onChange={e => update('endState', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Camera & Movement */}
      <CollapsibleSection
        title={<><Camera className="w-4 h-4 inline mr-2 text-primary" />Camera & Movement (The Eye's Choreography)</>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Camera Movement Type{' '}
                <Tooltip text="How the camera moves through the scene.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.cameraMovement || ''}
                onChange={e => update('cameraMovement', e.target.value)}
              >
                <option value="">Select movement...</option>
                {CAMERA_MOVEMENTS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Movement Speed{' '}
                <Tooltip text="How fast does the camera travel? Example: 'Glacial creep - so slow it's almost imperceptible', 'Brisk tracking to match subject's stride', 'Frantic whip pan'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Slow, deliberate creep"
                value={data.movementSpeed || ''}
                onChange={e => update('movementSpeed', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Direction & Axis{' '}
                <Tooltip text="Where the camera moves relative to the subject. Example: 'Push in on subject's eyes, slowly', 'Pan right to reveal the monster that was behind them all along', 'Tilt down from the sky to the gravestone'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Push in slowly on subject's face"
                value={data.directionAxis || ''}
                onChange={e => update('directionAxis', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Camera Angle{' '}
                <Tooltip text="The emotional perspective. Example: 'Dutch tilt (unease, something is wrong)', 'Low angle (power, menace)', 'High angle (vulnerability, smallness)', 'Worm's-eye view (insignificance against the world)'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.cameraAngle || ''}
                onChange={e => update('cameraAngle', e.target.value)}
              >
                <option value="">Select angle...</option>
                <option value="Eye-level (intimacy, equality)">Eye-level (intimacy, equality)</option>
                <option value="Dutch tilt (unease, wrongness)">Dutch tilt (unease, wrongness)</option>
                <option value="Low angle (power, dominance)">Low angle (power, dominance)</option>
                <option value="High angle (vulnerability)">High angle (vulnerability)</option>
                <option value="Over-the-shoulder">Over-the-shoulder</option>
                <option value="Worm's-eye view">Worm's-eye view</option>
                <option value="Bird's-eye view (god's view)">Bird's-eye view (god's view)</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Rack Focus / Pull Focus{' '}
              <Tooltip text="What comes into or out of focus during the shot? Example: 'Start with background figure in sharp focus, subject blurred in foreground. Over 2 seconds, rack focus to subject's face, background figure dissolves into bokeh.'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Rack focus from background to subject's eyes"
              value={data.rackFocus || ''}
              onChange={e => update('rackFocus', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Subject Action */}
      <CollapsibleSection
        title={<><User className="w-4 h-4 inline mr-2 text-primary" />Subject Action & Performance (Animation Precision)</>}
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Primary Action{' '}
              <Tooltip text="What the subject does, precisely. Not 'walks' but 'trudges, left leg dragging slightly, clutching a bundle to chest with whitened knuckles, breath visible in cold air'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Describe the main action in precise detail..."
              value={data.subjectAction || ''}
              onChange={e => update('subjectAction', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Micro-Movements{' '}
              <Tooltip text="Tiny actions that sell realism. Example: 'Index finger twitches twice before the hand makes a fist. A single lock of hair blows across the mouth and sticks to dry lips. The pulse visibly throbs in the temple.'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="List the small, human movements..."
              value={data.microMovements || ''}
              onChange={e => update('microMovements', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Facial Expression Evolution{' '}
                <Tooltip text="How the face changes over the clip. Example: 'Starts with blank stare (0:00), then a slow blink (0:02), eyes widen with dawning recognition (0:04), the left lip corner twitches into a half-smile that's actually terror (0:06)'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Map the facial expression timeline..."
                value={data.facialExpressionEvolution || ''}
                onChange={e => update('facialExpressionEvolution', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Physics & Weight{' '}
                <Tooltip text="How objects and fabric respond to movement. Example: 'The heavy wool coat swings with each step, rain-soaked hem slapping against boots. Hair is wet and clings to the neck. The bag she carries has real weight - the strap digs into her shoulder, fabric pulled taut.'">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Describe weight, fabric physics, inertia..."
                value={data.physicsWeight || ''}
                onChange={e => update('physicsWeight', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Lighting & Color Evolution */}
      <CollapsibleSection
        title={<><Lightbulb className="w-4 h-4 inline mr-2 text-primary" />Lighting & Color Evolution</>}
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Lighting Setup{' '}
              <Tooltip text="Describe the initial lighting. Example: 'A single practical lamp in the corner, 60-watt bulb, warm amber light, causing shadows to dance on the opposite wall. Window behind subject shows blue twilight, creating a cool rim light on their shoulders'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Describe the lighting setup..."
              value={data.lightingSetup || ''}
              onChange={e => update('lightingSetup', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Lighting Changes Over Time{' '}
              <Tooltip text="How light evolves during the shot. Example: '0:00-3:00: Stable lamp light. 3:00: The bulb flickers once. 3:05: It flickers again, then at 3:08 the room slowly floods with red emergency light from the left hallway. By 4:00, the red dominates, the lamp struggles.'">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Map lighting changes across time..."
              value={data.lightingChanges || ''}
              onChange={e => update('lightingChanges', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Color Grade / LUT{' '}
                <Tooltip text="The overall color treatment. Example: 'Kodak Portra 400 pushed one stop - warm skin tones, slightly lifted blacks, subtle film grain'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.colorGrade || ''}
                onChange={e => update('colorGrade', e.target.value)}
              >
                <option value="">Select grade...</option>
                {COLOR_GRADES.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Dynamic Range{' '}
                <Tooltip text="How shadows and highlights behave. Example: 'Deep crushed blacks, window light blown out to pure white, subject lit with a rim light only - their face is silhouette, but we see the glint in their eyes'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Crushed blacks, blown highlights"
                value={data.dynamicRange || ''}
                onChange={e => update('dynamicRange', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Environment & Atmosphere */}
      <CollapsibleSection
        title={<><Globe className="w-4 h-4 inline mr-2 text-primary" />Environment & Atmosphere (Temporal World)</>}
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Weather with Motion{' '}
              <Tooltip text="Moving weather elements. Example: 'Snow falling sideways, large clumpy flakes driven by wind, accumulating on the subject's shoulders in real time. Each flake melts on contact with skin, leaving tiny water droplets'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="Describe weather in motion..."
              value={data.weatherMotion || ''}
              onChange={e => update('weatherMotion', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Atmosphere Particles{' '}
              <Tooltip text="Floating elements in the air. Example: 'Dust motes swirling in a shaft of light, moving slowly as if underwater. Ash floating upward from a dying fire. Pollen drifting in lazy spirals on a summer breeze'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="What floats in the air?"
              value={data.atmosphereParticles || ''}
              onChange={e => update('atmosphereParticles', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Background Action{' '}
                <Tooltip text="What happens behind the subject. Example: 'A train passes in the far background, its lighted windows streaking horizontally, while the subject stands perfectly still in the foreground - the contrast of motion and stillness'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="What moves in the background?"
                value={data.backgroundAction || ''}
                onChange={e => update('backgroundAction', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Set Elements with Behavior{' '}
                <Tooltip text="Objects in the scene that move naturally. Example: 'Curtains billowing slowly from an open window, a clock's pendulum swinging steadily, a candle flame flickering in an unfelt draft, loose papers rustling on a desk'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="What environmental elements move?"
                value={data.setElements || ''}
                onChange={e => update('setElements', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Sound Design */}
      <CollapsibleSection
        title={<><Volume2 className="w-4 h-4 inline mr-2 text-primary" />Sound Design & Audio (If Supported)</>}
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Not all AI video tools support audio generation. Include these for tools that do (like Runway Gen-3 with audio).
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Ambience{' '}
              <Tooltip text="Background atmospheric sound. Example: 'Low hum of a fluorescent light, distant thunder rumble every 30 seconds, wind whistling through a crack in the window frame, the barely audible hiss of a radiator'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="Describe the ambient soundscape..."
              value={data.ambience || ''}
              onChange={e => update('ambience', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Spot Sounds{' '}
              <Tooltip text="Specific sound effects at precise moments. Example: '0:01: A single water drop hitting metal. 0:03: A child's distant laugh, echoes. 0:05: Heartbeat, accelerating. 0:07: Glass shattering off-screen'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="List timed sound effects..."
              value={data.spotSounds || ''}
              onChange={e => update('spotSounds', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Music Directive{' '}
                <Tooltip text="Musical texture and mood. Example: 'Tape-warped solo cello, minimalist, swelling dread. A single repeated note that slowly distorts. No melody, just tension'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="Describe the music..."
                value={data.musicDirective || ''}
                onChange={e => update('musicDirective', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Sync Points{' '}
                <Tooltip text="Moments where audio and visual align precisely. Example: 'The heavy drum hit lands exactly when the match flares. The glass shatters on the beat. Silence falls exactly when the flame dies'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={2}
                placeholder="Audio-visual sync moments..."
                value={data.syncPoints || ''}
                onChange={e => update('syncPoints', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Style */}
      <CollapsibleSection
        title={<><Palette className="w-4 h-4 inline mr-2 text-primary" />Style & Visual Coherence</>}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Visual Style{' '}
                <Tooltip text="The artistic medium being emulated.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.visualStyle || ''}
                onChange={e => update('visualStyle', e.target.value)}
              >
                <option value="">Select style...</option>
                {VISUAL_STYLES.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Frame Rate{' '}
                <Tooltip text="Frames per second dramatically affects the feel. 24fps = cinematic, 12fps = stop-motion, 8fps = artistic/jerky.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.frameRate || ''}
                onChange={e => update('frameRate', e.target.value)}
              >
                <option value="">Select frame rate...</option>
                {FRAME_RATES.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Post-Processing / Film Effects{' '}
              <Tooltip text="Analog artifacts and digital effects. Example: '8mm film burn at 0:03, gate weave throughout, dust and scratches, a light leak at the 2-second mark, subtle chromatic aberration at the edges, slight vignette'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="e.g., 35mm film grain, gate weave, light leaks"
              value={data.postProcessing || ''}
              onChange={e => update('postProcessing', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Negative Prompts */}
      <CollapsibleSection
        title={<><ShieldAlert className="w-4 h-4 inline mr-2 text-primary" />Negative Prompts & Stability</>}
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Negative Prompt{' '}
              <Tooltip text="Everything you want to PREVENT. Example: 'No morphing distortion, no flickering faces, no extra fingers, no floating objects, no text, no watermarks, consistent character appearance, keep background geometry stable, no sudden style shifts, no robotic smooth motion (give natural human micro-jitter)'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={4}
              placeholder="List everything you DON'T want..."
              value={data.negativePrompt || ''}
              onChange={e => update('negativePrompt', e.target.value)}
            />
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-xs text-blue-700 dark:text-blue-400">
              Pro tip: Include "consistent character appearance throughout, no morphing, background geometry stable, natural micro-jitter" in every video negative prompt.
            </p>
          </div>
        </div>
      </CollapsibleSection>

      {/* Reference Video */}
      <CollapsibleSection
        title={<><RefreshCw className="w-4 h-4 inline mr-2 text-primary" />Reference Video & Deviation</>}
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
            {referencePreview ? (
              <div className="relative inline-block">
                <video src={referencePreview} controls className="max-h-48 rounded-lg" />
                <button
                  onClick={clearReference}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="cursor-pointer">
                <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Upload reference video</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleReferenceUpload}
                />
              </label>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Tweak Instructions{' '}
              <Tooltip text="What to keep and what to change from the reference. Example: 'Keep the camera movement and pacing, but change the subject to an elderly woman, replace the forest with a library, shift color grade from warm to cool, and add snowfall'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="What to preserve, transform, add, remove..."
              value={data.tweakInstructions || ''}
              onChange={e => update('tweakInstructions', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>
    </motion.div>
  );
}