import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  maxWidth?: string;
}

export default function Tooltip({
  text,
  children,
  position = 'top',
  maxWidth = '280px',
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const showTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const scrollLeft = window.scrollX;
    const gap = 8;

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = rect.top + scrollTop - gap;
        left = rect.left + scrollLeft + rect.width / 2;
        break;
      case 'bottom':
        top = rect.bottom + scrollTop + gap;
        left = rect.left + scrollLeft + rect.width / 2;
        break;
      case 'left':
        top = rect.top + scrollTop + rect.height / 2;
        left = rect.left + scrollLeft - gap;
        break;
      case 'right':
        top = rect.top + scrollTop + rect.height / 2;
        left = rect.right + scrollLeft + gap;
        break;
    }

    setTooltipPosition({ top, left });
  };

  const handleShow = () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    showTimeout.current = setTimeout(() => {
      calculatePosition();
      setVisible(true);
    }, 300); // 300ms delay before showing
  };

  const handleHide = () => {
    if (showTimeout.current) clearTimeout(showTimeout.current);
    hideTimeout.current = setTimeout(() => {
      setVisible(false);
    }, 100); // 100ms delay before hiding
  };

  // Recalculate position on scroll/resize when visible
  useEffect(() => {
    if (visible) {
      const handleUpdate = () => calculatePosition();
      window.addEventListener('scroll', handleUpdate, true);
      window.addEventListener('resize', handleUpdate);
      return () => {
        window.removeEventListener('scroll', handleUpdate, true);
        window.removeEventListener('resize', handleUpdate);
      };
    }
  }, [visible]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (showTimeout.current) clearTimeout(showTimeout.current);
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
    };
  }, []);

  const getTransformOrigin = () => {
    switch (position) {
      case 'top': return 'bottom center';
      case 'bottom': return 'top center';
      case 'left': return 'right center';
      case 'right': return 'left center';
    }
  };

  const getInitialAnimation = () => {
    switch (position) {
      case 'top': return { opacity: 0, y: 8, scale: 0.96 };
      case 'bottom': return { opacity: 0, y: -8, scale: 0.96 };
      case 'left': return { opacity: 0, x: 8, scale: 0.96 };
      case 'right': return { opacity: 0, x: -8, scale: 0.96 };
    }
  };

  const getTranslateClass = () => {
    switch (position) {
      case 'top': return '-translate-x-1/2 -translate-y-full';
      case 'bottom': return '-translate-x-1/2';
      case 'left': return '-translate-x-full -translate-y-1/2';
      case 'right': return '-translate-y-1/2';
    }
  };

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex items-center cursor-help"
        onMouseEnter={handleShow}
        onMouseLeave={handleHide}
        onFocus={handleShow}
        onBlur={handleHide}
      >
        {children}
      </span>

      {typeof window !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {visible && (
              <motion.div
                initial={getInitialAnimation()}
                animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                exit={getInitialAnimation()}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  top: tooltipPosition.top,
                  left: tooltipPosition.left,
                  transformOrigin: getTransformOrigin(),
                  maxWidth,
                  zIndex: 99999,
                  pointerEvents: 'none',
                }}
                className={`${getTranslateClass()}`}
                onMouseEnter={handleShow}
                onMouseLeave={handleHide}
              >
                <div className="p-3 text-xs leading-relaxed bg-background/95 backdrop-blur-md border border-border rounded-xl shadow-2xl text-foreground">
                  <div className="flex items-start gap-2">
                    <span className="text-primary mt-0.5 flex-shrink-0">
                      <Lightbulb className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                    </span>
                    <span>{text}</span>
                  </div>
                  {/* Arrow */}
                  <div
                    className={`absolute w-2 h-2 bg-background/95 border border-border rotate-45 ${
                      position === 'top'
                        ? 'bottom-[-5px] left-1/2 -translate-x-1/2 border-t-transparent border-l-transparent'
                        : position === 'bottom'
                        ? 'top-[-5px] left-1/2 -translate-x-1/2 border-b-transparent border-r-transparent'
                        : position === 'left'
                        ? 'right-[-5px] top-1/2 -translate-y-1/2 border-l-transparent border-b-transparent'
                        : 'left-[-5px] top-1/2 -translate-y-1/2 border-r-transparent border-t-transparent'
                    }`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}