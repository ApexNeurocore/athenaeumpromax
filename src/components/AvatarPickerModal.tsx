import React, { useState } from 'react';
import { ColorTokens } from '../types/theme';
import { AVATAR_LIST, ScholarAvatar } from '../data/avatars';
import { AvatarIcon } from './AvatarIcon';
import { X, Check, Sparkles, Shield, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AvatarPickerModalProps {
  tokens: ColorTokens;
  isOpen: boolean;
  selectedAvatarId: string;
  onSelectAvatar: (avatarId: string) => void;
  onClose: () => void;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  tokens,
  isOpen,
  selectedAvatarId,
  onSelectAvatar,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'marvel' | 'harry-potter'>('all');

  if (!isOpen) return null;

  const filteredAvatars = AVATAR_LIST.filter(
    (a) => activeTab === 'all' || a.universe === activeTab
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-2xl max-h-[90vh] rounded-3xl border p-5 sm:p-7 shadow-2xl flex flex-col gap-5 overflow-hidden"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.borderStrong,
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: tokens.canvas,
                borderColor: tokens.borderStrong,
                color: tokens.accentPrimary,
              }}
            >
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider block font-semibold" style={{ color: tokens.accentPrimary }}>
                Custom Scholar Persona
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight" style={{ color: tokens.textPrimary }}>
                Choose Your Avatar
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border hover:opacity-75 transition-opacity"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary,
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Universe Filter Tabs */}
        <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: tokens.borderSubtle }}>
          <button
            onClick={() => setActiveTab('all')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium transition-colors"
            style={{
              backgroundColor: activeTab === 'all' ? tokens.accentPrimary : tokens.canvas,
              color: activeTab === 'all' ? '#FFFFFF' : tokens.textSecondary,
              borderColor: tokens.borderSubtle,
            }}
          >
            All Avatars ({AVATAR_LIST.length})
          </button>

          <button
            onClick={() => setActiveTab('marvel')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
            style={{
              backgroundColor: activeTab === 'marvel' ? tokens.accentPrimary : tokens.canvas,
              color: activeTab === 'marvel' ? '#FFFFFF' : tokens.textSecondary,
            }}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Marvel Avengers (10)</span>
          </button>

          <button
            onClick={() => setActiveTab('harry-potter')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
            style={{
              backgroundColor: activeTab === 'harry-potter' ? tokens.accentPrimary : tokens.canvas,
              color: activeTab === 'harry-potter' ? '#FFFFFF' : tokens.textSecondary,
            }}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Hogwarts Trio (3)</span>
          </button>
        </div>

        {/* Scrollable Avatars Grid */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {filteredAvatars.map((av) => {
              const isSelected = selectedAvatarId === av.id;
              return (
                <div
                  key={av.id}
                  onClick={() => {
                    onSelectAvatar(av.id);
                    onClose();
                  }}
                  className="p-3.5 rounded-2xl border cursor-pointer transition-all duration-150 flex items-center gap-3 select-none hover:brightness-95 active:scale-[0.98]"
                  style={{
                    backgroundColor: tokens.canvas,
                    borderColor: isSelected ? tokens.accentPrimary : tokens.borderSubtle,
                    boxShadow: isSelected ? `0 0 0 2px ${tokens.ringColor}` : 'none',
                  }}
                >
                  <AvatarIcon avatarId={av.id} size={50} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="font-serif font-bold text-sm truncate" style={{ color: tokens.textPrimary }}>
                        {av.name}
                      </h4>
                      {isSelected && (
                        <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-body truncate opacity-80" style={{ color: tokens.textSecondary }}>
                      {av.tagline}
                    </p>
                    <span
                      className="inline-block text-[9px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold mt-1"
                      style={{
                        backgroundColor: tokens.accentSoftBg,
                        color: tokens.accentPrimary,
                      }}
                    >
                      {av.universe === 'marvel' ? 'Avengers' : 'Gryffindor'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: tokens.borderSubtle }}>
          <span className="font-body" style={{ color: tokens.textMuted }}>
            Your chosen avatar displays in the header and study vault.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border font-mono text-xs font-medium"
            style={{
              backgroundColor: tokens.canvas,
              borderColor: tokens.borderSubtle,
              color: tokens.textPrimary,
            }}
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
