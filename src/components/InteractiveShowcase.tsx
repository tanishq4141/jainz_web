"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";

const VIDEO_SRC = process.env.NEXT_PUBLIC_REEL_URL || "/videos/video.mp4";

const rawScript = `SCENE 04 — EXT. NEO-SHINJUKU CANAL ALLEY — NIGHT

Heavy acid rain sheets off corrugated steel. KIRA (32), an
augmented detective in a reinforced trench coat, stands under
flickering noodle-bar signs. Her left ocular implant clicks
and glows, reading residue on the wet pavement.

                    KIRA
          (quiet, a synthetic rasp)
     Whoever purged sector nine wasn't after
     credits. They took the genesis kernels.

SFX: a low sonic pulse rolls through the sewer grates.
CAMERA: slow 2.5D push-in on Kira's iris.
MUSIC: synth bassline ducks under dialogue.`;

const characterBible = {
  entity_id: "KIRA_VEXEN_01",
  archetype: "Augmented detective",
  face_latent_seed: 491820491,
  identity_tokens: ["pulid_face_matrix", "cybernetic_iris_left"],
  wardrobe: "Dark carbon-fibre trench coat, water-repellent seams",
  lighting: "High-contrast cyan rim light, magenta spill",
};

const layerViews = [
  {
    id: "depth",
    label: "Depth",
    model: "Depth Anything 3",
    src: "/assets/depth_map.jpg",
    text: "Depth is estimated directly from the illustration, giving each pixel a distance from camera. This is what lets a flat panel support a dolly or pan without 3D rigging.",
  },
  {
    id: "mask",
    label: "Character",
    model: "SAM 2",
    src: "/assets/character_mask.jpg",
    text: "The character is segmented onto a clean alpha layer, so edges stay sharp when the foreground moves faster than the background.",
  },
  {
    id: "plate",
    label: "Background plate",
    model: "LaMa",
    src: "/assets/inpainted_plate.jpg",
    text: "The area hidden behind the character is inpainted, so the camera can move sideways without revealing holes in the scene.",
  },
] as const;

const steps = [
  { id: "input", label: "Premise" },
  { id: "layers", label: "Layers" },
  { id: "final", label: "Final scene" },
] as const;

type StepId = (typeof steps)[number]["id"];
type LayerId = (typeof layerViews)[number]["id"];

const waveform = [
  10, 15, 25, 40, 65, 80, 50, 30, 20, 45, 90, 75, 60, 40, 85, 95, 70, 50, 35,
  60, 75, 90, 80, 45, 30, 20, 15, 35, 60, 80, 55, 30, 15, 45, 70, 90, 65, 40,
  25, 10, 20, 50, 80, 95, 60, 30, 15, 25, 60, 85, 70, 40, 20, 10,
];

const formatSec = (sec: number) => {
  const total = Math.max(0, Math.floor(sec));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

export const InteractiveShowcase: React.FC = () => {
  const [step, setStep] = useState<StepId>("final");
  const [layerId, setLayerId] = useState<LayerId>("depth");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [copiedBlock, setCopiedBlock] = useState<"script" | "bible" | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleStepChange = (nextStep: StepId) => {
    if (nextStep !== "final" && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    setStep(nextStep);
  };

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
      } catch {
        video.muted = true;
        setIsMuted(true);
        await video.play().catch(() => {});
      }
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const seekToRatio = (ratio: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const target = Math.min(video.duration, Math.max(0, ratio * video.duration));
    video.currentTime = target;
    setCurrentTime(target);
  };

  const handleCopy = async (kind: "script" | "bible", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(kind);
      setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const layer = layerViews.find((l) => l.id === layerId)!;
  const progress = duration > 0 ? currentTime / duration : 0;
  const activeBarIndex = Math.floor(progress * waveform.length);

  return (
    <section id="showcase" className="border-t border-line py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          index="03"
          eyebrow="Showcase"
          title="From premise to finished scene."
          description="Follow one scene through the pipeline: the written premise and the character bible extracted from it, the layers recovered from each panel, and the composited result."
        />

        <div
          role="tablist"
          aria-label="Pipeline steps"
          className="mt-14 flex gap-8 border-b border-line"
        >
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={step === s.id}
              onClick={() => handleStepChange(s.id)}
              className={`-mb-px flex items-baseline gap-2 border-b pb-4 text-[15px] transition-colors ${
                step === s.id
                  ? "border-accent text-fg"
                  : "border-transparent text-muted hover:text-fg"
              }`}
            >
              <span className="font-mono text-xs text-subtle">0{idx + 1}</span>
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-10" role="tabpanel">
          {step === "input" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-xl border border-line bg-surface lg:col-span-7">
                <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[13px] text-subtle">
                  <span>Premise</span>
                  <div className="flex items-center gap-3">
                    <span>Screenplay format</span>
                    <button
                      type="button"
                      onClick={() => handleCopy("script", rawScript)}
                      aria-label="Copy screenplay premise"
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] text-muted transition-colors hover:bg-raised hover:text-fg"
                    >
                      {copiedBlock === "script" ? (
                        <Check className="h-3.5 w-3.5 text-accent" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedBlock === "script" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-fg/85">
                  {rawScript}
                </pre>
              </div>
              <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface lg:col-span-5">
                <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[13px] text-subtle">
                  <span>Extracted character bible</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono">json</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "bible",
                          JSON.stringify(characterBible, null, 2),
                        )
                      }
                      aria-label="Copy character bible JSON"
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] text-muted transition-colors hover:bg-raised hover:text-fg"
                    >
                      {copiedBlock === "bible" ? (
                        <Check className="h-3.5 w-3.5 text-accent" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedBlock === "bible" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
                <pre className="flex-1 overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-fg/85">
                  {JSON.stringify(characterBible, null, 2)}
                </pre>
                <p className="border-t border-line px-5 py-4 text-[13px] leading-relaxed text-muted">
                  The identity seed is carried into every subsequent panel in
                  which Kira appears.
                </p>
              </div>
            </div>
          )}

          {step === "layers" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-line lg:col-span-8">
                <Image
                  src={layer.src}
                  alt={`${layer.label} layer`}
                  fill
                  sizes="(min-width: 1024px) 720px, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-4">
                <div className="flex flex-col">
                  {layerViews.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setLayerId(l.id)}
                      aria-pressed={layerId === l.id}
                      className={`flex items-baseline justify-between border-t border-line py-4 text-left transition-colors last:border-b ${
                        layerId === l.id ? "text-fg" : "text-muted hover:text-fg"
                      }`}
                    >
                      <span className="text-[15px]">{l.label}</span>
                      <span className="text-[13px] text-subtle">{l.model}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-6 text-[14px] leading-relaxed text-muted">
                  {layer.text}
                </p>
              </div>
            </div>
          )}

          {step === "final" && (
            <div>
              <div className="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-line">
                <video
                  ref={videoRef}
                  src={VIDEO_SRC}
                  playsInline
                  preload="metadata"
                  muted={isMuted}
                  onClick={togglePlay}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onLoadedMetadata={(e) => {
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d)) setDuration(d);
                  }}
                  onTimeUpdate={(e) => {
                    setCurrentTime(e.currentTarget.currentTime);
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d) && d !== duration) setDuration(d);
                  }}
                  className="h-full w-full cursor-pointer object-contain"
                />
              </div>

              <div className="mt-4 flex flex-col gap-4 rounded-xl border border-line px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause scene video" : "Play scene video"}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fg text-ink transition-colors hover:bg-white"
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-fg"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <span className="ml-1 font-mono text-[12px] tabular-nums text-muted">
                    {formatSec(currentTime)} / {duration > 0 ? formatSec(duration) : "--:--"}
                  </span>
                </div>

                <div
                  role="slider"
                  aria-label="Video playback progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") seekToRatio(progress + 0.05);
                    if (e.key === "ArrowLeft") seekToRatio(progress - 0.05);
                  }}
                  className="flex h-8 flex-1 cursor-pointer items-center gap-[3px]"
                >
                  {waveform.map((val, i) => {
                    const isPassed = i <= activeBarIndex && progress > 0;
                    const pulseBoost =
                      isPlaying && Math.abs(i - activeBarIndex) <= 2 ? 18 : 0;
                    const heightPct = isPlaying
                      ? Math.min(100, val + pulseBoost)
                      : Math.max(14, val * 0.45);
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Seek to ${Math.round((i / waveform.length) * 100)}%`}
                        onClick={() => seekToRatio(i / waveform.length)}
                        className={`h-full flex-1 rounded-full transition-all duration-150 ${
                          isPassed
                            ? "bg-accent"
                            : isPlaying
                              ? "bg-fg/65"
                              : "bg-fg/25 hover:bg-fg/45"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-4 text-[13px] text-muted">
                  <span>−23 LUFS</span>
                  <span>−1 dBTP</span>
                  <span>Score ducked under dialogue</span>
                </div>
              </div>
              <p className="mt-3 text-[13px] text-subtle">
                Click the video or press play to watch the rendered output, and
                click any bar to seek.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
