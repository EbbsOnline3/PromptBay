// import { Switch } from '@headlessui/react'; // optional, or we can build a simple one

interface ToggleProps {
  label: string;
  enabled: boolean;
  setEnabled: (val: boolean) => void;
}

export default function Toggle({ label, enabled, setEnabled }: ToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-primary' : 'bg-border'
        }`}
        onClick={() => setEnabled(!enabled)}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <span className="text-sm">{label}</span>
    </div>
  );
}