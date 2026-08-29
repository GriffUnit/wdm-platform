"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play, RotateCcw, RotateCw, Volume2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { formatDuration } from "@/lib/utils";

export interface AudioTrack {
  id: string;
  title: string;
  author: string;
  slug: string;
  image: string;
  imageAlt: string;
  src: string;
  download?: boolean;
}

interface AudioContextValue {
  track: AudioTrack | null;
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  rate: number;
  play: (track: AudioTrack) => void;
  toggle: () => void;
  seek: (time: number) => void;
  skip: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setRate: (rate: number) => void;
  close: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function useAudio() {
  const value = useContext(AudioContext);
  if (!value) throw new Error("useAudio must be used within AudioProvider");
  return value;
}

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [rate, setRateState] = useState(1);

  const play = useCallback((next: AudioTrack) => {
    if (track?.id !== next.id) {
      setTrack(next);
      setCurrentTime(0);
    }
    setPlaying(true);
  }, [track?.id]);
  const toggle = useCallback(() => track && setPlaying((value) => !value), [track]);
  const seek = useCallback((time: number) => {
    if (audioRef.current) audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);
  const skip = useCallback((seconds: number) => seek(Math.max(0, Math.min(duration || Infinity, currentTime + seconds))), [currentTime, duration, seek]);
  const setVolume = useCallback((value: number) => { if (audioRef.current) audioRef.current.volume = value; setVolumeState(value); }, []);
  const setRate = useCallback((value: number) => { if (audioRef.current) audioRef.current.playbackRate = value; setRateState(value); }, []);
  const close = useCallback(() => { setPlaying(false); setTrack(null); setCurrentTime(0); }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (playing) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [playing, track]);

  const value = useMemo(() => ({ track, playing, currentTime, duration, volume, rate, play, toggle, seek, skip, setVolume, setRate, close }), [track, playing, currentTime, duration, volume, rate, play, toggle, seek, skip, setVolume, setRate, close]);

  return (
    <AudioContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={track?.src}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onEnded={() => setPlaying(false)}
      />
      {track && (
        <aside className="mini-player" aria-label={`Now playing ${track.title}`}>
          <div className="shell grid items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <div className="flex min-w-0 items-center gap-3">
              <Image src={track.image} alt={track.imageAlt} width={48} height={48} className="size-12 rounded-lg object-cover"/>
              <div className="min-w-0"><Link href={`/teachings/${track.slug}`} className="block truncate text-sm font-bold">{track.title}</Link><span className="block truncate text-xs text-white/60">{track.author}</span></div>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <button className="mini-control hidden sm:grid" onClick={() => skip(-15)} aria-label="Back 15 seconds"><RotateCcw size={16}/></button>
              <button className="mini-control mini-control--primary" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}</button>
              <button className="mini-control hidden sm:grid" onClick={() => skip(15)} aria-label="Forward 15 seconds"><RotateCw size={16}/></button>
              <span className="hidden text-[10px] tabular-nums text-white/60 sm:inline">{formatDuration(Math.round(currentTime))}</span>
              <input className="audio-range min-w-0 flex-1" type="range" min={0} max={duration || 1} step={1} value={currentTime} onChange={(event) => seek(Number(event.target.value))} aria-label="Audio progress" />
              <span className="hidden text-[10px] tabular-nums text-white/60 sm:inline">{formatDuration(Math.round(duration))}</span>
            </div>
            <div className="hidden items-center gap-2 sm:flex"><Volume2 size={15}/><input className="audio-range w-16" type="range" min={0} max={1} step={0.05} value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume"/><button className="mini-control" onClick={close} aria-label="Close player"><X size={16}/></button></div>
          </div>
        </aside>
      )}
    </AudioContext.Provider>
  );
}
