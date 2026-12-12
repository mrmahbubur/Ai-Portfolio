import React, { useState } from 'react';
import { AvatarState } from '../types';
import {
  Volume2,
  VolumeX,
  Mic,
  MessageSquare,
  Radio,
  Video,
  X,
  RotateCcw,
  ExternalLink,
  Captions,
} from 'lucide-react';
import { CAMELLIA_AVATAR_SRC } from '../constants/persona';
import { audioEngine } from '../utils/audio';

interface FloatingAssistantProps {
  avatarState: AvatarState;
  audioLevel: number;
  phonemeWeight?: number;
  currentCaption: string;
  activeExplainKey: string | null;
  pendingNavigationUrl?: string | null;
  onAssistantClick: () => void;
  onMicToggle: () => void;
  isMicActive: boolean;
  onStopSpeech: () => void;
  onReplaySpeech: () => void;
  onSkipToPendingUrl?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenChat: () => void;
  onOpenLiveVoice?: () => void;
}

/**
 * Camellia AI Launcher & Panel
 * - Collapsed by default into a 56px circular launcher bottom-right (z-[55])
 * - Tap opens bottom sheet on mobile (max 70% vh) or 360px floating card on desktop
 * - Never overlaps content or covers the footer/cards at bottom-left
 */
export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({
  avatarState,
  audioLevel,
  currentCaption,
  activeExplainKey,
  pendingNavigationUrl,
  onAssistantClick,
  onMicToggle,
  isMicActive,
  onStopSpeech,
  onReplaySpeech,
  onSkipToPendingUrl,
  isMuted,
  onToggleMute,
  onOpenChat,
  onOpenLiveVoice,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [showTranscript, setShowTranscript] = useState<boolean>(true);

  const isSpeaking = avatarState === 'speaking';
  const isListening = avatarState === 'listening' || isMicActive;
  const isThinking = avatarState === 'thinking';

  const statusText = isSpeaking
    ? 'Narrating'
    : isListening
    ? 'Listening...'
    : isThinking
    ? 'Formulating...'
    : 'Ready';

  const handleLauncherTap = () => {
    setIsOpen(true);
  };

  return (
    <>
      {/* Collapsed 56px Bottom-Right Circular Launcher */}
      {!isOpen && (
        <div className="no-print fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom,16px))] z-[55]">
          <button
            type="button"
            id="mrs-assistant-launcher"
            onClick={handleLauncherTap}
            aria-label="Open Camellia AI assistant"
            className="relative w-14 h-14 rounded-full bg-[var(--surface)] border-2 border-[var(--gold)] shadow-[var(--shadow-panel)] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
          >
            <img
              src={CAMELLIA_AVATAR_SRC}
              alt="Camellia — M R S AI Assistant"
              width={56}
              height={56}
              className="w-full h-full rounded-full object-cover object-top"
            />
            <span
              className={`absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none shadow-xs ${
                isSpeaking
                  ? 'bg-[var(--success)] text-[#0B1530]'
                  : 'bg-[var(--gold)] text-[var(--on-gold)]'
              }`}
            >
              AI
            </span>
          </button>
        </div>
      )}

      {/* Expanded Assistant Panel: Mobile bottom sheet (max-h-[70vh]) / Desktop 360px floating card */}
      {isOpen && (
        <div className="no-print fixed inset-0 sm:inset-auto sm:right-4 sm:bottom-[max(16px,env(safe-area-inset-bottom,16px))] z-[55] flex items-end sm:block pointer-events-none">
          {/* Mobile backdrop tap-to-close */}
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="sm:hidden fixed inset-0 bg-black/50 pointer-events-auto animate-fadeIn"
          />

          <aside
            id="mrs-assistant"
            aria-label="Camellia AI assistant controls"
            className="pointer-events-auto relative w-full sm:w-[360px] max-h-[70vh] sm:max-h-[560px] rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-panel)] flex flex-col overflow-hidden animate-slideInUp safe-pb"
          >
            {/* Header Bar */}
            <div className="px-4 py-3 border-b border-[var(--line)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-full bg-[var(--gold)] text-[var(--on-gold)] text-[11px] font-bold shrink-0">
                  AI
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--ink)] truncate">
                    Camellia · M R S Assistant
                  </p>
                  <p className="text-xs text-[var(--gold-text)] truncate">
                    {statusText}
                    {activeExplainKey ? ` · ${activeExplainKey}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize Camellia AI"
                className="min-w-[44px] min-h-[44px] rounded-[12px] hover:bg-[var(--surface-2)] text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 16:9 Stage with Avatar & Narration Trigger */}
            <div className="p-4 space-y-3 overflow-y-auto">
              <button
                type="button"
                onClick={onAssistantClick}
                className="relative w-full aspect-video rounded-[12px] overflow-hidden bg-[#0B1530] border border-[var(--line)] group cursor-pointer block"
              >
                <img
                  src={CAMELLIA_AVATAR_SRC}
                  alt="Camellia portrait stage"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#070D1F]/90 via-[#070D1F]/40 to-transparent flex items-center justify-between gap-2 text-left">
                  <span className="text-xs font-semibold text-[#F4F1E8]">
                    {isSpeaking ? 'Narrating overview...' : 'Tap to narrate section'}
                  </span>
                  {isSpeaking && (
                    <div className="flex items-end gap-1 h-4" aria-hidden="true">
                      {audioEngine.getSpectrumBands(5, audioLevel).map((mag, i) => (
                        <span
                          key={i}
                          className="w-1 rounded-full bg-[var(--gold)]"
                          style={{ height: `${Math.max(4, Math.round(4 + mag * 12))}px` }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </button>

              {/* Transcript / Caption */}
              {showTranscript && currentCaption && (
                <div
                  aria-live="polite"
                  className="p-3 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] text-xs text-[var(--ink-2)] leading-relaxed max-h-28 overflow-y-auto"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-semibold text-[var(--gold-text)]">Transcript</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={onReplaySpeech}
                        title="Replay speech"
                        aria-label="Replay speech"
                        className="p-1 text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowTranscript(false)}
                        title="Hide transcript"
                        aria-label="Hide transcript"
                        className="p-1 text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <Captions className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[var(--ink)]">{currentCaption}</p>
                </div>
              )}

              {pendingNavigationUrl && isSpeaking && onSkipToPendingUrl && (
                <div className="p-2.5 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line)] flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--ink-2)] truncate">
                    Opening destination after speech...
                  </span>
                  <button
                    type="button"
                    onClick={onSkipToPendingUrl}
                    className="min-h-[36px] px-3 rounded-[10px] bg-[var(--gold)] text-[var(--on-gold)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>Open Now</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 5 Controls Row (Mic, Speaker, Chat, Live Voice, Camera — each minimum 44px) */}
            <div className="px-4 py-3 border-t border-[var(--line)] bg-[var(--surface-2)] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onMicToggle}
                title={isListening ? 'Stop voice input' : 'Speak with microphone'}
                aria-label={isListening ? 'Stop voice input' : 'Speak with microphone'}
                className={`min-w-[44px] min-h-[44px] flex-1 rounded-[12px] border flex items-center justify-center cursor-pointer ${
                  isListening
                    ? 'bg-[var(--gold)] text-[var(--on-gold)] border-[var(--gold)]'
                    : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                }`}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) onStopSpeech();
                  else onToggleMute();
                }}
                title={isMuted ? 'Unmute speaker' : isSpeaking ? 'Stop speech' : 'Mute speaker'}
                aria-label={isMuted ? 'Unmute speaker' : isSpeaking ? 'Stop speech' : 'Mute speaker'}
                className={`min-w-[44px] min-h-[44px] flex-1 rounded-[12px] border flex items-center justify-center cursor-pointer ${
                  isMuted
                    ? 'bg-[var(--surface)] text-[var(--danger)] border-[var(--danger)]'
                    : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                }`}
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenChat();
                }}
                title="Open Camellia AI chat"
                aria-label="Open Camellia AI chat"
                className="min-w-[44px] min-h-[44px] flex-1 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
              >
                <MessageSquare className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenLiveVoice?.();
                }}
                title="Live Voice AI"
                aria-label="Start Live Voice AI"
                className="min-w-[44px] min-h-[44px] flex-1 rounded-[12px] bg-[var(--gold)] text-[var(--on-gold)] border border-[var(--gold)] flex items-center justify-center cursor-pointer"
              >
                <Radio className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenLiveVoice?.();
                }}
                title="Live Camera & Voice Studio"
                aria-label="Open Live Camera & Voice Studio"
                className="min-w-[44px] min-h-[44px] flex-1 rounded-[12px] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--gold)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
              >
                <Video className="w-5 h-5" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
