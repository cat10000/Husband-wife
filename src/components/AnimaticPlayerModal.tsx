import { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { STORY_METADATA, STORY_SCENES, VOICEOVER_AUDIO_URL } from '../data/storyboard';
import { ResilientImage } from './ResilientImage';

interface AnimaticPlayerModalProps {
  isOpen: boolean;
  initialSceneIndex?: number;
  onClose: () => void;
  onAnimateScene: (sceneIndex: number) => void;
}

export function AnimaticPlayerModal({
  isOpen,
  initialSceneIndex = 0,
  onClose,
  onAnimateScene,
}: AnimaticPlayerModalProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(29.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);

  const activeIndex = Math.max(
    0,
    STORY_SCENES.findIndex(
      (scene, idx) =>
        currentTime >= scene.audioStartSec &&
        (currentTime < scene.audioEndSec || idx === STORY_SCENES.length - 1)
    )
  );
  const scene = STORY_SCENES[activeIndex] || STORY_SCENES[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!isOpen || !audio) return;

    const startTime = STORY_SCENES[initialSceneIndex]?.audioStartSec ?? 0;
    audio.currentTime = startTime;
    setCurrentTime(startTime);
    audio.muted = isMuted;

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        setIsPlaying(false);
      });

    return () => {
      audio.pause();
    };
  }, [isOpen, initialSceneIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        void togglePlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (audio.ended || currentTime >= duration - 0.15) {
        audio.currentTime = 0;
        setCurrentTime(0);
      }
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const jumpToScene = async (idx: number) => {
    const audio = audioRef.current;
    const targetStart = STORY_SCENES[idx]?.audioStartSec ?? 0;
    if (audio) {
      audio.currentTime = targetStart;
      setCurrentTime(targetStart);
      if (!isPlaying) {
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    }
  };

  const restartPlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  if (!isOpen) return null;

  const sceneSpan = Math.max(0.1, scene.audioEndSec - scene.audioStartSec);
  const progressInScene = Math.min(
    1,
    Math.max(0, (currentTime - scene.audioStartSec) / sceneSpan)
  );
  const activeDialogue =
    scene.dialogues.find(
      (line) => currentTime >= line.audioStartSec && currentTime < line.audioEndSec
    ) || scene.dialogues[scene.dialogues.length - 1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Synchronized Voiceover Animatic Player"
    >
      <audio
        ref={audioRef}
        src={VOICEOVER_AUDIO_URL}
        preload="auto"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="w-full max-w-5xl bg-[#111820] text-white border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-xs text-slate-400">
              <span>{STORY_METADATA.titleBn}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
              </span>
            </p>
            <h3 className="text-base font-semibold text-white truncate">
              Scene {scene.number}: {scene.titleBn} ({scene.timeRange})
            </h3>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Unmute voiceover' : 'Mute voiceover'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 border border-white/15 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isMuted ? 'Muted' : 'Voice On'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEnglish((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-white/15 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showEnglish ? 'বাংলা সাবটাইটেল' : 'English Subtitles'}
            </button>
            <button
              type="button"
              onClick={() => {
                audioRef.current?.pause();
                onClose();
              }}
              aria-label="Close animatic preview"
              className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video bg-black overflow-hidden">
          <div
            className="w-full h-full transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `scale(${1 + progressInScene * 0.05})`,
            }}
          >
            <ResilientImage
              src={scene.imageUrl}
              alt={`Scene ${scene.number}: ${scene.titleEn}`}
              title={scene.titleBn}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-16 pb-6 px-6 md:px-10">
            <div className="max-w-3xl mx-auto text-center space-y-2">
              <p className="text-xs font-medium text-amber-200/90 tracking-wide">
                {activeDialogue.speakerLabelBn} ({activeDialogue.speakerLabelEn})
              </p>
              <p className="text-lg md:text-2xl font-medium text-white leading-snug">
                “{showEnglish ? activeDialogue.lineEn : activeDialogue.lineBn}”
              </p>
              {scene.endingBeatBn && progressInScene > 0.75 && (
                <p className="text-xs text-slate-300 pt-1">{scene.endingBeatBn}</p>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0D131A] border-t border-white/10 space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {STORY_SCENES.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              const isCompleted = currentTime >= item.audioEndSec;
              const widthPercent = isCompleted
                ? 100
                : isCurrent
                  ? Math.round(progressInScene * 100)
                  : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void jumpToScene(idx)}
                  className="text-left group cursor-pointer"
                >
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-[#38BDF8] transition-all duration-100"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                  <span
                    className={`block text-xs truncate ${
                      isCurrent ? 'text-white font-medium' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {item.number}. {item.titleBn}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void togglePlayPause()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => void restartPlayback()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 border border-white/15 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioRef.current?.pause();
                onClose();
                onAnimateScene(activeIndex);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1D3557] text-white border border-white/15 rounded-lg hover:bg-[#274673] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-4 h-4" />
              <span>Animate Scene {scene.number} with Gemini Omni</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
