import { X, RefreshCw, User } from 'lucide-react';
import type { BibleCharacter } from '../../types/index';

interface BibleImportCardProps {
  character: BibleCharacter;
  label: string;
  onChange: () => void;
  onRemove: () => void;
}

export default function BibleImportCard({ character, label, onChange, onRemove }: BibleImportCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-primary/30 bg-primary/5">
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {character.referenceImage ? (
          <img src={character.referenceImage} alt={character.name} className="w-full h-full object-cover" />
        ) : (
          <User size={18} className="text-primary" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">{label}</span>
          <p className="text-sm font-semibold truncate">{character.name || 'Unnamed Character'}</p>
        </div>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          {character.description?.substring(0, 80) || 'No description'}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={onChange}
          className="p-1.5 rounded-lg hover:bg-surface transition text-muted-foreground hover:text-primary"
          title="Change character"
        >
          <RefreshCw size={14} />
        </button>
        <button
          onClick={onRemove}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition text-muted-foreground hover:text-red-500"
          title="Remove character"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}