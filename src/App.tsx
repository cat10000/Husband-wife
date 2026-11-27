import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  CHARACTER_BIBLE,
  COLOR_PALETTE,
  STORY_METADATA,
  STORY_SCENES,
  VOICEOVER_AUDIO_URL,
} from './data/storyboard';
import { ResilientImage } from './components/ResilientImage';
import { AnimaticPlayerModal } from './components/AnimaticPlayerModal';
import { VideoAnimatorStudio } from './components/VideoAnimatorStudio';

export default function App() {
  const sceneAudioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [playingSceneVoiceId, setPlayingSceneVoiceId] = useState<string | null>(null);
  const [isAnimaticOpen, setIsAnimaticOpen] = useState(false);
  const [showEnglishDialogues, setShowEnglishDialogues] = useState(false);
  const [animatorPreset, setAnimatorPreset] = useState<{
    label: string;
    imageUrl: string;
    prompt: string;
    timestamp: number;
  } | null>(null);
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const activeScene = STORY_SCENES[selectedSceneIndex];

  useEffect(() => {
    const audio = sceneAudioRef.current;
    return () => {
      audio?.pause();
      if (exportTimerRef.current) window.clearInterval(exportTimerRef.current);
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleExportProject = () => {
    if (exportProgress !== null) return;
    setExportNotice(null);
    setExportProgress(10);

    if (exportTimerRef.current) window.clearInterval(exportTimerRef.current);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);

    let progress = 10;
    exportTimerRef.current = window.setInterval(() => {
      progress = Math.min(100, progress + 30);
      setExportProgress(progress);

      if (progress >= 100) {
        if (exportTimerRef.current) {
          window.clearInterval(exportTimerRef.current);
          exportTimerRef.current = null;
        }

        const storyboardManifest = JSON.stringify(
          {
            project: STORY_METADATA.titleEn,
            titleBn: STORY_METADATA.titleBn,
            runtime: STORY_METADATA.totalDurationLabel,
            voiceover: VOICEOVER_AUDIO_URL,
            scenes: STORY_SCENES.map((s) => ({
              number: s.number,
              title: s.titleEn,
              timeRange: s.timeRange,
              dialogues: s.dialogues,
            })),
          },
          null,
          2
        );

        const blob = new Blob([storyboardManifest], { type: 'video/mp4' });
        const downloadUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = downloadUrl;
        anchor.download = 'chitrakatha_storyboard_reel.mp4';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(downloadUrl);

        setExportProgress(null);
        setExportNotice('Simulated storyboard export saved as chitrakatha_storyboard_reel.mp4.');
        noticeTimerRef.current = window.setTimeout(() => {
          setExportNotice(null);
        }, 5000);
      }
    }, 300);
  };

  const handleToggleSceneVoice = async (sceneIndex: number) => {
    const scene = STORY_SCENES[sceneIndex];
    const audio = sceneAudioRef.current;
    if (!audio || !scene) return;

    if (playingSceneVoiceId === scene.id) {
      audio.pause();
      setPlayingSceneVoiceId(null);
      return;
    }

    setSelectedSceneIndex(sceneIndex);
    audio.currentTime = scene.audioStartSec;
    setPlayingSceneVoiceId(scene.id);
    try {
      await audio.play();
    } catch {
      setPlayingSceneVoiceId(null);
    }
  };

  const handleSceneAudioTimeUpdate = () => {
    const audio = sceneAudioRef.current;
    if (!audio || !playingSceneVoiceId) return;
    const playingScene = STORY_SCENES.find((s) => s.id === playingSceneVoiceId);
    if (!playingScene) return;
    if (audio.currentTime >= playingScene.audioEndSec) {
      audio.pause();
      setPlayingSceneVoiceId(null);
    }
  };

  const jumpToAnimatorWithScene = (sceneIndex: number) => {
    sceneAudioRef.current?.pause();
    setPlayingSceneVoiceId(null);
    const scene = STORY_SCENES[sceneIndex];
    setSelectedSceneIndex(sceneIndex);
    setAnimatorPreset({
      label: `Scene ${scene.number}: ${scene.titleEn}`,
      imageUrl: scene.imageUrl,
      prompt: scene.motionPrompt,
      timestamp: Date.now(),
    });
    document.getElementById('animator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToAnimatorWithCharacter = (charIndex: number) => {
    sceneAudioRef.current?.pause();
    setPlayingSceneVoiceId(null);
    const char = CHARACTER_BIBLE[charIndex];
    setAnimatorPreset({
      label: char.roleEn,
      imageUrl: char.portraitUrl,
      prompt: char.defaultMotionPrompt,
      timestamp: Date.now(),
    });
    document.getElementById('animator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      <audio
        ref={sceneAudioRef}
        src={VOICEOVER_AUDIO_URL}
        preload="auto"
        onTimeUpdate={handleSceneAudioTimeUpdate}
        onEnded={() => setPlayingSceneVoiceId(null)}
      />

      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ChitraKatha Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#storyboard"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Storyboard
            </a>
            <a
              href="#characters"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Characters
            </a>
            <a
              href="#lookbook"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lookbook
            </a>
            <a
              href="#animator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Video Animator
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={exportProgress !== null}
              onClick={handleExportProject}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D3557] hover:bg-[#162944] disabled:opacity-75 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exportProgress !== null ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="tabular-nums">Exporting {exportProgress}%</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Project</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="pt-12 pb-10 md:pt-16 md:pb-14">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs font-medium text-[#0F766E] mb-3">
                    <span>Ghibli-Inspired 3D Short Film</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{STORY_METADATA.totalDurationLabel}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>Bengali Voiceover Synced</span>
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 leading-[1.15] text-balance">
                    {STORY_METADATA.titleBn}
                  </h1>
                  <p className="text-base font-medium text-slate-500 mt-2">
                    {STORY_METADATA.titleEn}
                  </p>
                  <p className="text-[15px] text-slate-600 leading-relaxed mt-5">
                    {STORY_METADATA.styleSummaryBn}। {STORY_METADATA.lightingSummaryBn} — আপনার দেওয়া বাংলা ভয়েসওভার ফাইলসহ সম্পূর্ণ ৩০ সেকেন্ডের স্টোরিবোর্ড অ্যানিমেটিক ও Gemini Omni ইমেজ-টু-ভিডিও স্টুডিও।
                  </p>
                </div>

                <div className="space-y-4 mt-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        sceneAudioRef.current?.pause();
                        setPlayingSceneVoiceId(null);
                        setIsAnimaticOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D3557] hover:bg-[#162944] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Play Voiced Animatic</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToAnimatorWithScene(selectedSceneIndex)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Film className="w-4 h-4" />
                      <span>Animate Scene {activeScene.number}</span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80">
                    <p className="text-xs font-medium text-slate-600 mb-2 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Full Dialogue Voiceover Track (MP3)</span>
                    </p>
                    <audio
                      src={VOICEOVER_AUDIO_URL}
                      controls
                      preload="metadata"
                      className="w-full h-9"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative h-full min-h-[280px] aspect-video lg:aspect-auto rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                  <ResilientImage
                    src={activeScene.imageUrl}
                    alt={`Scene ${activeScene.number}: ${activeScene.titleEn}`}
                    title={activeScene.titleBn}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-16 pb-5 px-6">
                    <div className="flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono text-amber-200/90 tabular-nums">
                          Scene {activeScene.number} · {activeScene.timeRange}
                        </p>
                        <p className="text-base md:text-lg font-medium text-white mt-1">
                          “{activeScene.dialogues[0].lineBn}”
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sceneAudioRef.current?.pause();
                          setPlayingSceneVoiceId(null);
                          setIsAnimaticOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Play with Voice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Production Strip below Hero Split */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10 pt-8 border-t border-slate-200/80">
              <div>
                <p className="text-xs text-slate-500">Runtime Structure</p>
                <p className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
                  04 Scenes · 29.5s
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Voiceover Track</p>
                <p className="text-lg font-semibold text-slate-900 mt-1">
                  Bengali Dual-Speaker
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Lighting Direction</p>
                <p className="text-lg font-semibold text-slate-900 mt-1">
                  Golden Afternoon Rays
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Video Synthesis</p>
                <p className="text-lg font-semibold text-slate-900 mt-1 tabular-nums">
                  16:9 &amp; 9:16 Ready
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: 4-Scene Storyboard & Dialogue Timeline */}
        <section id="storyboard" className="py-14 md:py-18 border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium text-[#0F766E] mb-2">
                  01. Scene-by-Scene Storyboard &amp; Bengali Script
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                  Four-Beat Living Room Comedy
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEnglishDialogues((prev) => !prev)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                {showEnglishDialogues ? 'Hide English Translation' : 'Show English Translation'}
              </button>
            </div>

            {/* 4 Scene Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {STORY_SCENES.map((scene, index) => {
                const isActive = index === selectedSceneIndex;
                return (
                  <article
                    key={scene.id}
                    className={`bg-white rounded-2xl border overflow-hidden transition-colors flex flex-col ${
                      isActive ? 'border-[#1D3557]' : 'border-slate-200'
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedSceneIndex(index)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedSceneIndex(index);
                        }
                      }}
                      className="relative aspect-video bg-slate-100 overflow-hidden cursor-pointer group"
                    >
                      <ResilientImage
                        src={scene.imageUrl}
                        alt={`Scene ${scene.number}: ${scene.titleEn}`}
                        title={scene.titleBn}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                          <span className="font-mono tabular-nums font-medium text-slate-700">
                            Scene {scene.number} · {scene.timeRange}
                          </span>
                          <span className="truncate">{scene.shotType}</span>
                        </div>

                        <div>
                          <h3 className="font-display text-xl font-semibold text-slate-900">
                            {scene.titleBn}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                            {scene.visualDirectionBn}
                          </p>
                          {showEnglishDialogues && (
                            <p className="text-xs text-slate-500 mt-1">
                              {scene.visualDirectionEn}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-slate-100">
                          {scene.dialogues.map((line, lineIdx) => (
                            <div key={lineIdx} className="text-sm leading-relaxed">
                              <span
                                className={`font-semibold mr-2 ${
                                  line.speaker === 'wife' ? 'text-[#BE185D]' : 'text-[#1D3557]'
                                }`}
                              >
                                {line.speakerLabelBn}:
                              </span>
                              <span className="text-slate-900">{line.lineBn}</span>
                              {showEnglishDialogues && (
                                <p className="text-xs text-slate-500 mt-0.5 pl-4">
                                  {line.speakerLabelEn}: {line.lineEn}
                                </p>
                              )}
                            </div>
                          ))}
                          {scene.endingBeatBn && (
                            <p className="text-xs font-medium text-[#0F766E] pt-1">
                              {scene.endingBeatBn}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => void handleToggleSceneVoice(index)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              playingSceneVoiceId === scene.id
                                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {playingSceneVoiceId === scene.id ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                <span>Pause Voice</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Play Voice</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedSceneIndex(index)}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          >
                            {isActive ? 'Selected in Hero' : 'Preview in Hero'}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => jumpToAnimatorWithScene(index)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1D3557] bg-[#1D3557]/8 hover:bg-[#1D3557]/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Animate This Scene</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Character Bible & Visual Lookbook */}
        <section id="characters" className="py-14 md:py-18 border-t border-slate-200/80 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-medium text-[#0F766E] mb-2">
                02. Character Bible &amp; Continuity Reference
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                Stylized Ghibli-3D Lead Turnarounds
              </h2>
              <p className="text-slate-600 mt-2.5 text-[15px] leading-relaxed">
                Every outfit, eyewear frame, wristwatch, and accessory stays locked across all four scenes under golden afternoon window illumination.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {CHARACTER_BIBLE.map((char, idx) => (
                <article
                  key={char.id}
                  className="bg-[#FAF9F6] border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5 relative aspect-[3/4] sm:aspect-auto bg-slate-100">
                    <ResilientImage
                      src={char.portraitUrl}
                      alt={char.roleEn}
                      title={char.roleBn}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-[#0F766E]">{char.roleEn}</p>
                        <h3 className="font-display text-2xl font-semibold text-slate-900 mt-0.5">
                          {char.roleBn}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {char.ageSummary}
                        </p>
                      </div>

                      <div className="space-y-3 text-xs text-slate-700 leading-relaxed pt-3 border-t border-slate-200/80">
                        <div>
                          <span className="font-semibold text-slate-900 block mb-1">
                            Facial &amp; Silhouette Specs
                          </span>
                          <ul className="space-y-1 text-slate-600">
                            {char.features.map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <span className="font-semibold text-slate-900 block mb-1">
                            Wardrobe &amp; Key Props
                          </span>
                          <ul className="space-y-1 text-slate-600">
                            {[...char.wardrobe, ...char.props].map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => jumpToAnimatorWithCharacter(idx)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D3557] hover:bg-[#162944] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Animate Character Reference</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Lookbook / Color Palette & Lighting Specs */}
            <div id="lookbook" className="mt-12 pt-10 border-t border-slate-200">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Environment Palette &amp; Volumetric Lighting
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    {STORY_METADATA.lightingSummaryBn} — unified across the warm cream living room and exterior bougainvillea garden.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {COLOR_PALETTE.map((swatch) => (
                  <div
                    key={swatch.hex}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-[#FAF9F6]"
                  >
                    <div
                      className="h-16 w-full border-b border-slate-200/70"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">
                          {swatch.name}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {swatch.hex}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        {swatch.nameBn} · {swatch.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Gemini Omni 1.2 Flash Image-to-Video Studio */}
        <VideoAnimatorStudio externalPreset={animatorPreset} />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>ChitraKatha Studio · Ghibli-Inspired 3D Storyboard &amp; Gemini Omni Video Production</p>
          <p className="font-mono">Aspect Ratios: 16:9 / 9:16 · 720p MP4</p>
        </div>
      </footer>

      <AnimaticPlayerModal
        isOpen={isAnimaticOpen}
        initialSceneIndex={selectedSceneIndex}
        onClose={() => setIsAnimaticOpen(false)}
        onAnimateScene={(idx) => jumpToAnimatorWithScene(idx)}
      />

      {exportNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-[#111820] text-white border border-white/15 rounded-xl shadow-xl text-xs"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{exportNotice}</span>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            aria-label="Dismiss export notification"
            className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
