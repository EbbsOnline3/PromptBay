import { useState, useEffect } from 'react';
import { Save, Globe, Shield, AlertTriangle } from 'lucide-react';
import { useToast } from '../../components/ui/Toast';
import { fetchAdminSettings, updateAdminSettings } from '../../services/api';

interface SiteSettings {
  siteName: string;
  maintenanceMode: boolean;
  maxPromptsPerDay: number;
  allowAnonymous: boolean;
  enableFeedback: boolean;
}

export default function AdminSettings() {
  const { addToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'PromptBay',
    maintenanceMode: false,
    maxPromptsPerDay: 50,
    allowAnonymous: true,
    enableFeedback: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAdminSettings();
        if (data.settings) {
          setSettings(data.settings);
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
        setError('Failed to load settings. Using defaults.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAdminSettings(settings);
      addToast('success', 'Settings saved successfully.');
    } catch (err) {
      addToast('error', 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Site Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure PromptBay application settings.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-6 max-w-2xl">
        {/* General */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Globe size={18} className="text-primary" /> General
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Site Name</label>
              <input
                className={inputClass}
                value={settings.siteName}
                onChange={e => setSettings(prev => ({ ...prev, siteName: e.target.value }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Maintenance Mode</p>
                <p className="text-xs text-muted-foreground">Disable the site for all non-admin users.</p>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.maintenanceMode ? 'bg-primary' : 'bg-border'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Limits */}
        <div className="p-6 bg-surface border border-border rounded-xl">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Shield size={18} className="text-primary" /> Limits & Permissions
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Max Prompts Per Day (per user)</label>
              <input
                type="number"
                className={inputClass}
                value={settings.maxPromptsPerDay}
                onChange={e => setSettings(prev => ({ ...prev, maxPromptsPerDay: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Allow Anonymous Usage</p>
                <p className="text-xs text-muted-foreground">Let users generate prompts without signing up.</p>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, allowAnonymous: !prev.allowAnonymous }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.allowAnonymous ? 'bg-primary' : 'bg-border'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.allowAnonymous ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Enable Feedback System</p>
                <p className="text-xs text-muted-foreground">Allow users to submit feedback and bug reports.</p>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, enableFeedback: !prev.enableFeedback }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.enableFeedback ? 'bg-primary' : 'bg-border'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.enableFeedback ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}