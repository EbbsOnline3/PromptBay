import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, Image, FileText, Video, Library,
  Zap, Sparkles, ArrowRight, Copy, Check,
  ChevronRight, Star, Target, Wand2, Rocket,
  Users, Shield, Download
} from 'lucide-react';

// Sample prompt that types itself out
const SAMPLE_PROMPT = `[LOGLINE] A terminally ill hitman must protect the daughter he never knew from his former employers.
[PROTAGONIST]
Name: Marcus Cole
Age: 47
Physical: 6'1", lean, grey-streaked hair, scar through left eyebrow, walks with a slight limp (right knee, old job)
Core Fear: Dying before she knows who he really is
Major Flaw: Believes he's beyond redemption - won't even try
[ANTAGONIST]
Type: institution
Justification: The Agency cleans its own messes. Marcus is a mess.
[WORLD]
Time: Present day, November, perpetual rain
Location: Seattle > Industrial District > Abandoned cannery > The loft overlooking the killing floor
Sound: The drip of water through a rusted roof, rhythmic as a clock
[PLOT STRUCTURE]
Inciting Incident: A social worker's voicemail - "Mr. Cole, regarding your daughter Emily..."
Climax: Save himself (take the Agency's deal) OR save her (burn everything down)
[VOICE]
POV: First Person (Unreliable) - Marcus lies to himself constantly
Forbidden: suddenly, very, really, a single tear`;

const generators = [
  {
    to: '/story',
    icon: BookOpen,
    title: 'Story Generator',
    description: 'Craft narratives with deep characters, layered plots, and immersive worlds.',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    hoverBorder: 'hover:border-violet-500/40',
    stats: '40+ input fields',
  },
  {
    to: '/image',
    icon: Image,
    title: 'Image Generator',
    description: 'Build hyper-detailed visual prompts with camera, lighting, and style controls.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    hoverBorder: 'hover:border-emerald-500/40',
    stats: '35+ input fields',
  },
  {
    to: '/flyer',
    icon: FileText,
    title: 'Flyer Generator',
    description: 'Design event flyers and posters with typography and layout precision.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    hoverBorder: 'hover:border-amber-500/40',
    stats: '30+ input fields',
  },
  {
    to: '/video',
    icon: Video,
    title: 'Video Generator',
    description: 'Create cinematic sequences with continuity locks and Bible integration.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    hoverBorder: 'hover:border-rose-500/40',
    stats: 'Multi-clip support',
  },
];

const steps = [
  {
    icon: Target,
    title: 'Fill the Form',
    description: 'Every input has tooltips with examples. No guesswork — just precise, guided prompt engineering.',
  },
  {
    icon: Wand2,
    title: 'Generate Prompt',
    description: 'One click assembles all your inputs into a perfectly structured, AI-ready prompt string.',
  },
  {
    icon: Rocket,
    title: 'Copy & Create',
    description: 'Paste into any AI tool — ChatGPT, Midjourney, DALL·E, Stable Diffusion, Runway. One shot, one kill.',
  },
];

const stats = [
  { icon: Users, value: '4', label: 'Generator Types' },
  { icon: Star, value: '100+', label: 'Prompt Fields' },
  { icon: Shield, value: '∞', label: 'Continuity Bible' },
  { icon: Download, value: '1-Click', label: 'Export' },
];

export default function Home() {
  const navigate = useNavigate();
  const [typedPrompt, setTypedPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'assembled' | 'raw'>('assembled');

  // Typewriter effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= SAMPLE_PROMPT.length) {
        setTypedPrompt(SAMPLE_PROMPT.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 15);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(SAMPLE_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Mouse tracking for generator card glow
  useEffect(() => {
    const cards = document.querySelectorAll('[data-glow-card]');

    const handleMouseMove = (e: Event) => {
      const mouseEvent = e as MouseEvent;
      const card = mouseEvent.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = ((mouseEvent.clientX - rect.left) / rect.width) * 100;
      const y = ((mouseEvent.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    };

    cards.forEach(card => {
      card.addEventListener('mousemove', handleMouseMove);
    });

    return () => {
      cards.forEach(card => {
        card.removeEventListener('mousemove', handleMouseMove);
      });
    };
  }, []);

  return (
    <div className="overflow-hidden">
      {/* ==================== HERO SECTION ==================== */}
      <section className="relative max-w-7xl mx-auto px-4 pt-20 pb-16 md:pt-28 md:pb-24">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-30 animate-pulse" />
          <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-accent/20 rounded-full blur-3xl opacity-20 animate-pulse delay-1000" />
        </div>

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-6"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-[11px] sm:text-xs font-medium rounded-full border border-primary/20">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            The precision prompt engineering tool
          </span>
        </motion.div>

        {/* Hero Text */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-5xl lg:text-7xl font-extrabold text-center mb-6 tracking-tight leading-tight"
        >
          Craft Prompts That{' '}
          <span className="text-primary relative">
            Never Miss
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="absolute -bottom-1 left-0 h-1 bg-primary/30 rounded-full"
            />
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-sm sm:text-lg md:text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed"
        >
          One shot. One kill. Every prompt lethal. Stop fighting with AI — give it exactly what it needs, and watch the magic happen.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12"
        >
          <button
            onClick={() => navigate('/story')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-primary text-white rounded-xl font-semibold text-base sm:text-lg hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/20 hover:shadow-primary/30 flex items-center justify-center gap-2 group"
          >
            Start Creating
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/bible')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-surface border border-border rounded-xl font-semibold text-base sm:text-lg hover:border-primary/50 hover:text-primary transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Library className="w-4 h-4 sm:w-5 sm:h-5" />
            Open Continuity Bible
          </button>
          <button
            onClick={() => navigate('/tutorials')}
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-surface border border-border rounded-xl font-semibold text-base sm:text-lg hover:border-primary/50 hover:text-primary transition-all duration-200 flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            See Tutorials
          </button>
        </motion.div>

        {/* Generator Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-wrap justify-center gap-3"
        >
          {generators.map(gen => (
            <Link
              key={gen.to}
              to={gen.to}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${gen.bg} ${gen.border} ${gen.hoverBorder} ${gen.color} hover:scale-105`}
            >
              <gen.icon className="w-4 h-4" />
              {gen.title}
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </Link>
          ))}
        </motion.div>
      </section>

      {/* ==================== STATS BAR ==================== */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto px-4 mb-20"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-5 bg-surface border border-border rounded-xl text-center hover:border-primary/30 transition-colors duration-200"
            >
              <stat.icon className="w-5 h-5 mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ==================== GENERATOR CARDS ==================== */}
      <section className="max-w-7xl mx-auto px-4 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Choose Your Weapon</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Four precision tools for four different creative needs. Each one engineered to extract the best from any AI.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 generator-grid-700">
          {[
            {
              to: '/story',
              icon: BookOpen,
              title: 'Story Generator',
              description: 'Craft narratives with deep characters, layered plots, and immersive worlds.',
              stats: '40+ input fields',
              color: 'violet',
              colorHex: '#8b5cf6',
            },
            {
              to: '/image',
              icon: Image,
              title: 'Image Generator',
              description: 'Build hyper-detailed visual prompts with camera, lighting, and style controls.',
              stats: '35+ input fields',
              color: 'emerald',
              colorHex: '#10b981',
            },
            {
              to: '/flyer',
              icon: FileText,
              title: 'Flyer & Logo Generator',
              description: 'Design event flyers, posters, and professional logos with precision.',
              stats: '30+ input fields',
              color: 'amber',
              colorHex: '#f59e0b',
            },
            {
              to: '/video',
              icon: Video,
              title: 'Video Generator',
              description: 'Create cinematic sequences with continuity locks and Bible integration.',
              stats: 'Multi-clip support',
              color: 'rose',
              colorHex: '#f43f5e',
            },
          ].map((gen, i) => (
            <motion.div
              key={gen.to}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{ y: -6 }}
            >
              <Link
                to={gen.to}
                data-glow-card
                className="group block p-6 rounded-2xl border border-border bg-surface/50 hover:bg-surface/30 hover:backdrop-blur-xl transition-all duration-300 h-full relative overflow-hidden"
              >
                {/* Hover glow effect */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"
                  style={{
                    background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${gen.colorHex}15, transparent 40%)`,
                  }}
                />

                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: `${gen.colorHex}18` }}
                  >
                    <gen.icon
                      className="w-6 h-6"
                      style={{ color: gen.colorHex }}
                    />
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-lg mb-2 group-hover:text-foreground transition-colors">
                    {gen.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {gen.description}
                  </p>

                  {/* Stats & Arrow */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground bg-surface/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-border/50">
                      {gen.stats}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300"
                      style={{ color: gen.colorHex }}
                    />
                  </div>
                </div>

                {/* Bottom edge glow bar */}
                <div
                  className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${gen.colorHex}40, transparent)`,
                  }}
                />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ==================== SAMPLE PROMPT PREVIEW ==================== */}
      <section className="max-w-5xl mx-auto px-4 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-3">See What PromptBay Builds</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Every field you fill becomes part of a structured, AI-optimized prompt. No fluff, no guesswork.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xl"
        >
          {/* Preview Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface/50">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-xs text-muted-foreground ml-3 font-mono">story-prompt.txt</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActivePreviewTab('assembled')}
                className={`text-xs px-3 py-1 rounded-md transition-colors ${
                  activePreviewTab === 'assembled'
                    ? 'bg-primary/20 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Assembled Prompt
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary/90 transition"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Preview Content */}
          <div className="p-5 bg-background/50 group">
            <pre className="text-xs md:text-sm font-mono text-foreground/80 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto scrollbar-hide group-hover:scrollbar-default">
              {typedPrompt}
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="inline-block w-2 h-4 bg-primary ml-0.5 align-middle"
              />
            </pre>
          </div>
        </motion.div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section className="max-w-5xl mx-auto px-4 mb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-3">How It Works</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Three simple steps from blank page to lethal prompt. No prompting expertise required.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.4 }}
              className="relative p-6 rounded-2xl border border-border bg-surface/50 hover:border-primary/30 transition-colors duration-200"
            >
              {/* Step number */}
              <div className="absolute -top-3 -left-3 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                {i + 1}
              </div>

              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 mt-2">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>

              {/* Connector line (desktop only) */}
              {i < 2 && (
                <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-border">
                  <ChevronRight className="w-4 h-4 absolute -right-1 -top-1.5 text-border" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ==================== FEATURE HIGHLIGHTS ==================== */}
      <section className="max-w-7xl mx-auto px-4 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Shield,
              title: 'No More Generic Sludge',
              description: 'Every field is intentional. Every tooltip has examples. Your prompts come out structured, specific, and deadly effective.',
            },
            {
              icon: Library,
              title: 'Cinematic Continuity',
              description: 'The Continuity Bible locks character faces, locations, and props across every generation. Maya looks like Maya — always.',
            },
            {
              icon: Download,
              title: 'One-Click Export',
              description: 'Copy your assembled prompt and paste directly into ChatGPT, Midjourney, DALL·E, Stable Diffusion, or Runway.',
            },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl border border-border bg-surface/30 hover:bg-surface/50 transition-colors duration-200"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-bold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ==================== CTA BANNER ==================== */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto px-4 mb-20"
      >
        <div className="relative p-8 md:p-12 rounded-3xl bg-primary/5 border border-primary/20 overflow-hidden text-center">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Ready to Stop Fighting Your AI?
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Start building prompts that actually work. Your first lethal prompt is three clicks away.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => navigate('/story')}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-primary text-white rounded-xl font-semibold text-sm sm:text-base hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group"
              >
                <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                Start Creating Free
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/bible')}
                className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-surface border border-border rounded-xl font-semibold text-sm sm:text-base hover:border-primary/50 transition-all duration-200 text-center"
              >
                Set Up Your Bible First
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ==================== FOOTER NOTE ==================== */}
      <div className="text-center pb-8">
        <p className="text-xs text-muted-foreground">
          Built for creators who demand precision.{' '}
          <span className="text-primary font-medium">PromptBay</span> — Where every prompt hits.
        </p>
      </div>
    </div>
  );
}