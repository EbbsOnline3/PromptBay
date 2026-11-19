import { motion } from 'framer-motion';

interface LogoPreviewProps {
  brandName?: string;
  tagline?: string;
  vibe?: string;
  dominantColor?: string;
  accentColors?: string[];
}

export default function LogoPreview({
  brandName = '',
  tagline = '',
  vibe = '',
  dominantColor = '#1e3a5f',
  accentColors = [],
}: LogoPreviewProps) {
  const hasContent = brandName || tagline;
  const primaryColor = dominantColor || '#1e3a5f';
  const accentColor = accentColors?.[0] || '#0ea5e9';

  return (
    <div className="sticky top-24">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Live Preview
      </div>

      <motion.div
        layout
        className="aspect-square max-w-sm mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border border-border relative"
      >
        <div className="h-full flex flex-col items-center justify-center p-10">
          {/* Logo Icon Area */}
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center mb-6"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            <div
              className="w-12 h-12 rounded-lg"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
              }}
            />
          </div>

          {/* Brand Name */}
          {brandName && (
            <h2
              className="text-xl font-bold text-center mb-1"
              style={{ color: primaryColor }}
            >
              {brandName}
            </h2>
          )}

          {/* Tagline */}
          {tagline && (
            <p
              className="text-xs text-center"
              style={{ color: '#6b7280' }}
            >
              {tagline}
            </p>
          )}

          {/* Vibe badge */}
          {vibe && (
            <span
              className="mt-4 text-[10px] uppercase tracking-[0.2em] font-semibold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: `${accentColor}15`,
                color: accentColor,
              }}
            >
              {vibe}
            </span>
          )}
        </div>

        {!hasContent && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-4xl mb-2 opacity-20">🎨</p>
              <p className="text-xs text-gray-400">Fill the form to see a preview</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}