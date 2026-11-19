import { motion } from 'framer-motion';
import { MapPin, Clock, Calendar } from 'lucide-react';

interface FlyerPreviewProps {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  eventLocation?: string;
  headline?: string;
  subhead?: string;
  bodyCopy?: string;
  callToAction?: string;
  slogan?: string;
  vibe?: string;
  dominantColor?: string;
  accentColors?: string[];
}

export default function FlyerPreview({
  eventName = '',
  eventDate = '',
  eventTime = '',
  eventLocation = '',
  headline = '',
  subhead = '',
  bodyCopy = '',
  callToAction = '',
  slogan = '',
  vibe = '',
  dominantColor = '#6366f1',
  accentColors = [],
}: FlyerPreviewProps) {
  const hasContent = eventName || headline || eventDate || eventLocation;
  const primaryColor = dominantColor || '#6366f1';
  const accentColor = accentColors?.[0] || '#f59e0b';

  return (
    <div className="sticky top-24">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Live Preview
      </div>

      <motion.div
        layout
        className="aspect-[3/4] max-w-sm mx-auto bg-white rounded-xl shadow-2xl overflow-hidden border border-border relative"
        style={{ fontFamily: 'system-ui, sans-serif' }}
      >
        {/* Flyer Content */}
        <div className="h-full flex flex-col" style={{ backgroundColor: '#ffffff' }}>
          {/* Top accent bar */}
          <div
            className="h-2 flex-shrink-0"
            style={{ backgroundColor: primaryColor }}
          />

          {/* Main content area */}
          <div className="flex-1 p-6 flex flex-col">
            {/* Vibe indicator */}
            {vibe && (
              <div className="text-center mb-4">
                <span
                  className="text-[10px] uppercase tracking-[0.2em] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor,
                  }}
                >
                  {vibe}
                </span>
              </div>
            )}

            {/* Event Name or Headline */}
            {(eventName || headline) && (
              <h2
                className="text-xl font-extrabold text-center mb-3 leading-tight"
                style={{ color: '#1a1a2e' }}
              >
                {eventName || headline}
              </h2>
            )}

            {/* Subhead */}
            {subhead && (
              <p className="text-xs text-center mb-4" style={{ color: '#6b7280' }}>
                {subhead}
              </p>
            )}

            {/* Divider */}
            {(eventDate || eventTime || eventLocation) && (
              <div className="flex items-center gap-3 my-3">
                <div className="flex-1 h-px" style={{ backgroundColor: `${primaryColor}30` }} />
                <span
                  className="text-[9px] uppercase tracking-[0.2em] font-bold"
                  style={{ color: primaryColor }}
                >
                  Details
                </span>
                <div className="flex-1 h-px" style={{ backgroundColor: `${primaryColor}30` }} />
              </div>
            )}

            {/* Event Details */}
            <div className="space-y-2.5 mb-4">
              {eventDate && (
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${primaryColor}10` }}
                  >
                    <Calendar size={14} style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#9ca3af' }}>
                      Date
                    </p>
                    <p className="text-xs font-medium" style={{ color: '#1a1a2e' }}>
                      {eventDate}
                    </p>
                  </div>
                </div>
              )}

              {eventTime && (
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${accentColor}10` }}
                  >
                    <Clock size={14} style={{ color: accentColor }} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#9ca3af' }}>
                      Time
                    </p>
                    <p className="text-xs font-medium" style={{ color: '#1a1a2e' }}>
                      {eventTime}
                    </p>
                  </div>
                </div>
              )}

              {eventLocation && (
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${primaryColor}10` }}
                  >
                    <MapPin size={14} style={{ color: primaryColor }} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: '#9ca3af' }}>
                      Location
                    </p>
                    <p className="text-xs font-medium" style={{ color: '#1a1a2e' }}>
                      {eventLocation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Body Copy */}
            {bodyCopy && (
              <p className="text-[11px] leading-relaxed mb-4" style={{ color: '#4b5563' }}>
                {bodyCopy}
              </p>
            )}

            {/* Spacer */}
            <div className="flex-1" />

            {/* Slogan */}
            {slogan && (
              <p
                className="text-center text-xs font-medium italic mb-3"
                style={{ color: accentColor }}
              >
                "{slogan}"
              </p>
            )}

            {/* CTA Button */}
            {callToAction && (
              <div className="text-center">
                <span
                  className="inline-block px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {callToAction}
                </span>
              </div>
            )}
          </div>

          {/* Bottom accent bar */}
          <div
            className="h-1 flex-shrink-0"
            style={{ backgroundColor: accentColor }}
          />
        </div>

        {/* Empty state watermark */}
        {!hasContent && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-4xl mb-2 opacity-20">📋</p>
              <p className="text-xs text-gray-400">Fill the form to see a preview</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}