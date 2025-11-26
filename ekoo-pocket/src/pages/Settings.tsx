import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Moon, Sun } from 'lucide-react';

export default function Settings() {
  const { profile, updateProfile } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ bio });
      alert('Profile updated successfully');
    } catch (error) {
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-4xl font-semibold mb-8">Settings</h1>

      <div className="max-w-2xl space-y-8">
        {/* Profile Section */}
        <div className="border border-neutral-200 dark:border-neutral-700 rounded-natural p-6">
          <div className="flex items-center mb-4">
            <User className="w-5 h-5 mr-2 stroke-[1.5px]" />
            <h2 className="text-xl font-semibold">Profile</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className="w-full bg-transparent border border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none p-3 rounded-natural transition-colors"
              />
            </div>

            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="px-6 py-2 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Appearance Section */}
        <div className="border border-neutral-200 dark:border-neutral-700 rounded-natural p-6">
          <div className="flex items-center mb-4">
            {darkMode ? (
              <Moon className="w-5 h-5 mr-2 stroke-[1.5px]" />
            ) : (
              <Sun className="w-5 h-5 mr-2 stroke-[1.5px]" />
            )}
            <h2 className="text-xl font-semibold">Appearance</h2>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Dark Mode</span>
            <button
              onClick={toggleDarkMode}
              className="px-6 py-2 border-2 border-neutral-300 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-colors"
            >
              Toggle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
