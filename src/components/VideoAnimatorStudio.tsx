import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Film,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHARACTER_BIBLE, STORY_SCENES, VOICEOVER_AUDIO_URL } from '../data/storyboard';
import { ResilientImage } from './ResilientImage';

export interface SelectedSourceFrame {
  label: string;
  previewUrl: string;
  mimeType: string;
  base64Data: string;
  isObjectUrl?: boolean;
}

interface GeneratedVideoItem {
  id: string;
  title: string;
  videoUrl: string;
  aspectRatio: '16:9' | '9:16';
  duration: string;
  resolution: string;
  prompt: string;
  createdAt: string;
}

interface VideoAnimatorStudioProps {
  externalPreset?: {
    label: string;
    imageUrl: string;
    prompt: string;
    timestamp: number;
  } | null;
}

const MOTION_PRESETS = [
  {
    label: 'Golden Sunbeam Drift',
    prompt:
      'Ghibli-inspired 3D animation: golden afternoon sunbeams drift slowly across the warm cream living room with floating dust motes, gentle breathing motion, and soft pink bougainvillea leaves swaying outside the window.',
  },
  {
    label: 'Over-the-Shoulder Reveal',
    prompt:
      'Ghibli-inspired 3D character acting: subtle camera push-in as the wife leans closer behind the sofa with a playful knowing smile, while the husband glances back nervously behind his thin metal-frame glasses.',
  },
  {
    label: 'Comic Shock & Laughter',
    prompt:
      'Ghibli-inspired 3D comic timing: expressive facial animation as the wife bursts into warm hearty laughter while the husband slumps forward onto the teal cushions holding his head in playful despair.',
  },
  {
    label: 'Gentle Portrait Motion',
    prompt:
      'Subtle Ghibli-inspired 3D portrait animation: gentle eye blink, soft breeze shifting the chiffon fabric and hair, warm afternoon volumetric window light glowing across the frame.',
  },
];

const DURATION_OPTIONS = ['5s', '8s', '10s', '15s'] as const;

async function assetUrlToBase64(url: string): Promise<{ base64Data: string; mimeType: string }> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not load the selected reference image.');
  }
  const blob = await response.blob();
  const mimeType = blob.type && ['image/png', 'image/jpeg', 'image/webp'].includes(blob.type)
    ? blob.type
    : 'image/jpeg';

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = result.split(',')[1] || '';
      if (!base64Data) {
        reject(new Error('Failed to encode image data.'));
        return;
      }
      resolve({ base64Data, mimeType });
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

export function VideoAnimatorStudio({ externalPreset }: VideoAnimatorStudioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const [sourceFrame, setSourceFrame] = useState<SelectedSourceFrame | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [duration, setDuration] = useState<(typeof DURATION_OPTIONS)[number]>('8s');
  const [prompt, setPrompt] = useState<string>(STORY_SCENES[0].motionPrompt);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingPreset, setIsLoadingPreset] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideoItem[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [syncVoiceover, setSyncVoiceover] = useState(true);
  const [voiceSceneIndex, setVoiceSceneIndex] = useState(0);

  useEffect(() => {
    if (!externalPreset) return;
    let cancelled = false;
    setErrorMessage(null);
    setIsLoadingPreset(true);
    setPrompt(externalPreset.prompt);
    const matchedSceneIdx = STORY_SCENES.findIndex((s) => s.imageUrl === externalPreset.imageUrl);
    if (matchedSceneIdx >= 0) {
      setVoiceSceneIndex(matchedSceneIdx);
    }

    assetUrlToBase64(externalPreset.imageUrl)
      .then(({ base64Data, mimeType }) => {
        if (cancelled) return;
        setSourceFrame((prev) => {
          if (prev?.isObjectUrl) URL.revokeObjectURL(prev.previewUrl);
          return {
            label: externalPreset.label,
            previewUrl: externalPreset.imageUrl,
            mimeType,
            base64Data,
            isObjectUrl: false,
          };
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(err instanceof Error ? err.message : 'Unable to load frame.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPreset(false);
      });

    return () => {
      cancelled = true;
    };
  }, [externalPreset]);

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleFileSelection = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErrorMessage('Please upload a PNG, JPEG, or WebP photo.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Image file must be 15 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = result.split(',')[1] || '';
      if (!base64Data) {
        setErrorMessage('Could not read the uploaded photo.');
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      setSourceFrame((prev) => {
        if (prev?.isObjectUrl) URL.revokeObjectURL(prev.previewUrl);
        return {
          label: file.name,
          previewUrl: objectUrl,
          mimeType: file.type,
          base64Data,
          isObjectUrl: true,
        };
      });
    };
    reader.onerror = () => setErrorMessage('Could not read the uploaded photo.');
    reader.readAsDataURL(file);
  };

  const handleLoadBuiltInFrame = async (label: string, imageUrl: string, defaultPrompt: string) => {
    setErrorMessage(null);
    setIsLoadingPreset(true);
    setPrompt(defaultPrompt);
    try {
      const { base64Data, mimeType } = await assetUrlToBase64(imageUrl);
      setSourceFrame((prev) => {
        if (prev?.isObjectUrl) URL.revokeObjectURL(prev.previewUrl);
        return {
          label,
          previewUrl: imageUrl,
          mimeType,
          base64Data,
          isObjectUrl: false,
        };
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load reference image.');
    } finally {
      setIsLoadingPreset(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!sourceFrame) {
      setErrorMessage('Upload a photo or select a storyboard frame before generating.');
      return;
    }
    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length < 3) {
      setErrorMessage('Enter a motion prompt describing how the photo should animate.');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/animate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourceFrame.base64Data,
          mimeType: sourceFrame.mimeType,
          prompt: trimmedPrompt,
          aspectRatio,
          duration,
        }),
      });

      const payload = (await response.json()) as {
        videoDataUrl?: string | null;
        videoUri?: string | null;
        mimeType?: string;
        aspectRatio?: '16:9' | '9:16';
        duration?: string;
        resolution?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || `Video generation failed (${response.status}).`);
      }

      const finalVideoUrl = payload.videoDataUrl || payload.videoUri;
      if (!finalVideoUrl) {
        throw new Error('The server responded without a playable video stream.');
      }

      const newItem: GeneratedVideoItem = {
        id: `vid-${Date.now()}`,
        title: sourceFrame.label,
        videoUrl: finalVideoUrl,
        aspectRatio: payload.aspectRatio || aspectRatio,
        duration: payload.duration || duration,
        resolution: payload.resolution || '720p',
        prompt: trimmedPrompt,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setGeneratedVideos((prev) => [newItem, ...prev]);
      setActiveVideoId(newItem.id);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unexpected error while generating video.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const activeVideo =
    generatedVideos.find((v) => v.id === activeVideoId) || generatedVideos[0] || null;

  return (
    <section id="animator" className="py-16 md:py-20 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0F766E] mb-2">
              03. Image-to-Video Synthesis · Gemini Omni 1.2 Flash
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Animate Any Photo or Storyboard Frame
            </h2>
            <p className="text-slate-600 mt-3 text-[15px] leading-relaxed">
              Upload your own character reference photo or pick one of the four Ghibli-3D storyboard frames, choose <span className="font-mono text-slate-800">16:9</span> landscape or <span className="font-mono text-slate-800">9:16</span> portrait, and render a motion clip.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums shrink-0">
            <span>Model: gemini-omni-1.2-flash</span>
            <span aria-hidden="true">/</span>
            <span>720p MP4</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Photo Upload & Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <label className="text-sm font-semibold text-slate-900">
                  1. Source Photo
                </label>
                {sourceFrame && (
                  <button
                    type="button"
                    onClick={() => {
                      if (sourceFrame.isObjectUrl) URL.revokeObjectURL(sourceFrame.previewUrl);
                      setSourceFrame(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  void handleFileSelection(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {sourceFrame ? (
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    <ResilientImage
                      src={sourceFrame.previewUrl}
                      alt={sourceFrame.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white border-t border-slate-200">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-900 truncate">
                        {sourceFrame.label}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {sourceFrame.mimeType}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Replace Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    void handleFileSelection(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center text-center px-6 py-10 rounded-xl border border-dashed transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-[#0F766E] bg-[#0F766E]/5'
                      : 'border-slate-300 bg-[#FAF9F6] hover:border-slate-400'
                  }`}
                >
                  {isLoadingPreset ? (
                    <Loader2 className="w-6 h-6 text-[#1D3557] animate-spin mb-3" />
                  ) : (
                    <Upload className="w-6 h-6 text-[#1D3557] mb-3" />
                  )}
                  <p className="text-sm font-medium text-slate-900">
                    Drop a photo here or click to upload
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    PNG, JPEG, or WebP up to 15 MB
                  </p>
                </div>
              )}

              {/* Quick-pick from storyboard scenes & character sheets */}
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Or load a generated studio frame:
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {STORY_SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() =>
                        void handleLoadBuiltInFrame(
                          `Scene ${scene.number}: ${scene.titleEn}`,
                          scene.imageUrl,
                          scene.motionPrompt
                        )
                      }
                      title={`Load Scene ${scene.number}: ${scene.titleBn}`}
                      className={`group relative aspect-video rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        sourceFrame?.previewUrl === scene.imageUrl
                          ? 'border-[#1D3557] ring-2 ring-[#1D3557]/20'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <ResilientImage
                        src={scene.imageUrl}
                        alt={`Scene ${scene.number}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 right-1 text-[10px] font-mono font-medium text-white bg-black/65 px-1 rounded">
                        {scene.number}
                      </span>
                    </button>
                  ))}
                  {CHARACTER_BIBLE.map((char) => (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() =>
                        void handleLoadBuiltInFrame(
                          char.roleEn,
                          char.portraitUrl,
                          char.defaultMotionPrompt
                        )
                      }
                      title={`Load ${char.roleEn}`}
                      className={`group relative aspect-video rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        sourceFrame?.previewUrl === char.portraitUrl
                          ? 'border-[#1D3557] ring-2 ring-[#1D3557]/20'
                          : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <ResilientImage
                        src={char.portraitUrl}
                        alt={char.roleEn}
                        className="w-full h-full object-cover object-top"
                      />
                      <span className="absolute bottom-0.5 right-1 text-[10px] font-mono font-medium text-white bg-black/65 px-1 rounded">
                        {char.id === 'husband' ? 'H' : 'W'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Aspect Ratio & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <span className="block text-sm font-semibold text-slate-900 mb-2">
                  2. Aspect Ratio
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['16:9', '9:16'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        aspectRatio === ratio
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="font-mono">{ratio}</span>{' '}
                      <span>{ratio === '16:9' ? 'Landscape' : 'Portrait'}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-900 mb-2">
                  3. Duration
                </span>
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                  {DURATION_OPTIONS.map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setDuration(dur)}
                      className={`px-2 py-2 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        duration === dur
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {dur}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Motion Prompt */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="motion-prompt" className="text-sm font-semibold text-slate-900">
                  4. Motion & Lighting Prompt
                </label>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {prompt.length}/2000
                </span>
              </div>
              <textarea
                id="motion-prompt"
                rows={4}
                maxLength={2000}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe camera movement, facial expressions, golden window rays, and character motion..."
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-[#FAF9F6] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D3557]/20 focus:border-[#1D3557] resize-y"
              />
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {MOTION_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPrompt(preset.prompt)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isGenerating || isLoadingPreset}
              onClick={() => void handleGenerateVideo()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#162944] disabled:opacity-60 disabled:cursor-not-allowed rounded-xl transition-colors cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="tabular-nums">
                    Rendering {aspectRatio} Video ({elapsedSeconds}s)...
                  </span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>Generate {aspectRatio} Video</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Video Stage & Render History */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Render Viewport
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeVideo
                    ? `${activeVideo.title} · ${activeVideo.aspectRatio} · ${activeVideo.duration} · ${activeVideo.resolution}`
                    : `Ready for ${aspectRatio} (${aspectRatio === '16:9' ? 'Landscape' : 'Portrait'}) output`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activeVideo && (
                  <>
                    <select
                      aria-label="Voiceover scene segment"
                      value={voiceSceneIndex}
                      onChange={(e) => setVoiceSceneIndex(Number(e.target.value))}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none"
                    >
                      {STORY_SCENES.map((s, idx) => (
                        <option key={s.id} value={idx}>
                          Voice: Scene {s.number}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setSyncVoiceover((prev) => {
                          const next = !prev;
                          if (!next) voiceAudioRef.current?.pause();
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        syncVoiceover
                          ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {syncVoiceover ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span>{syncVoiceover ? 'Voice Sync On' : 'Voice Sync Off'}</span>
                    </button>
                    <a
                      href={activeVideo.videoUrl}
                      download={`chitrakatha_${activeVideo.aspectRatio.replace(':', 'x')}_${activeVideo.id}.mp4`}
                      className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download MP4</span>
                    </a>
                  </>
                )}
              </div>
            </div>

            <audio
              ref={voiceAudioRef}
              src={VOICEOVER_AUDIO_URL}
              preload="auto"
              onTimeUpdate={() => {
                const audio = voiceAudioRef.current;
                const scene = STORY_SCENES[voiceSceneIndex];
                if (audio && scene && audio.currentTime >= scene.audioEndSec) {
                  audio.pause();
                }
              }}
            />

            <div className="flex items-center justify-center bg-[#0F1722] rounded-xl overflow-hidden min-h-[360px] md:min-h-[440px] p-4">
              {isGenerating ? (
                <div className="text-center max-w-sm space-y-3 py-12">
                  <Loader2 className="w-8 h-8 text-sky-300 animate-spin mx-auto" />
                  <p className="text-sm font-medium text-white">
                    Synthesizing Ghibli-3D Motion with Gemini Omni
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed tabular-nums">
                    Aspect ratio {aspectRatio} · Clip length {duration} · Elapsed {elapsedSeconds}s. Video synthesis typically takes 30–120 seconds.
                  </p>
                </div>
              ) : activeVideo ? (
                <div
                  className={`w-full flex items-center justify-center ${
                    activeVideo.aspectRatio === '9:16'
                      ? 'max-w-[300px] aspect-[9/16]'
                      : 'aspect-video'
                  }`}
                >
                  <video
                    ref={videoRef}
                    key={activeVideo.id}
                    src={activeVideo.videoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    onPlay={() => {
                      if (!syncVoiceover || !voiceAudioRef.current) return;
                      const scene = STORY_SCENES[voiceSceneIndex];
                      voiceAudioRef.current.currentTime =
                        (scene?.audioStartSec ?? 0) + (videoRef.current?.currentTime ?? 0);
                      void voiceAudioRef.current.play().catch(() => {});
                    }}
                    onPause={() => {
                      voiceAudioRef.current?.pause();
                    }}
                    onSeeked={() => {
                      if (!syncVoiceover || !voiceAudioRef.current || !videoRef.current) return;
                      const scene = STORY_SCENES[voiceSceneIndex];
                      voiceAudioRef.current.currentTime =
                        (scene?.audioStartSec ?? 0) + videoRef.current.currentTime;
                    }}
                    className="w-full h-full rounded-lg bg-black object-contain"
                  />
                </div>
              ) : (
                <div className="text-center max-w-md space-y-3 py-12 px-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 text-slate-200 flex items-center justify-center mx-auto">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-white">
                    No Rendered Video Yet
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Upload a reference photo or select any of the four storyboard scenes on the left, set your aspect ratio (<span className="font-mono text-slate-200">16:9</span> or <span className="font-mono text-slate-200">9:16</span>), and click Generate.
                  </p>
                </div>
              )}
            </div>

            {generatedVideos.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-3">
                  Session Renders ({generatedVideos.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {generatedVideos.map((item) => {
                    const isSelected = item.id === activeVideo?.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveVideoId(item.id)}
                        className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#1D3557] bg-[#1D3557]/5'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                            {item.aspectRatio} · {item.duration} · {item.createdAt}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#1D3557] shrink-0">
                          {isSelected ? 'Viewing' : 'Play'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
