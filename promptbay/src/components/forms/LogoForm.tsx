import { useState, useCallback, useEffect } from 'react';
import CollapsibleSection from '../ui/CollapsibleSection';
import Tooltip from '../ui/Tooltip';
import { HelpCircle, Palette, Shapes, Building2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface LogoFormData {
  eventName: string;
  headline: string;
  slogan: string;
  vibe: string;
  dominantColor: string;
  accentColors: string[];
  logoStyle: string;
  industryType: string;
  brandPersonality: string;
  targetAudience: string;
}

interface LogoFormProps {
  onChange: (data: Partial<LogoFormData>) => void;
  initialData?: Partial<LogoFormData>;
}

const LOGO_STYLES = [
  'Minimalist / Clean',
  'Geometric / Abstract',
  'Vintage / Retro',
  'Hand-drawn / Organic',
  'Tech / Futuristic',
  'Luxury / Elegant',
  'Playful / Whimsical',
  'Bold / Industrial',
  'Nature / Organic',
  'Monogram / Lettermark',
];

const INDUSTRY_TYPES = [
  'Technology / SaaS',
  'Creative Agency',
  'Food & Beverage',
  'Fashion & Beauty',
  'Health & Wellness',
  'Finance / Fintech',
  'Education',
  'Entertainment',
  'Real Estate',
  'Non-profit',
  'Sports & Fitness',
  'Consulting',
];

export default function LogoForm({ onChange, initialData = {} }: LogoFormProps) {
  const [data, setData] = useState<Partial<LogoFormData>>(initialData);

  const update = useCallback((field: keyof LogoFormData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  }, []);

  useEffect(() => {
    onChange(data);
  }, [data, onChange]);
  
  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";
  const labelClass = "block text-sm font-medium mb-2";
  const textareaClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 resize-y min-h-[80px]";
  const selectClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Brand Identity */}
      <CollapsibleSection
        title={<><Building2 className="w-4 h-4 inline mr-2 text-primary" />Brand Identity</>}
        defaultOpen
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Brand / Company Name{' '}
              <Tooltip text="The name that will appear in your logo. Example: 'PromptBay', 'Acme Corp', 'GreenLeaf'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass + " text-lg font-bold"}
              placeholder="Your brand name..."
              value={data.eventName || ''}
              onChange={e => update('eventName', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Tagline / Slogan{' '}
                <Tooltip text="A short phrase that captures your brand essence. Example: 'Where every prompt hits.'">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <input
                className={inputClass}
                placeholder="e.g., One shot. One kill."
                value={data.slogan || ''}
                onChange={e => update('slogan', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>
                Industry{' '}
                <Tooltip text="What industry is this logo for? Helps define the visual language.">
                  <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
                </Tooltip>
              </label>
              <select
                className={selectClass}
                value={data.industryType || ''}
                onChange={e => update('industryType', e.target.value)}
              >
                <option value="">Select industry...</option>
                {INDUSTRY_TYPES.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Brand Personality{' '}
              <Tooltip text="Describe your brand's character in a few words. Example: 'Bold, innovative, trustworthy, approachable'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Professional, modern, warm"
              value={data.brandPersonality || ''}
              onChange={e => update('brandPersonality', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>
              Target Audience{' '}
              <Tooltip text="Who is this logo speaking to? Example: 'Tech-savvy creators aged 20-40 who value precision and speed'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Creative professionals, developers, designers"
              value={data.targetAudience || ''}
              onChange={e => update('targetAudience', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Logo Style */}
      <CollapsibleSection
        title={<><Shapes className="w-4 h-4 inline mr-2 text-primary" />Logo Style</>}
        defaultOpen
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Logo Style{' '}
              <Tooltip text="The visual direction for your logo. This heavily influences the AI output.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex flex-wrap gap-2">
              {LOGO_STYLES.map(style => (
                <button
                  key={style}
                  type="button"
                  onClick={() => update('logoStyle', style)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    data.logoStyle === style
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-surface border border-border hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Vibe / Mood{' '}
              <Tooltip text="The emotional feel of your logo. Example: 'Bold and confident', 'Elegant and refined', 'Playful and energetic'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., Modern, trustworthy, innovative"
              value={data.vibe || ''}
              onChange={e => update('vibe', e.target.value)}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Colors */}
      <CollapsibleSection
        title={<><Palette className="w-4 h-4 inline mr-2 text-primary" />Color Palette</>}
      >
        <div className="space-y-4">
          <div>
            <label className={labelClass}>
              Primary Color{' '}
              <Tooltip text="The main color of your logo. Choose something that represents your brand.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                className="h-10 w-10 rounded border border-border cursor-pointer"
                value={data.dominantColor || '#1e3a5f'}
                onChange={e => update('dominantColor', e.target.value)}
              />
              <input
                className={inputClass + " flex-1"}
                placeholder="#1e3a5f or 'deep navy blue'"
                value={data.dominantColor || ''}
                onChange={e => update('dominantColor', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Accent Colors (Optional){' '}
              <Tooltip text="Secondary colors for your logo. Usually 1-2 accent colors. Example: 'Teal #0ea5e9 and Amber #f59e0b'.">
                <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help" />
              </Tooltip>
            </label>
            <input
              className={inputClass}
              placeholder="e.g., #0ea5e9, #f59e0b"
              value={data.accentColors?.join(', ') || ''}
              onChange={e => update('accentColors', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
            />
          </div>
        </div>
      </CollapsibleSection>

      {/* Additional Context */}
      <CollapsibleSection
        title={<><Sparkles className="w-4 h-4 inline mr-2 text-primary" />Additional Context</>}
      >
        <div>
          <label className={labelClass}>
            Any other details?{' '}
            <Tooltip text="Anything else the AI should know: icon preferences, symbols to include, things to avoid, competitors' logos for reference.">
              <HelpCircle className="w-4 h-4 inline text-muted-foreground cursor-help hover:text-primary transition-colors" />
            </Tooltip>
          </label>
          <textarea
            className={textareaClass}
            rows={4}
            placeholder="e.g., Include a compass or lighthouse motif. Avoid gradients. Should work well as an app icon at small sizes..."
            value={data.headline || ''}
            onChange={e => update('headline', e.target.value)}
          />
        </div>
      </CollapsibleSection>
    </motion.div>
  );
}