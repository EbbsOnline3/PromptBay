import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Send, Bug, Lightbulb, Heart, Frown, MoreHorizontal } from 'lucide-react';
import { submitFeedback } from '../../services/api';
import { useToast } from './Toast';
import { useAuth } from '../../contexts/AuthContext';
import { useFeedback } from '../../contexts/FeedbackContext';


const categories = [
  { value: 'bug', label: 'Bug Report', icon: Bug, description: 'Something is broken or not working' },
  { value: 'feature', label: 'Feature Request', icon: Lightbulb, description: 'Suggest a new feature or improvement' },
  { value: 'praise', label: 'Praise', icon: Heart, description: 'Something you love about PromptBay' },
  { value: 'complaint', label: 'Complaint', icon: Frown, description: 'Something you are unhappy with' },
  { value: 'other', label: 'Other', icon: MoreHorizontal, description: 'Anything else on your mind' },
];

export default function FeedbackModal() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { isOpen, closeFeedback } = useFeedback();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      addToast('warning', 'Please select a rating.');
      return;
    }
    if (!category) {
      addToast('warning', 'Please select a category.');
      return;
    }
    if (message.trim().length < 10) {
      addToast('warning', 'Please provide at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        user_id: user?.id,
        user_name: user?.name || 'Anonymous',
        user_email: user?.email,
        rating,
        category,
        message: message.trim(),
      });
      setSubmitted(true);
      addToast('success', 'Thank you for your feedback!');
      setTimeout(() => {
        closeFeedback();
        setRating(0);
        setCategory('');
        setMessage('');
        setSubmitted(false);
      }, 2000);
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999 }}
        className="flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={closeFeedback}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{ position: 'relative', zIndex: 100000 }}
          className="bg-background border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div>
              <h2 className="text-lg font-bold">Send Feedback</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Help us make PromptBay better</p>
            </div>
            <button onClick={closeFeedback} className="p-2 rounded-lg hover:bg-surface transition">
              <X size={18} />
            </button>
          </div>

          {submitted ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold mb-1">Thank You!</h3>
              <p className="text-sm text-muted-foreground">Your feedback has been submitted successfully.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* Rating */}
              <div>
                <label className="block text-sm font-medium mb-2">How would you rate your experience?</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        size={28}
                        fill={(hoveredRating || rating) >= star ? '#f59e0b' : 'none'}
                        className={(hoveredRating || rating) >= star ? 'text-amber-500' : 'text-muted-foreground'}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-muted-foreground">
                    {rating === 1 ? 'Terrible' : rating === 2 ? 'Poor' : rating === 3 ? 'Okay' : rating === 4 ? 'Good' : rating === 5 ? 'Excellent' : ''}
                  </span>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2">What is this about?</label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                        category === cat.value
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <cat.icon size={16} className="flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium">{cat.label}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Your message <span className="text-muted-foreground text-xs">({message.length}/2000)</span>
                </label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder="Tell us what's on your mind... (min. 10 characters)"
                  className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <><Send size={16} /> Submit Feedback</>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}