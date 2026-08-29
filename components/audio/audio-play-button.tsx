"use client";

import { Pause, Play } from "lucide-react";
import type { Teaching } from "@/lib/types";
import { useAudio, type AudioTrack } from "@/components/audio/audio-provider";

export function AudioPlayButton({ teaching }: { teaching: Teaching }) {
  const audio = useAudio();
  if (!teaching.audioUrl) return null;
  const active = audio.track?.id === teaching.id;
  const track: AudioTrack = { id: teaching.id, title: teaching.title, author: teaching.author.name, slug: teaching.slug, image: teaching.featuredImage, imageAlt: teaching.imageAlt, src: teaching.audioUrl, download: teaching.audioDownloadEnabled };
  return <button type="button" className="btn-primary" onClick={() => active ? audio.toggle() : audio.play(track)}>{active && audio.playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}{active && audio.playing ? "Pause episode" : "Play episode"}</button>;
}
