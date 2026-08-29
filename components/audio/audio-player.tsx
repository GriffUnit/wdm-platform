"use client";

import Image from "next/image";
import { Download, Pause, Play, RotateCcw, RotateCw, Volume2 } from "lucide-react";
import type { Teaching } from "@/lib/types";
import { formatDuration } from "@/lib/utils";
import { useAudio, type AudioTrack } from "@/components/audio/audio-provider";

export function AudioPlayer({ teaching, artwork = true }: { teaching: Teaching; artwork?: boolean }) {
  const audio = useAudio();
  if (!teaching.audioUrl) return null;
  const track: AudioTrack = { id: teaching.id, title: teaching.title, author: teaching.author.name, slug: teaching.slug, image: teaching.featuredImage, imageAlt: teaching.imageAlt, src: teaching.audioUrl, download: teaching.audioDownloadEnabled };
  const active = audio.track?.id === teaching.id;
  const playing = active && audio.playing;
  const currentTime = active ? audio.currentTime : 0;
  const duration = active ? audio.duration : teaching.audioDuration ?? 0;
  const toggle = () => active ? audio.toggle() : audio.play(track);

  return (
    <div className="audio-player">
      {artwork && <Image src={teaching.featuredImage} alt={teaching.imageAlt} width={180} height={180} className="audio-player__art"/>}
      <div className="min-w-0 flex-1">
        <p className="eyebrow">Now ready to listen</p>
        <h2 className="mt-2 truncate font-display text-3xl font-semibold">{teaching.title}</h2>
        <p className="mt-1 text-sm text-muted">{teaching.author.name}</p>
        <div className="mt-6 flex items-center gap-3">
          <button type="button" className="audio-circle audio-circle--small" onClick={() => active ? audio.skip(-15) : audio.play(track)} aria-label="Back 15 seconds"><RotateCcw size={18}/><span>15</span></button>
          <button type="button" className="audio-circle audio-circle--primary" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={24} fill="currentColor"/> : <Play size={24} fill="currentColor"/>}</button>
          <button type="button" className="audio-circle audio-circle--small" onClick={() => active ? audio.skip(15) : audio.play(track)} aria-label="Forward 15 seconds"><RotateCw size={18}/><span>15</span></button>
          <div className="ml-auto flex items-center gap-2">
            <select value={active ? audio.rate : 1} onChange={(event) => { if (!active) audio.play(track); audio.setRate(Number(event.target.value)); }} className="audio-select" aria-label="Playback speed">{[0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}×</option>)}</select>
            {teaching.audioDownloadEnabled && <a href={teaching.audioUrl} download className="icon-button" aria-label="Download audio"><Download size={18}/></a>}
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3 text-xs tabular-nums text-muted"><span>{formatDuration(Math.round(currentTime)) || "0 min"}</span><input className="audio-range flex-1" type="range" min={0} max={duration || 1} step={1} value={currentTime} onChange={(event) => { if (!active) audio.play(track); audio.seek(Number(event.target.value)); }} aria-label="Audio progress"/><span>{formatDuration(Math.round(duration)) || "0 min"}</span></div>
        <div className="mt-3 hidden items-center justify-end gap-2 sm:flex"><Volume2 size={15} className="text-muted"/><input className="audio-range w-24" type="range" min={0} max={1} step={0.05} value={audio.volume} onChange={(event) => audio.setVolume(Number(event.target.value))} aria-label="Volume"/></div>
      </div>
    </div>
  );
}
