import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '../ui/CollapsibleSection';
import Tooltip from '../ui/Tooltip';
import {
  HelpCircle, Upload, X, Plus, Trash2,
  FileText, Layout, Type, Palette, FileEdit, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FlyerFormData {
  // Event Identity
  eventName: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  vibe: string;
  targetAudience: string;

  // Layout
  orientation: string;
  gridStructure: string;
  focalHierarchy: string[];
  whiteSpace: number;
  borderTreatment: string;

  // Typography
  headingFont: string;
  headingTracking: string;
  subheadingFont: string;
  bodyFont: string;
  fontSizeHeading: string;
  fontSizeSubheading: string;
  fontSizeBody: string;
  typographyEffects: string[];
  specialTypography: string;

  // Color
  dominantColor: string;
  accentColors: string[];
  gradientStyle: string;
  paperTexture: string;

  // Imagery
  primaryImage: string;
  imageTreatment: string;
  secondaryGraphics: string;
  logoPlacement: string;
  qrCode: string;

  // Content
  headline: string;
  subhead: string;
  bodyCopy: string;
  callToAction: string;
  legalLine: string;
  slogan: string;

  // Reference
  referenceFlyer: File | null;
  referenceFlyerPreview: string | null;
  preserveElements: string;
  transformElements: string;
  addElements: string;
  removeElements: string;
  deviationPercentage: number;
}

export default function FlyerForm({
  onChange,
  initialData = {},
}: {
  onChange: (data: Partial<FlyerFormData>) => void;
  initialData?: Partial<FlyerFormData>;
}) {
  const [data, setData] = useState<Partial<FlyerFormData>>(initialData);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);

  const update = useCallback(
    (field: keyof FlyerFormData, value: any) => {
      setData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  useEffect(() => {
    onChange(data);
  }, [data, onChange]);

  const addFocalPoint = () => {
    const current = data.focalHierarchy || [];
    update('focalHierarchy', [...current, '']);
  };

  const updateFocalPoint = (index: number, value: string) => {
    const current = [...(data.focalHierarchy || [])];
    current[index] = value;
    update('focalHierarchy', current);
  };

  const removeFocalPoint = (index: number) => {
    update(
      'focalHierarchy',
      (data.focalHierarchy || []).filter((_, i) => i !== index)
    );
  };

  const addAccentColor = () => {
    update('accentColors', [...(data.accentColors || []), '#000000']);
  };

  const updateAccentColor = (index: number, value: string) => {
    const current = [...(data.accentColors || [])];
    current[index] = value;
    update('accentColors', current);
  };

  const removeAccentColor = (index: number) => {
    update(
      'accentColors',
      (data.accentColors || []).filter((_, i) => i !== index)
    );
  };

  const toggleTypographyEffect = (effect: string) => {
    const current = data.typographyEffects || [];
    const updated = current.includes(effect) ? current.filter(e => e !== effect) : [...current, effect];
    update('typographyEffects', updated);
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      update('referenceFlyer', file);
      const reader = new FileReader();
      reader.onload = event => setReferencePreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const clearReference = () => {
    update('referenceFlyer', null);
    update('referenceFlyerPreview', null);
    setReferencePreview(null);
  };

  const inputClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200';
  const labelClass = 'block text-sm font-medium mb-2';
  const textareaClass =
    'w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Event Identity */}
      <CollapsibleSection
        title={
          <>
            <FileText className="w-4 h-4 inline mr-2 text-primary" />
            Event Identity
          </>
        }
        defaultOpen
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Event Name{' '}
                <Tooltip text="The full name of the event. Example: 'Rally for Change 2026 - A New Dawn for Our District'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Event name..."
                value={data.eventName || ''}
                onChange={e => update('eventName', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Vibe (One Word){' '}
                <Tooltip text="The emotional core in a single word. Example: 'Militant optimism', 'Haunted elegance', 'Fever-pitch urgency', 'Chill backyard nostalgia'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Urgent Hope"
                value={data.vibe || ''}
                onChange={e => update('vibe', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Date{' '}
                <Tooltip text="Exact date including year. Example: 'Thursday, October 15th, 2026'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Oct 15, 2026"
                value={data.eventDate || ''}
                onChange={e => update('eventDate', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Time{' '}
                <Tooltip text="Start time (and end time if relevant). Example: '7:00 PM - Doors open at 6:30'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., 7:00 PM"
                value={data.eventTime || ''}
                onChange={e => update('eventTime', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Location{' '}
                <Tooltip text="Venue name and address. Example: 'Grand Plaza Hotel, 451 King Street, Downtown'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="Venue & address..."
                value={data.eventLocation || ''}
                onChange={e => update('eventLocation', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Target Audience Persona{' '}
              <Tooltip text="Who are you speaking to? Example: 'A 45-year-old suburban voter who feels unheard, drives a 10-year-old sedan, reads local news on their phone during lunch'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={2}
              placeholder="Describe your ideal viewer..."
              value={data.targetAudience || ''}
              onChange={e => update('targetAudience', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Layout & Composition */}
      <CollapsibleSection
        title={
          <>
            <Layout className="w-4 h-4 inline mr-2 text-primary" />
            Layout & Composition
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Orientation{' '}
                <Tooltip text="Portrait for posters, landscape for digital banners, square for Instagram.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.orientation || ''}
                onChange={e => update('orientation', e.target.value)}
              >
                <option value="">Select...</option>
                <option value="Portrait (A4/Letter)">Portrait (A4/Letter)</option>
                <option value="Landscape (16:9)">Landscape (16:9)</option>
                <option value="Square (1:1)">Square (1:1)</option>
                <option value="Story (9:16)">Story (9:16)</option>
                <option value="A3 Poster">A3 Poster</option>
                <option value="US Letter">US Letter</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Grid Structure{' '}
                <Tooltip text="How information is organized. Example: 'Symmetric centre-axis' for formal, 'Asymmetric rule-of-thirds' for dynamic, 'Dynamic diagonal split' for energy.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.gridStructure || ''}
                onChange={e => update('gridStructure', e.target.value)}
              >
                <option value="">Select...</option>
                <option value="Symmetric Centre-Axis">Symmetric Centre-Axis</option>
                <option value="Asymmetric Rule-of-Thirds">Asymmetric Rule-of-Thirds</option>
                <option value="Dynamic Diagonal Split">Dynamic Diagonal Split</option>
                <option value="Full-Bleed Photo with Overlay">Full-Bleed Photo with Overlay</option>
                <option value="Z-Pattern Reading Path">Z-Pattern Reading Path</option>
                <option value="Modular Grid">Modular Grid</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Border Treatment{' '}
                <Tooltip text="Frame or no frame? Example: 'Thick rule border in accent color', 'Distressed ink edge', 'Perforated coupon tear-off at bottom'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.borderTreatment || ''}
                onChange={e => update('borderTreatment', e.target.value)}
              >
                <option value="">Select...</option>
                <option value="None">None</option>
                <option value="Thick Rule Border">Thick Rule Border</option>
                <option value="Distressed Ink Edge">Distressed Ink Edge</option>
                <option value="Perforated Tear-Off">Perforated Tear-Off</option>
                <option value="Double Line">Double Line</option>
                <option value="Decorative Corner Ornaments">Decorative Corner Ornaments</option>
              </select>
            </div>
          </div>

          {/* Focal Hierarchy */}
          <div>
            <label className={labelClass}>
              Focal Hierarchy (Eye Path){' '}
              <Tooltip text="Order what the eye sees: 1st, 2nd, 3rd, etc. Example: '1st: Candidate's raised fist (image), 2nd: Event name in giant condensed font, 3rd: Date in contrasting color bar, 4th: QR code at bottom right'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <div className="space-y-2">
              <AnimatePresence>
                {(data.focalHierarchy || []).map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-2"
                  >
                    <span className="text-xs font-bold text-primary w-8">
                      {index + 1}
                      {index === 0 ? 'st' : index === 1 ? 'nd' : index === 2 ? 'rd' : 'th'}
                    </span>
                    <input
                      className={inputClass + ' flex-1'}
                      placeholder={`What the eye sees ${index + 1}${index === 0 ? 'st' : index === 1 ? 'nd' : index === 2 ? 'rd' : 'th'}...`}
                      value={item}
                      onChange={e => updateFocalPoint(index, e.target.value)}
                    />
                    <button
                      onClick={() => removeFocalPoint(index)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button
                onClick={addFocalPoint}
                className="flex items-center gap-2 text-primary text-sm hover:underline"
              >
                <Plus size={14} /> Add focal point
              </button>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              White Space Amount{' '}
              <Tooltip text="Generous breathing room vs. crammed punk-zine density. Slider: 0 = dense, 100 = airy.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Dense</span>
              <input
                type="range"
                min="0"
                max="100"
                value={data.whiteSpace ?? 50}
                onChange={e => update('whiteSpace', parseInt(e.target.value))}
                className="flex-1 h-2 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs text-muted-foreground">Airy</span>
              <span className="text-sm font-medium w-10 text-center">{data.whiteSpace ?? 50}%</span>
            </div>
          </div>
        </div>
      </CollapsibleSection>

      {/* Typography */}
      <CollapsibleSection
        title={
          <>
            <Type className="w-4 h-4 inline mr-2 text-primary" />
            Typography - The Voice
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Heading Font{' '}
                <Tooltip text="Specify foundry or describe the style. Example: 'A bold, squarish sans-serif like Bebas Neue, tightly tracked, all caps'. Or: 'Monospaced typewriter font with a broken R, red ink ribbon texture'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Bebas Neue, bold, all caps"
                value={data.headingFont || ''}
                onChange={e => update('headingFont', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Heading Tracking/Kerning{' '}
                <Tooltip text="Letter spacing. Example: 'Tight tracking (-25) to feel urgent and compressed', 'Wide tracking (100) for elegance and breath'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Tight (-25), urgent"
                value={data.headingTracking || ''}
                onChange={e => update('headingTracking', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Subheading Font{' '}
                <Tooltip text="Should contrast with heading. Example: 'Delicate italic serif (like Playfair Display) paired with brutal headline sans-serif'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Playfair Display, italic"
                value={data.subheadingFont || ''}
                onChange={e => update('subheadingFont', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Body Copy Font{' '}
                <Tooltip text="Legible but with character. Example: 'Humanist sans-serif (like Source Sans Pro), 10pt, generous leading'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Source Sans Pro, 10pt"
                value={data.bodyFont || ''}
                onChange={e => update('bodyFont', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Heading Size (pt){' '}
                <Tooltip text="The dominant text size. Example: '120pt for massive impact on A3 poster'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g., 120"
                value={data.fontSizeHeading || ''}
                onChange={e => update('fontSizeHeading', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Subheading Size (pt){' '}
                <Tooltip text="Secondary text size. Example: '36pt'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g., 36"
                value={data.fontSizeSubheading || ''}
                onChange={e => update('fontSizeSubheading', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Body Size (pt){' '}
                <Tooltip text="Legible at reading distance. Example: '10pt for flyer, 14pt for poster'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                type="number"
                className={inputClass}
                placeholder="e.g., 10"
                value={data.fontSizeBody || ''}
                onChange={e => update('fontSizeBody', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Typography Effects{' '}
              <Tooltip text="Visual treatments on text. Select all that apply.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                'Outline only',
                'Gradient fill',
                'Halftone dot texture',
                'Drop shadow (2px offset)',
                'Inner glow',
                'Warped (flag wave)',
                'Warped (arch)',
                'Strikethrough',
                'Handwritten annotation in red',
                '3D extrusion',
                'Neon glow',
                'Distressed/grunge',
              ].map(effect => (
                <button
                  key={effect}
                  type="button"
                  onClick={() => toggleTypographyEffect(effect)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    (data.typographyEffects || []).includes(effect)
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-surface border border-border hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {effect}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Special Typographic Moment{' '}
              <Tooltip text="One word or element that breaks the rules. Example: 'A single cursive word 'hope' in an otherwise blocky political poster', 'A strikethrough on the old price with the new price in red'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., The word 'FREE' in handwritten script"
              value={data.specialTypography || ''}
              onChange={e => update('specialTypography', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Color Palette */}
      <CollapsibleSection
        title={
          <>
            <Palette className="w-4 h-4 inline mr-2 text-primary" />
            Color Palette & Texture
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Dominant Color{' '}
                <Tooltip text="The background canvas color. Example: 'Bleeding red (#CC0000) for urgency', 'Cream paper (#F5F0E8) for vintage feel', 'Night black (#0A0A0A) for elegance'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  className="h-10 w-10 rounded border border-border cursor-pointer"
                  value={data.dominantColor || '#6366f1'}
                  onChange={e => update('dominantColor', e.target.value)}
                />
                <input
                  className={inputClass + ' flex-1'}
                  placeholder="#6366f1 or 'bleeding red'"
                  value={data.dominantColor || ''}
                  onChange={e => update('dominantColor', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>
                Gradient Style{' '}
                <Tooltip text="Smooth transition or stark? Example: 'Subtle grunge radial gradient darkening edges', 'Stark two-tone risograph misregistration (fluorescent pink + sunflower yellow)'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={inputClass}
                value={data.gradientStyle || ''}
                onChange={e => update('gradientStyle', e.target.value)}
              >
                <option value="">Select...</option>
                <option value="None - Flat Color">None - Flat Color</option>
                <option value="Subtle Radial Gradient">Subtle Radial Gradient</option>
                <option value="Linear Gradient (Top to Bottom)">Linear Gradient (Top to Bottom)</option>
                <option value="Two-Tone Riso (Misregistration)">Two-Tone Riso (Misregistration)</option>
                <option value="Grunge Gradient">Grunge Gradient</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Accent Colors (Max 3){' '}
              <Tooltip text="Assign each accent a specific role. Example: 'Cyan for all headings, safety orange for the date box, white for body text'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="space-y-2">
              {(data.accentColors || []).map((color, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-8 w-8 rounded border border-border cursor-pointer"
                    value={color}
                    onChange={e => updateAccentColor(index, e.target.value)}
                  />
                  <input
                    className={inputClass + ' flex-1'}
                    placeholder={`Accent ${index + 1} - e.g., #FF6B35 or 'safety orange'`}
                    value={color}
                    onChange={e => updateAccentColor(index, e.target.value)}
                  />
                  <button
                    onClick={() => removeAccentColor(index)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {(data.accentColors || []).length < 3 && (
                <button
                  onClick={addAccentColor}
                  className="flex items-center gap-2 text-primary text-sm hover:underline"
                >
                  <Plus size={14} /> Add accent color
                </button>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Paper Texture / Stock{' '}
              <Tooltip text="The material feel. Example: 'Uncoated rough pulp - feels like a community newsletter', 'Glossy coated for high-end event', 'Kraft paper color peeking through', 'Holographic foil spots', 'Newsprint halftone with high contrast'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <select
              className={inputClass}
              value={data.paperTexture || ''}
              onChange={e => update('paperTexture', e.target.value)}
            >
              <option value="">Select...</option>
              <option value="Uncoated Rough Pulp">Uncoated Rough Pulp</option>
              <option value="Glossy Coated">Glossy Coated</option>
              <option value="Kraft Paper">Kraft Paper</option>
              <option value="Holographic Foil Accents">Holographic Foil Accents</option>
              <option value="Newsprint Halftone">Newsprint Halftone</option>
              <option value="Photocopied Zine (High Contrast)">Photocopied Zine (High Contrast)</option>
              <option value="Matte Finish">Matte Finish</option>
            </select>
          </div>
        </div>
      </CollapsibleSection>

      {/* Content Cards */}
      <CollapsibleSection
        title={
          <>
            <FileEdit className="w-4 h-4 inline mr-2 text-primary" />
            Content Cards - Exact Text
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Headline{' '}
              <Tooltip text="The biggest, boldest text. Example: 'VOTE FOR CHANGE' or 'LIVE AT THE FILLMORE'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass + ' text-lg font-bold'}
              placeholder="MAIN HEADLINE..."
              value={data.headline || ''}
              onChange={e => update('headline', e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>
              Subhead / Tagline{' '}
              <Tooltip text="Secondary text that clarifies. Example: 'A leader who actually listens' or 'An evening of jazz and redemption'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="Supporting subhead..."
              value={data.subhead || ''}
              onChange={e => update('subhead', e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass}>
              Body Copy{' '}
              <Tooltip text="Details, bullet points, description. Keep concise. Example: '• Meet the candidate • Q&A session • Free refreshments • Childcare provided'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <textarea
              className={textareaClass}
              rows={4}
              placeholder="Event details, bullet points..."
              value={data.bodyCopy || ''}
              onChange={e => update('bodyCopy', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Call to Action{' '}
                <Tooltip text="What do you want them to DO? Example: 'Vote Early. Bring your ID.', 'Scan to Donate.', 'Free Entry – Doors 7PM.', 'RSVP Now – Limited Seats'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass + ' font-semibold'}
                placeholder="e.g., REGISTER NOW - FREE"
                value={data.callToAction || ''}
                onChange={e => update('callToAction', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Slogan / Motto{' '}
                <Tooltip text="A memorable short phrase. Example: 'A leader who listens.', 'Taste the Rebellion.', 'Your voice. Your vote. Your future.'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., Together We Rise"
                value={data.slogan || ''}
                onChange={e => update('slogan', e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>
              Legal / Caveat Line{' '}
              <Tooltip text="Fine print. Example: 'Paid for by Citizens for Change PAC.', 'Tickets non-refundable.', 'Must be 21+ with valid ID.'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass + ' text-xs'}
              placeholder="e.g., Paid for by..."
              value={data.legalLine || ''}
              onChange={e => update('legalLine', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Reference Flyer */}
      <CollapsibleSection
        title={
          <>
            <RefreshCw className="w-4 h-4 inline mr-2 text-primary" />
            Reference Flyer & Tweak
          </>
        }
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
            {referencePreview ? (
              <div className="relative inline-block">
                <img src={referencePreview} alt="Reference" className="max-h-48 rounded-lg" />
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
                <span className="text-sm text-muted-foreground">Upload reference flyer</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleReferenceUpload}
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                What to PRESERVE{' '}
                <Tooltip text="Elements from the reference that must stay. Example: 'The diagonal cut across the top, the exact placement of the QR code, the font used for the slogan'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Keep: layout grid, QR position..."
                value={data.preserveElements || ''}
                onChange={e => update('preserveElements', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                What to TRANSFORM{' '}
                <Tooltip text="Elements to change. Example: 'Change background from red to deep indigo, replace serif headline with brutalist bold sans, substitute central photo with line-art illustration'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Change: colors, fonts, imagery..."
                value={data.transformElements || ''}
                onChange={e => update('transformElements', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                What to ADD{' '}
                <Tooltip text="New elements not in the reference. Example: 'A stamp-like date circle overlapping the headline, a weathered paper texture overlay, sponsor logo bottom right'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Add: new elements..."
                value={data.addElements || ''}
                onChange={e => update('addElements', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                What to REMOVE{' '}
                <Tooltip text="Elements to delete. Example: 'The sponsor logos at the bottom, the border, the second photo, the faded background pattern'.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <textarea
                className={textareaClass}
                rows={3}
                placeholder="Remove: sponsor logos, border..."
                value={data.removeElements || ''}
                onChange={e => update('removeElements', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Degree of Deviation{' '}
              <Tooltip text="How much to change vs preserve. Example: 'Keep 60% of the original layout grid, mutate 40% - new colors, new image, new headline font'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">Identical</span>
              <input
                type="range"
                min="0"
                max="100"
                value={data.deviationPercentage ?? 40}
                onChange={e => update('deviationPercentage', parseInt(e.target.value))}
                className="flex-1 h-2 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs text-muted-foreground">Completely New</span>
              <span className="text-sm font-medium w-10 text-center">
                {data.deviationPercentage ?? 40}%
              </span>
            </div>
          </div>
        </div>
      </CollapsibleSection>
    </motion.div>
  );
}