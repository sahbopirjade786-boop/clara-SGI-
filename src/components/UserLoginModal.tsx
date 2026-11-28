import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Sparkles,
  ArrowRight,
  X,
  Check,
  KeyRound,
  Fingerprint,
  Camera,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { UserProfile } from '../types/clara';
import { processAndOptimizeImage } from '../utils/imageOptimizer';

interface SavedUserPhoto {
  id: string;
  dataUrl: string;
  mimeType: string;
  name: string;
}

interface UserLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onLogin: (
    userName: string,
    role?: string,
    photoData?: {
      photo?: string;
      photoName?: string;
      photoMimeType?: string;
      sendWithPhoto?: boolean;
    }
  ) => void;
}

const SAVED_PHOTOS_KEY = 'clara_saved_user_photos';

function buildPresetAvatarDataUrl(label: string, bg1: string, bg2: string): string {
  const safe = label.slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="160" height="160" rx="80" fill="url(#g)"/><circle cx="80" cy="60" r="26" fill="rgba(255,255,255,0.22)"/><path d="M36 132c8-24 26-36 44-36s36 12 44 36" fill="rgba(255,255,255,0.22)"/><text x="80" y="92" text-anchor="middle" font-family="sans-serif" font-size="38" font-weight="700" fill="#ffffff">${safe}</text></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export const UserLoginModal: React.FC<UserLoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
}) => {
  const [nameInput, setNameInput] = useState(currentUser.name || 'Zain');
  const [roleInput, setRoleInput] = useState(currentUser.role || 'Sovereign Researcher & Developer');
  const [selectedPhoto, setSelectedPhoto] = useState<string | undefined>(currentUser.photo);
  const [selectedPhotoName, setSelectedPhotoName] = useState<string | undefined>(currentUser.photoName);
  const [selectedPhotoMime, setSelectedPhotoMime] = useState<string | undefined>(currentUser.photoMimeType);
  const [sendWithPhoto, setSendWithPhoto] = useState<boolean>(currentUser.sendWithPhoto !== false);
  const [savedPhotos, setSavedPhotos] = useState<SavedUserPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [justSwitched, setJustSwitched] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNameInput(currentUser.name || 'Zain');
      setRoleInput(currentUser.role || 'Sovereign Researcher & Developer');
      setSelectedPhoto(currentUser.photo);
      setSelectedPhotoName(currentUser.photoName);
      setSelectedPhotoMime(currentUser.photoMimeType);
      setSendWithPhoto(currentUser.sendWithPhoto !== false);
      setPhotoError(null);
      setJustSwitched(false);

      try {
        const stored = localStorage.getItem(SAVED_PHOTOS_KEY);
        if (stored) {
          setSavedPhotos(JSON.parse(stored));
        }
      } catch {
        setSavedPhotos([]);
      }
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const persistSavedPhotos = (next: SavedUserPhoto[]) => {
    setSavedPhotos(next);
    try {
      localStorage.setItem(SAVED_PHOTOS_KEY, JSON.stringify(next.slice(0, 8)));
    } catch {
      // Ignore quota errors gracefully
    }
  };

  const handlePhotoUpload = async (file?: File) => {
    if (!file) return;
    setPhotoError(null);
    try {
      const optimized = await processAndOptimizeImage(file);
      const photoEntry: SavedUserPhoto = {
        id: `photo-${Date.now()}`,
        dataUrl: optimized.base64,
        mimeType: optimized.mimeType || 'image/jpeg',
        name: optimized.fileName || file.name || 'user-photo.jpg',
      };
      setSelectedPhoto(photoEntry.dataUrl);
      setSelectedPhotoName(photoEntry.name);
      setSelectedPhotoMime(photoEntry.mimeType);
      setSendWithPhoto(true);
      persistSavedPhotos([photoEntry, ...savedPhotos.filter((p) => p.dataUrl !== photoEntry.dataUrl)].slice(0, 8));
    } catch (err: any) {
      setPhotoError(err?.message || 'Could not load selected photo.');
    }
  };

  const handleSelectSavedPhoto = (item: SavedUserPhoto) => {
    setSelectedPhoto(item.dataUrl);
    setSelectedPhotoName(item.name);
    setSelectedPhotoMime(item.mimeType);
    setSendWithPhoto(true);
    setPhotoError(null);
  };

  const handleRemoveSavedPhoto = (id: string, dataUrl: string) => {
    const next = savedPhotos.filter((p) => p.id !== id);
    persistSavedPhotos(next);
    if (selectedPhoto === dataUrl) {
      setSelectedPhoto(undefined);
      setSelectedPhotoName(undefined);
      setSelectedPhotoMime(undefined);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) return;
    onLogin(cleanName, roleInput.trim(), {
      photo: selectedPhoto,
      photoName: selectedPhotoName,
      photoMimeType: selectedPhotoMime,
      sendWithPhoto: Boolean(selectedPhoto) && sendWithPhoto,
    });
    setJustSwitched(true);
    setTimeout(() => {
      onClose();
    }, 450);
  };

  const handleQuickSelect = (name: string, role: string) => {
    setNameInput(name);
    setRoleInput(role);
  };

  const presetAvatars = [
    { label: nameInput.trim() || 'ZN', title: 'Space Indigo', bg1: '#4f46e5', bg2: '#06b6d4' },
    { label: nameInput.trim() || 'ZN', title: 'Orbital Violet', bg1: '#7c3aed', bg2: '#ec4899' },
    { label: nameInput.trim() || 'ZN', title: 'Solar Emerald', bg1: '#059669', bg2: '#0284c7' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div
        className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 shadow-2xl rounded-2xl p-6 text-slate-100 space-y-5 max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          {selectedPhoto ? (
            <img
              src={selectedPhoto}
              alt={nameInput || 'User photo'}
              className="w-12 h-12 rounded-full object-cover border border-cyan-400/70 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-indigo-950 border border-indigo-500/60 flex items-center justify-center text-cyan-300 shrink-0">
              <Fingerprint className="w-6 h-6" />
            </div>
          )}
          <div>
            <h3 className="text-base font-bold text-white">Name & Photo Profile</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Switch your name and add or pick a photo to send with your questions.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Your Name
            </label>
            <div className="relative">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Zain, Arhaan, Sarah..."
                autoFocus
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
            </div>
          </div>

          {/* Photo Add / Pick Section */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-300">
                Your Photo (sent with your question)
              </label>
              {selectedPhoto && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPhoto(undefined);
                    setSelectedPhotoName(undefined);
                    setSelectedPhotoMime(undefined);
                  }}
                  className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear photo</span>
                </button>
              )}
            </div>

            {/* Hidden inputs for gallery & camera */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handlePhotoUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => {
                handlePhotoUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Add Photo</span>
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
                <span>Take Photo</span>
              </button>
            </div>

            {photoError && (
              <p className="text-xs text-rose-400">{photoError}</p>
            )}

            {/* Saved uploaded photos */}
            {savedPhotos.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400">Saved Photos (click to pick):</span>
                <div className="flex flex-wrap gap-2">
                  {savedPhotos.map((item) => {
                    const isSelected = selectedPhoto === item.dataUrl;
                    return (
                      <div key={item.id} className="relative group">
                        <button
                          type="button"
                          onClick={() => handleSelectSavedPhoto(item)}
                          className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                            isSelected ? 'border-cyan-400 scale-105' : 'border-slate-700 hover:border-slate-500'
                          }`}
                          title={item.name}
                        >
                          <img src={item.dataUrl} alt={item.name} className="w-full h-full object-cover" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSavedPhoto(item.id, item.dataUrl)}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-rose-400 hidden group-hover:flex items-center justify-center"
                          title="Remove saved photo"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick pick badge avatars */}
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400">Or pick an avatar style:</span>
              <div className="flex items-center gap-2">
                {presetAvatars.map((preset) => {
                  const dataUrl = buildPresetAvatarDataUrl(preset.label, preset.bg1, preset.bg2);
                  const isSelected = selectedPhoto === dataUrl;
                  return (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => {
                        setSelectedPhoto(dataUrl);
                        setSelectedPhotoName(`${(nameInput.trim() || 'user').toLowerCase()}-avatar.svg`);
                        setSelectedPhotoMime('image/svg+xml');
                        setSendWithPhoto(true);
                      }}
                      className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${
                        isSelected ? 'border-cyan-400 scale-105' : 'border-slate-700 hover:border-slate-500'
                      }`}
                      title={`Pick ${preset.title}`}
                    >
                      <img src={dataUrl} alt={preset.title} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedPhoto && (
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={sendWithPhoto}
                  onChange={(e) => setSendWithPhoto(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-0"
                />
                <span>Attach this photo automatically with every question</span>
              </label>
            )}
          </div>

          {/* Role Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Role / Title (Optional)
            </label>
            <input
              type="text"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              placeholder="e.g. Lead Researcher, Software Engineer..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Quick Name Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400">Quick Switch Name:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { name: 'Zain', role: 'Lead Theoretical Physicist & Creator' },
                { name: 'Arhaan', role: 'Chief Space Architect & Developer' },
                { name: 'Aarav', role: 'Autonomous Systems Engineer' },
                { name: 'Dr. Sarah', role: 'Astrophysics Research Director' },
              ].map((chip) => (
                <button
                  key={chip.name}
                  type="button"
                  onClick={() => handleQuickSelect(chip.name, chip.role)}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    nameInput.toLowerCase() === chip.name.toLowerCase()
                      ? 'bg-cyan-950 border-cyan-400 text-cyan-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {chip.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-2 transition-colors"
            >
              {justSwitched ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Save & Use {nameInput.trim() || 'User'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
