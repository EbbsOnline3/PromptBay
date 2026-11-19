import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '../ui/CollapsibleSection';
import Tooltip from '../ui/Tooltip';
import {
  HelpCircle, Upload, X,
  Target, User, Globe, Camera, Palette,
  Cloud, Sliders, ImagePlus
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ImageFormData {
  // Subject & Focus
  mainSubject: string;
  action: string;
  expression: string;
  gaze: string;
  secondarySubjects: string;

  // Appearance
  ethnicity: string;
  ageSigns: string;
  bodyType: string;
  hairDescription: string;
  eyesDescription: string;
  clothingDescription: string;
  propsDescription: string;

  // Environment
  locationType: string;
  weatherAtmosphere: string;
  groundSurface: string;
  keyLight: string;
  rimLight: string;
  fillLight: string;
  colorPalette: string;
  colorHarmony: string;
  depthForeground: string;
  depthMiddleground: string;
  depthBackground: string;

  // Composition
  shotType: string;
  cameraAngle: string;
  lens: string;
  depthOfField: string;
  framing: string;
  aspectRatio: string;

  // Style
  artMedium: string;
  artMovement: string;
  artistReferences: string;
  textureEmphasis: string;
  eraOfTechnique: string;

  // Mood
  moodWords: string;
  emotionalValence: string;
  contrastDirective: string;
  colorTemperature: string;

  // Technical
  renderQuality: string[];
  negativePrompt: string;

  // Reference
  referenceImage: File | null;
  referenceImagePreview: string | null;
  tweakInstructions: string;
}

const SHOT_TYPES = [
  'Extreme Close-Up (Eyes)',
  'Medium Close-Up (Head & Shoulders)',
  'Medium Shot (Waist Up)',
  'American Shot (Mid-Thigh Up)',
  'Full Shot (Head to Toe)',
  'Wide Shot',
  'Extreme Wide Shot',
  'Aerial Oblique',
  "Worm's-Eye View",
];

const CAMERA_ANGLES = [
  'Dutch Tilt (Unease)',
  'Low Angle (Power)',
  'High Angle (Vulnerability)',
  'Eye-Level (Intimacy)',
  'Over-the-Shoulder',
  "Bird's-Eye View",
  "Worm's-Eye View",
  'Canted/Slanted',
];

const LENS_OPTIONS = [
  '35mm (Natural Intimacy)',
  '50mm (Standard Portrait)',
  '85mm (Portrait Compression)',
  '14mm Wide (Dramatic Distortion)',
  '24mm (Environmental Portrait)',
  '135mm (Compressed Distance)',
  'Tilt-Shift (Miniature Effect)',
  'Fisheye (Distorted Wide)',
];

const ASPECT_RATIOS = [
  '1:1 (Square)',
  '3:2',
  '2:3',
  '4:5',
  '5:4',
  '16:9',
  '9:16',
  '2.35:1 (Cinemascope)',
];

const ART_MEDIUMS = [
  'Oil Painting (Impasto)',
  'Oil Painting (Glazing)',
  'Charcoal Sketch',
  'Graphite Pencil',
  'Ink Wash',
  'Watercolor',
  'Digital Matte Painting',
  '3D Render (Octane)',
  '3D Render (Unreal Engine 5)',
  'Wet Plate Collodion',
  '35mm Film Photography',
  'Linocut Print',
  'Screen Print',
  'Acrylic on Canvas',
  'Gouache',
];

const ART_MOVEMENTS = [
  'Baroque (Chiaroscuro)',
  'Pre-Raphaelite',
  'Ukiyo-e',
  'Surrealism',
  'Impressionism',
  'Art Nouveau',
  'Cyberpunk',
  'Retro-wave',
  'Brutalism',
  'Ghibli Background Art',
  'Noir',
  'Renaissance',
  'Cubism',
  'Pop Art',
  'Minimalism',
];

export default function ImageForm({
  onChange,
  initialData = {},
}: {
  onChange: (data: Partial<ImageFormData>) => void;
  initialData?: Partial<ImageFormData>;
}) {
  const [data, setData] = useState<Partial<ImageFormData>>(initialData);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);

  const update = useCallback(
    (field: keyof ImageFormData, value: any) => {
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
      update('referenceImage', file);
      const reader = new FileReader();
      reader.onload = event => setReferencePreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const clearReference = () => {
    update('referenceImage', null);
    update('referenceImagePreview', null);
    setReferencePreview(null);
  };

  const toggleRenderQuality = (tag: string) => {
    const current = data.renderQuality || [];
    const updated = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
    update('renderQuality', updated);
  };

  const inputClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200';
  const labelClass = 'block text-sm font-medium mb-2';
  const textareaClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px]';
  const selectClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Subject & Focus */}
      <CollapsibleSection
        title={
          <>
            <Target className="w-4 h-4 inline mr-2 text-primary" />
            Subject & Focus
          </>
        }
        defaultOpen
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Main Subject{' '}
              <Tooltip text="Not 'a warrior'. Be specific. Example: 'A female mercenary, 40s, bone-tired, with a broken nose poorly set and a jaw wired shut on one side, wearing scavenged armor that doesn't quite fit'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Describe the main subject in vivid detail..."
              value={data.mainSubject || ''}
              onChange={e => update('mainSubject', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Action / Pose{' '}
                <Tooltip text="Specific and mid-motion. Example: 'Clenching a locket so hard the knuckles whiten, the chain cutting into her palm, a single drop of blood forming'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="What are they doing?"
                value={data.action || ''}
                onChange={e => update('action', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Expression{' '}
                <Tooltip text="Micro-emotion, not just 'sad'. Example: 'Grief masked by fury - eyes wet but jaw set, a smile that doesn't reach the eyes, a flicker of hope being crushed in real time'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Defiant exhaustion"
                value={data.expression || ''}
                onChange={e => update('expression', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Gaze Direction{' '}
                <Tooltip text="Where are they looking and why? Example: 'Looking past the viewer, locked on a distant fire, eyes unfocused - she's seeing a memory, not the present'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Down at a bloodied letter"
                value={data.gaze || ''}
                onChange={e => update('gaze', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Secondary Subjects{' '}
                <Tooltip text="Relationship to main subject, scale contrast. Example: 'A child's silhouette in the doorway behind, watching, holding a stuffed bear missing one eye'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Looming shadow behind"
                value={data.secondarySubjects || ''}
                onChange={e => update('secondarySubjects', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Character Appearance */}
      <CollapsibleSection
        title={
          <>
            <User className="w-4 h-4 inline mr-2 text-primary" />
            Character Appearance Granularity
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Ethnicity & Markers{' '}
                <Tooltip text="Specific regional phenotype. Example: 'Ashkenazi Jewish, with olive skin that tans unevenly, dark features'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., West African Yoruba"
                value={data.ethnicity || ''}
                onChange={e => update('ethnicity', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Age Signs{' '}
                <Tooltip text="Specific visible indicators. Example: 'Crow's feet depth lines, gray hair distribution at temples, sun damage on cheeks, calloused hands from rope work'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Fine lines, grey temples"
                value={data.ageSigns || ''}
                onChange={e => update('ageSigns', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Body Type{' '}
                <Tooltip text="Build and its origin. Example: 'Mesomorph with broad shoulders from years of rowing, hands that dwarf most people's, a neck thick from grappling'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Ectomorph, knobby wrists"
                value={data.bodyType || ''}
                onChange={e => update('bodyType', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Hair Description{' '}
              <Tooltip text="Not 'long black hair'. Example: 'Elbow-length black hair, unwashed for days, knotted with a crow feather caught in a tangle near the left temple, a few grey strands at the part'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="Describe hair in obsessive detail..."
              value={data.hairDescription || ''}
              onChange={e => update('hairDescription', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Eyes Detail{' '}
                <Tooltip text="Beyond color. Example: 'Dark brown almond eyes, bloodshot from lack of sleep, right eye slightly more hooded than left, iris pattern like cracked amber'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Bloodshot, one hooded"
                value={data.eyesDescription || ''}
                onChange={e => update('eyesDescription', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Clothing & Wear{' '}
                <Tooltip text="Era-specific, condition, stories in the damage. Example: 'Patched leather jerkin, hem unraveling on the left, a wine stain over the heart that was unsuccessfully scrubbed, wooden toggle buttons with one missing - replaced by a bent nail'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Faded military coat"
                value={data.clothingDescription || ''}
                onChange={e => update('clothingDescription', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Props with Backstory{' '}
              <Tooltip text="Objects that tell a story. Example: 'A compass with cracked glass permanently pointing south, a wedding ring melted on one side, a locket containing a photo faded beyond recognition'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., A pocket watch that runs backwards"
              value={data.propsDescription || ''}
              onChange={e => update('propsDescription', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Environment */}
      <CollapsibleSection
        title={
          <>
            <Globe className="w-4 h-4 inline mr-2 text-primary" />
            Environment & Setting
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Location Type{' '}
              <Tooltip text="Not 'a forest'. Example: 'A petrified forest where the trees have turned to white salt, glowing faintly under twin moons, no wind, absolute silence except for the crunch of salt underfoot'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="Describe the location..."
              value={data.locationType || ''}
              onChange={e => update('locationType', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Weather & Atmosphere{' '}
                <Tooltip text="Be specific and directional. Example: 'Driving sleet at a 45-degree angle, fog so thick it blurs outlines beyond 3 feet, the air heavy with ozone from a coming storm'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Dust motes in a sunbeam"
                value={data.weatherAtmosphere || ''}
                onChange={e => update('weatherAtmosphere', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Ground/Floor Surface{' '}
                <Tooltip text="What's underfoot tells the story. Example: 'Cracked clay tiles with moss in the cracks, blood-spattered marble that's been poorly mopped, wet cobblestones reflecting neon signs'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Worn parquet with a path"
                value={data.groundSurface || ''}
                onChange={e => update('groundSurface', e.target.value)}
              />
            </div>
          </div>

          {/* Lighting */}
          <div className="p-4 border border-border rounded-lg bg-surface/30">
            <h4 className="font-semibold mb-3 text-sm">Lighting Setup (Crucial)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>
                  Key Light{' '}
                  <Tooltip text="Main light source. Example: 'A single oil lamp on a rickety table, casting warm amber light and long dancing shadows'.">
                    <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                  </Tooltip>
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g., Oil lamp, warm amber"
                  value={data.keyLight || ''}
                  onChange={e => update('keyLight', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>
                  Rim Light{' '}
                  <Tooltip text="Backlight that separates subject from background. Example: 'Dying sun rim-lighting the figure from behind, creating a golden halo on hair and shoulders'.">
                    <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                  </Tooltip>
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g., Moonlight edge glow"
                  value={data.rimLight || ''}
                  onChange={e => update('rimLight', e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>
                  Fill Light{' '}
                  <Tooltip text="Softens shadows. Example: 'Soft bounce light from snow outside the window, cool blue tint, filling shadows without eliminating them'.">
                    <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                  </Tooltip>
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g., Cool ambient skylight"
                  value={data.fillLight || ''}
                  onChange={e => update('fillLight', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Color Palette{' '}
                <Tooltip text="Specific colors with purpose. Example: 'Burnt umber, verdigris, ochre, and a single slash of crimson - a palette of earth and rust with one wound of color'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Teal, rust, and bone white"
                value={data.colorPalette || ''}
                onChange={e => update('colorPalette', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Color Harmony{' '}
                <Tooltip text="How colors relate. Example: 'Split-complementary orange/blue with teal shadows - warm skin tones against cold environment'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Analogous teal and green"
                value={data.colorHarmony || ''}
                onChange={e => update('colorHarmony', e.target.value)}
              />
            </div>
          </div>

          {/* Depth Layers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Foreground Element{' '}
                <Tooltip text="Creates depth. Example: 'A barred window frame, slightly out of focus, the rust on the bars catching the light'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Blurred door frame"
                value={data.depthForeground || ''}
                onChange={e => update('depthForeground', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Middleground Action{' '}
                <Tooltip text="The main subject and immediate surroundings.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Subject at table"
                value={data.depthMiddleground || ''}
                onChange={e => update('depthMiddleground', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Background Suggestion{' '}
                <Tooltip text="Implies a larger world. Example: 'A distant citadel on a needle of rock, so far it might be a mirage, wreathed in clouds'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Distant mountains"
                value={data.depthBackground || ''}
                onChange={e => update('depthBackground', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Composition & Camera */}
      <CollapsibleSection
        title={
          <>
            <Camera className="w-4 h-4 inline mr-2 text-primary" />
            Composition & Camera
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Shot Type{' '}
                <Tooltip text="How much of the subject and environment we see.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.shotType || ''}
                onChange={e => update('shotType', e.target.value)}
              >
                <option value="">Select shot type...</option>
                {SHOT_TYPES.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Camera Angle{' '}
                <Tooltip text="The emotional power of the shot.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.cameraAngle || ''}
                onChange={e => update('cameraAngle', e.target.value)}
              >
                <option value="">Select angle...</option>
                {CAMERA_ANGLES.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Lens{' '}
                <Tooltip text="Focal length affects distortion and intimacy.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.lens || ''}
                onChange={e => update('lens', e.target.value)}
              >
                <option value="">Select lens...</option>
                {LENS_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Depth of Field{' '}
                <Tooltip text="What's in focus? Shallow = dreamy, deep = everything sharp.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.depthOfField || ''}
                onChange={e => update('depthOfField', e.target.value)}
              >
                <option value="">Select DOF...</option>
                <option value="Shallow f/1.4 - dreamy bokeh">Shallow f/1.4 (Dreamy Bokeh)</option>
                <option value="Medium f/2.8 - mild blur">Medium f/2.8 (Mild Blur)</option>
                <option value="Medium f/5.6 - moderate">Medium f/5.6 (Moderate)</option>
                <option value="Deep f/11 - most in focus">Deep f/11 (Most in Focus)</option>
                <option value="Deep f/16 - everything sharp">Deep f/16 (Everything Sharp)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Framing{' '}
                <Tooltip text="Composition rule. Example: 'Rule of thirds, subject on left intersection, negative space to the right for text or title'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.framing || ''}
                onChange={e => update('framing', e.target.value)}
              >
                <option value="">Select framing...</option>
                <option value="Rule of Thirds">Rule of Thirds</option>
                <option value="Centered Symmetry">Centered Symmetry</option>
                <option value="Leading Lines">Leading Lines</option>
                <option value="Golden Ratio">Golden Ratio</option>
                <option value="Frame Within a Frame">Frame Within a Frame</option>
                <option value="Diagonal Composition">Diagonal Composition</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Aspect Ratio{' '}
              <Tooltip text="Always specify. Affects composition dramatically.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <select
              className={selectClass}
              value={data.aspectRatio || ''}
              onChange={e => update('aspectRatio', e.target.value)}
            >
              <option value="">Select aspect ratio...</option>
              {ASPECT_RATIOS.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CollapsibleSection>

      {/* Style & Medium */}
      <CollapsibleSection
        title={
          <>
            <Palette className="w-4 h-4 inline mr-2 text-primary" />
            Style, Medium & Artistic References
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Art Medium{' '}
                <Tooltip text="The physical or digital medium being emulated.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.artMedium || ''}
                onChange={e => update('artMedium', e.target.value)}
              >
                <option value="">Select medium...</option>
                {ART_MEDIUMS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Art Movement/Style{' '}
                <Tooltip text="The artistic tradition to draw from.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.artMovement || ''}
                onChange={e => update('artMovement', e.target.value)}
              >
                <option value="">Select style...</option>
                {ART_MOVEMENTS.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Artist References{' '}
              <Tooltip text="Blend of artist styles. Example: 'Studio Ghibli background art style + Zdzisław Beksiński's texture + Caravaggio's lighting'. Use artist names if platform policy allows.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Greg Rutkowski + James Gurney"
              value={data.artistReferences || ''}
              onChange={e => update('artistReferences', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Texture Emphasis{' '}
                <Tooltip text="Surface quality. Example: 'Grainy film stock pushed 2 stops, visible canvas weave, rough paper tooth'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Heavy film grain, rough canvas"
                value={data.textureEmphasis || ''}
                onChange={e => update('textureEmphasis', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Era of Technique{' '}
                <Tooltip text="Time period of the visual style. Example: '1920s silent film soft focus', '1980s practical effects prosthetics', '1990s anime cel shading'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 1970s dark fantasy illustration"
                value={data.eraOfTechnique || ''}
                onChange={e => update('eraOfTechnique', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Mood & Tone */}
      <CollapsibleSection
        title={
          <>
            <Cloud className="w-4 h-4 inline mr-2 text-primary" />
            Mood, Tone & Emotional Register
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Mood Words{' '}
              <Tooltip text="Stack them for intensity. Example: 'Foreboding, elegiac, feverish, serene but crushing loneliness'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Melancholic, haunting, hopeful"
              value={data.moodWords || ''}
              onChange={e => update('moodWords', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Emotional Valence{' '}
              <Tooltip text="Not just 'sad'. Example: 'The particular sadness of an empty railway station at dusk in autumn, when the last train has left and no one is coming'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="Describe the exact emotional flavor..."
              value={data.emotionalValence || ''}
              onChange={e => update('emotionalValence', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Contrast Directive{' '}
                <Tooltip text="Two opposing forces. Example: 'Beauty in decay - delicate flowers growing through cracked concrete, violence in stillness - a perfectly set table with one chair overturned'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Hope bleeding through grime"
                value={data.contrastDirective || ''}
                onChange={e => update('contrastDirective', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Color Temperature{' '}
                <Tooltip text="Kelvin range or feel. Example: 'Warm amber and honey tones, with a cool cyan shadow spill from a window out of frame'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 5500K daylight + 3200K tungsten spill"
                value={data.colorTemperature || ''}
                onChange={e => update('colorTemperature', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Technical Quality */}
      <CollapsibleSection
        title={
          <>
            <Sliders className="w-4 h-4 inline mr-2 text-primary" />
            Technical & Render Quality
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Render Quality Tags{' '}
              <Tooltip text="These boost technical quality. Select all that apply.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                '8k resolution',
                'Hyperdetailed',
                'Sharp focus',
                'Photorealistic',
                'Subsurface scattering',
                'Volumetric lighting',
                'Ray tracing',
                'Global illumination',
                'Ambient occlusion',
                'High dynamic range',
                'Cinematic lighting',
                'Award-winning photography',
              ].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleRenderQuality(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    (data.renderQuality || []).includes(tag)
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-surface border border-border hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Negative Prompt{' '}
              <Tooltip text="Everything you DON'T want. Example: 'blur, soft edges, extra limbs, disfigured face, text, watermark, plastic skin, oversaturated, symmetrical face, modern clothing on historical figure, cliché lens flare, overexposed sky'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={3}
              placeholder="e.g., No blur, no plastic skin, no extra limbs..."
              value={data.negativePrompt || ''}
              onChange={e => update('negativePrompt', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Reference Image */}
      <CollapsibleSection
        title={
          <>
            <ImagePlus className="w-4 h-4 inline mr-2 text-primary" />
            Reference Image & Tweak
          </>
        }
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
            {referencePreview ? (
              <div className="relative inline-block">
                <img src={referencePreview} alt="Reference preview" className="max-h-48 rounded-lg" />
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
                <span className="text-sm text-muted-foreground">Upload reference image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleReferenceUpload}
                />
              </label>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Tweak Instructions{' '}
              <Tooltip text="What to preserve and what to change from the reference. Example: 'Keep the composition and lighting, but change the character to a young boy, replace the forest background with a library, and shift the color palette to warm earth tones'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={4}
              placeholder="What to keep, what to change, what to add, what to remove..."
              value={data.tweakInstructions || ''}
              onChange={e => update('tweakInstructions', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>
    </motion.div>
  );
}