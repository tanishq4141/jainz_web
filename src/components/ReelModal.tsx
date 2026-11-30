"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { AudioController, startSceneAudio } from "@/lib/cineAudio";

interface ReelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestAccess: () => void;
}

// Set NEXT_PUBLIC_REEL_URL in .env.local (e.g. Mux or Cloudflare Stream MP4)
// to play your hosted video; otherwise the modal plays a sequenced 2.5D preview.
const REEL_SRC = process.env.NEXT_PUBLIC_REEL_URL || null;

interface Beat {
  id: string;
  label: string;
  src: string;
  caption: string;
  transform: string;
}

const beats: Beat[] = [
  {
    id: "establish",
    label: "01 Establish",
    src: "/assets/hero_motion_comic.jpg",
    caption: "EXT. NEO-SHINJUKU CANAL ALLEY — NIGHT. Acid rain over corrugated steel.",
    transform: "scale(1.04) translate(0%, 0%)",
  },
  {
    id: "plate",
    label: "02 Background plate",
    src: "/assets/inpainted_plate.jpg",
    caption: "LaMa inpainting reconstructs occluded alley geometry for lateral camera pan.",
    transform: "scale(1.10) translate(-2%, -1%)",
  },
  {
    id: "depth",
    label: "03 Metric depth",
    src: "/assets/depth_map.jpg",
    caption: "Depth Anything 3 separates foreground detective from canal horizon.",
    transform: "scale(1.12) translate(1.5%, -1.5%)",
  },
  {
    id: "dialogue",
    label: "04 Dialogue sync",
    src: "/assets/hero_motion_comic.jpg",
    caption: "Whoever wiped the sector nine archive knew our cipher. They took the genesis kernels.",
    transform: "scale(1.16) translate(-1%, -2%)",
  },
];

const BEAT_DURATION_MS = 4000;
const TOTAL_DURATION_MS = beats.length * BEAT_DURATION_MS;

const formatTime = (ms: number) => {
  const sec = Math.max(0, Math.floor(ms / 1000));
  return `0:${sec < 10 ? "0" : ""}${sec}`;
};

export const ReelModal: React.FC<ReelModalProps> = ({
  isOpen,
  onClose,
  onRequestAccess,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(0);
  const audioRef = useRef<AudioController | null>(null);

  const stopAudio = useCallback(() => {
    audioRef.current?.stop();
    audioRef.current = null;
  }, []);

  const handleClose = useCallback(() => {
    stopAudio();
    setElapsedMs(0);
    setIsPlaying(true);
    setIsMuted(true);
    onClose();
  }, [onClose, stopAudio]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === " " && !REEL_SRC) {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      stopAudio();
    };
  }, [isOpen, handleClose, stopAudio]);

  useEffect(() => {
    if (!isOpen || REEL_SRC || !isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + 100;
        if (next >= TOTAL_DURATION_MS) {
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying]);

  useEffect(() => {
    if (!isOpen || REEL_SRC) return;
    if (isPlaying && !isMuted) {
      audioRef.current = startSceneAudio({ withVoice: true });
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [isOpen, isPlaying, isMuted, stopAudio]);

  if (!isOpen) return null;

  const beatIndex = Math.min(
    beats.length - 1,
    Math.floor(elapsedMs / BEAT_DURATION_MS),
  );
  const activeBeat = beats[beatIndex];
  const progressPct = (elapsedMs / TOTAL_DURATION_MS) * 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="CineAgent reel"
    >
      <div onClick={handleClose} className="fixed inset-0 bg-black/90 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-5xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute -top-11 right-0 rounded-full p-1.5 text-muted transition-colors hover:text-fg"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="relative aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-line">
          {REEL_SRC ? (
            <video src={REEL_SRC} controls autoPlay playsInline className="h-full w-full" />
          ) : (
            <>
              <div
                onClick={() => setIsPlaying((p) => !p)}
                className="absolute inset-0 cursor-pointer transition-transform duration-1000 ease-out"
                style={{ transform: activeBeat.transform }}
              >
                <Image
                  src={activeBeat.src}
                  alt={activeBeat.label}
                  fill
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-4 flex items-center justify-between px-4">
                <span className="rounded bg-black/70 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-accent backdrop-blur-sm">
                  {activeBeat.label}
                </span>
                <span className="rounded bg-black/70 px-2.5 py-1 font-mono text-[11px] text-white/80 backdrop-blur-sm">
                  2.5D Preview · {formatTime(elapsedMs)} / {formatTime(TOTAL_DURATION_MS)}
                </span>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-center px-4">
                <span className="max-w-2xl rounded bg-black/75 px-3.5 py-2 text-center text-[13px] text-white/95 backdrop-blur-sm">
                  {activeBeat.caption}
                </span>
              </div>

              {/* Player control bar */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-3 pt-6">
                <div
                  role="slider"
                  aria-label="Reel progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progressPct)}
                  tabIndex={0}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                    setElapsedMs(Math.round(ratio * TOTAL_DURATION_MS));
                  }}
                  className="mb-2.5 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/20"
                >
                  <div
                    className="h-full bg-accent transition-[width] duration-100"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? "Pause preview" : "Play preview"}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-fg text-ink transition-colors hover:bg-white"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setElapsedMs(0);
                        setIsPlaying(true);
                      }}
                      aria-label="Restart preview"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white/80 transition-colors hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? "Unmute preview audio" : "Mute preview audio"}
                      className="flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 text-[12px] text-white/85 transition-colors hover:text-white"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="h-3.5 w-3.5" />
                          <span>Sound off</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5 text-accent" />
                          <span>Sound on</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="hidden items-center gap-1.5 sm:flex">
                    {beats.map((b, idx) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setElapsedMs(idx * BEAT_DURATION_MS)}
                        className={`rounded-full px-2.5 py-1 text-[11px] transition-colors ${
                          idx === beatIndex
                            ? "bg-white/20 text-white"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-muted">
            Scene 04 · <span className="text-fg/85">Neo-Shinjuku</span>
            {!REEL_SRC && " · Interactive 2.5D preview. Full 3-minute 4K reel shared on request."}
          </p>
          {!REEL_SRC && (
            <button
              type="button"
              onClick={() => {
                handleClose();
                onRequestAccess();
              }}
              className="self-start rounded-full bg-fg px-5 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-white sm:self-auto"
            >
              Request the full reel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
