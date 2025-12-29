
import React, { useEffect, useRef, useState } from 'react';
import { Avatar } from '../types';

interface TalkingAvatarProps {
  avatar: Avatar;
  audioBuffer: ArrayBuffer | null;
  isPlaying: boolean;
  onAudioEnded: () => void;
  audioContext: AudioContext | null;
}

const TalkingAvatar: React.FC<TalkingAvatarProps> = ({ 
  avatar, 
  audioBuffer, 
  isPlaying,
  onAudioEnded,
  audioContext
}) => {
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [volume, setVolume] = useState(0);
  const smoothedVolumeRef = useRef(0);

  useEffect(() => {
    if (isPlaying) {
      if (audioBuffer) {
        playAudio(audioBuffer);
      } else {
        // Fallback: Simulated animation for window.speechSynthesis
        animateSimulated();
      }
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [audioBuffer, isPlaying]);

  const playAudio = async (buffer: ArrayBuffer) => {
    try {
      const ctx = audioContext || new (window.AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === 'suspended') await ctx.resume();

      const safeLength = buffer.byteLength - (buffer.byteLength % 2);
      const alignedBuffer = safeLength === buffer.byteLength ? buffer : buffer.slice(0, safeLength);
      
      const sampleRate = 24000;
      const pcm16 = new Int16Array(alignedBuffer);
      const audioBuf = ctx.createBuffer(1, pcm16.length, sampleRate);
      const channelData = audioBuf.getChannelData(0);
      
      for (let i = 0; i < pcm16.length; i++) {
        channelData[i] = pcm16[i] / 32768.0;
      }
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuf;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256; 
      
      source.connect(analyser);
      analyser.connect(ctx.destination);
      source.onended = () => {
        setVolume(0);
        smoothedVolumeRef.current = 0;
        onAudioEnded();
      };

      source.start(0);
      sourceRef.current = source;
      analyserRef.current = analyser;
      animate();
    } catch (e) {
      console.error("Playback Error:", e);
      onAudioEnded();
    }
  };

  const stopAudio = () => {
    if (sourceRef.current) {
      try { sourceRef.current.stop(); } catch (e) {}
      sourceRef.current = null;
    }
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setVolume(0);
    smoothedVolumeRef.current = 0;
  };

  const animate = () => {
    if (!analyserRef.current) return;
    const bufferLength = analyserRef.current.fftSize;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteTimeDomainData(dataArray);

    let sumSquares = 0;
    for (let i = 0; i < bufferLength; i++) {
      const normalized = (dataArray[i] - 128) / 128.0;
      sumSquares += normalized * normalized;
    }
    const rms = Math.sqrt(sumSquares / bufferLength);
    let target = Math.min(1, rms * 12.0);
    if (target < 0.05) target = 0;

    const current = smoothedVolumeRef.current;
    const next = current + (target - current) * 0.15;
    smoothedVolumeRef.current = next;
    setVolume(next);

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const animateSimulated = () => {
    const target = 0.2 + Math.random() * 0.6;
    const current = smoothedVolumeRef.current;
    const next = current + (target - current) * 0.15;
    smoothedVolumeRef.current = next;
    setVolume(next);
    animationFrameRef.current = requestAnimationFrame(animateSimulated);
  };

  const scale = 1 + (volume * 0.08); 
  const translateY = volume * -8;   

  return (
    <div className="relative w-full max-w-md mx-auto aspect-square rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-700 bg-black group">
      <div 
        className="w-full h-full will-change-transform transition-transform duration-100 ease-out"
        style={{
          transform: `scale(${scale}) translateY(${translateY}px)`,
        }}
      >
        <img 
          src={avatar.url} 
          alt={avatar.name} 
          className="w-full h-full object-cover object-center" 
        />
      </div>

      {isPlaying && (
        <div className="absolute top-4 right-4 px-3 py-1 bg-yellow-500 text-slate-900 text-[10px] font-black rounded-full animate-pulse shadow-lg backdrop-blur-sm z-30">
          LIVE
        </div>
      )}
    </div>
  );
};

export default TalkingAvatar;
