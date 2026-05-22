import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Sparkles, Play, Pause, Music, Flame, CloudRain, Coffee } from 'lucide-react';

interface SoundChannel {
  id: string;
  name: string;
  icon: React.ReactNode;
  active: boolean;
  volume: number; // 0 to 1
}

export default function AmbientSounds() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);
  const [channels, setChannels] = useState<SoundChannel[]>([
    { id: 'rain', name: 'Rainy Window', icon: <CloudRain className="w-4 h-4" />, active: true, volume: 0.6 },
    { id: 'crackle', name: 'Vinyl Coffee Static', icon: <Flame className="w-4 h-4" />, active: true, volume: 0.4 },
    { id: 'chimes', name: 'Lo-Fi Zen Chimes', icon: <Sparkles className="w-4 h-4" />, active: true, volume: 0.5 },
    { id: 'hiss', name: 'Steamer Espresso Hum', icon: <Coffee className="w-4 h-4" />, active: false, volume: 0.3 },
  ]);

  // Audio nodes and context refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const channelGainsRef = useRef<{ [key: string]: GainNode }>({});
  const animationRef = useRef<number | null>(null);
  
  // Custom synth nodes
  const rainNodeRef = useRef<AudioNode | null>(null);
  const crackleIntervalRef = useRef<any>(null);
  const chimeIntervalRef = useRef<any>(null);
  const steamNodeRef = useRef<AudioNode | null>(null);

  // Visualizer ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize Audio Context lazy loaded
  const initAudio = () => {
    if (audioCtxRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // Master gain
      const masterGain = ctx.createGain();
      masterGain.gain.value = masterVolume;
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // Create nodes for each channel
      channels.forEach((channel) => {
        const chanGain = ctx.createGain();
        chanGain.gain.value = channel.active ? channel.volume : 0;
        chanGain.connect(masterGain);
        channelGainsRef.current[channel.id] = chanGain;
      });

      // 1. Setup Rain (Filtered noise)
      setupRainSynth(ctx, channelGainsRef.current['rain']);

      // 2. Setup Crackle (Periodic vinyl friction pops)
      setupCrackleSynth(ctx, channelGainsRef.current['crackle']);

      // 3. Setup Chimes (Generative soft chimes)
      setupChimesSynth(ctx, channelGainsRef.current['chimes']);

      // 4. Setup Steam Hiss (Soft low-pass rumbler + high-pass steam huff)
      setupSteamSynth(ctx, channelGainsRef.current['hiss']);

    } catch (err) {
      console.error('Failed to initialize cozy audio generator:', err);
    }
  };

  const setupRainSynth = (ctx: AudioContext, destination: AudioNode) => {
    // Generate white noise buffer
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    // Filter to make it sound like rain (low/bandpass filter)
    const biquadFilter = ctx.createBiquadFilter();
    biquadFilter.type = 'lowpass';
    biquadFilter.frequency.value = 450;
    biquadFilter.Q.value = 1.0;

    noiseSource.connect(biquadFilter);
    biquadFilter.connect(destination);
    noiseSource.start(0);
    rainNodeRef.current = noiseSource;
  };

  const setupCrackleSynth = (ctx: AudioContext, destination: AudioNode) => {
    // Background pinkish hum
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Filter towards pink-ish noise
      data[i] = (lastOut * 0.95 + white * 0.05) * 0.3;
      lastOut = data[i];
    }
    const humSource = ctx.createBufferSource();
    humSource.buffer = buffer;
    humSource.loop = true;
    humSource.connect(destination);
    humSource.start(0);

    // Crackle popping ticks
    crackleIntervalRef.current = setInterval(() => {
      if (ctx.state === 'running' && channels.find(c => c.id === 'crackle')?.active) {
        // Trigger a random pop
        if (Math.random() > 0.3) {
          const popGain = ctx.createGain();
          popGain.gain.setValueAtTime(0, ctx.currentTime);
          popGain.gain.linearRampToValueAtTime(Math.random() * 0.15 + 0.05, ctx.currentTime + 0.001);
          popGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + Math.random() * 0.08 + 0.02);

          const popOsc = ctx.createOscillator();
          popOsc.type = 'triangle';
          popOsc.frequency.setValueAtTime(Math.random() * 1500 + 100, ctx.currentTime);
          popOsc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.05);

          popOsc.connect(popGain);
          popGain.connect(destination);
          popOsc.start();
          popOsc.stop(ctx.currentTime + 0.2);
        }
      }
    }, 150);
  };

  const setupChimesSynth = (ctx: AudioContext, destination: AudioNode) => {
    const pentatonic = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C D E G A C D E

    chimeIntervalRef.current = setInterval(() => {
      if (ctx.state === 'running' && channels.find(c => c.id === 'chimes')?.active) {
        if (Math.random() > 0.4) {
          const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
          const chimeGain = ctx.createGain();
          chimeGain.gain.setValueAtTime(0, ctx.currentTime);
          chimeGain.gain.linearRampToValueAtTime(Math.random() * 0.08 + 0.03, ctx.currentTime + 0.1);
          chimeGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 5.0);

          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();

          // Bell tone (Fundamental + high overtone)
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(freq, ctx.currentTime);
          
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(freq * 2.13, ctx.currentTime); // Metallic overtone

          const overtoneGain = ctx.createGain();
          overtoneGain.gain.value = 0.25;

          osc1.connect(chimeGain);
          osc2.connect(overtoneGain);
          overtoneGain.connect(chimeGain);
          chimeGain.connect(destination);

          osc1.start();
          osc2.start();
          osc1.stop(ctx.currentTime + 5.5);
          osc2.stop(ctx.currentTime + 5.5);
        }
      }
    }, 2800);
  };

  const setupSteamSynth = (ctx: AudioContext, destination: AudioNode) => {
    // Pure rumble and dynamic white bursts
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
       data[i] = Math.random() * 2 - 1;
    }

    const steamSource = ctx.createBufferSource();
    steamSource.buffer = buffer;
    steamSource.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 180;
    lp.Q.value = 0.7;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3500;

    const lowGain = ctx.createGain();
    lowGain.gain.value = 0.4;
    const highGain = ctx.createGain();
    highGain.gain.value = 0.08;

    steamSource.connect(lp);
    lp.connect(lowGain);
    lowGain.connect(destination);

    steamSource.connect(hp);
    hp.connect(highGain);
    highGain.connect(destination);

    // Slowly pulsate high steam hiss to mock an espresso machine huffing
    const modulator = ctx.createOscillator();
    modulator.type = 'sine';
    modulator.frequency.value = 0.15; // very slow
    const modGain = ctx.createGain();
    modGain.gain.value = 0.04;
    modulator.connect(modGain);
    modGain.connect(highGain.gain);

    modulator.start();
    steamSource.start(0);
    steamNodeRef.current = steamSource;
  };

  // Keep state sync with Web Audio Node gains
  useEffect(() => {
    if (!audioCtxRef.current) return;

    channels.forEach((channel) => {
      const gNode = channelGainsRef.current[channel.id];
      if (gNode) {
        gNode.gain.setValueAtTime(channel.active ? channel.volume : 0, audioCtxRef.current!.currentTime);
      }
    });
  }, [channels]);

  // Master volume sync
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(masterVolume, audioCtxRef.current.currentTime);
    }
  }, [masterVolume]);

  const handlePlayToggle = () => {
    if (!isPlaying) {
      initAudio();
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      setIsPlaying(true);
    } else {
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend();
      }
      setIsPlaying(false);
    }
  };

  const toggleChannel = (id: string) => {
    setChannels(prev => prev.map(ch => 
      ch.id === id ? { ...ch, active: !ch.active } : ch
    ));
    if (!isPlaying) {
      handlePlayToggle();
    }
  };

  const handleChannelVolumeChange = (id: string, value: number) => {
    setChannels(prev => prev.map(ch => 
      ch.id === id ? { ...ch, volume: value } : ch
    ));
    if (!isPlaying) {
      handlePlayToggle();
    }
  };

  // Cozy ripple animation on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    window.addEventListener('resize', () => {
      if (canvas) {
        width = canvas.width = canvas.offsetWidth;
        height = canvas.height = canvas.offsetHeight;
      }
    });

    const ripples: { x: number; y: number; r: number; alpha: number; color: string }[] = [];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Simple mock audio levels from playing channels
      let activeSum = 0;
      if (isPlaying) {
        channels.forEach(ch => {
          if (ch.active) activeSum += ch.volume;
        });
      }

      // Add a ripple occasionally if active
      if (isPlaying && activeSum > 0 && Math.random() < 0.05 + (activeSum * 0.08)) {
        ripples.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1,
          alpha: 1,
          color: Math.random() > 0.5 ? 'rgba(217, 119, 6, 0.15)' : 'rgba(245, 230, 211, 0.12)'
        });
      }

      // Move & draw ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rap = ripples[i];
        rap.r += isPlaying ? 0.65 : 0.15;
        rap.alpha -= isPlaying ? 0.005 : 0.015;

        if (rap.alpha <= 0 || rap.r > 200) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(rap.x, rap.y, rap.r, 0, Math.PI * 2);
        ctx.strokeStyle = rap.color.replace(/[\d.]+\)$/, `${rap.alpha})`);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Warm glow center
      const centerX = width / 2;
      const centerY = height / 2;
      const grad = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, 120);
      grad.addColorStop(0, isPlaying ? 'rgba(78, 41, 16, 0.12)' : 'rgba(78, 41, 16, 0.03)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Overlay small warm lights inside
      if (isPlaying) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, 10 + Math.sin(Date.now() / 600) * 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(217,119,6,0.2)';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#d97706';
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (crackleIntervalRef.current) clearInterval(crackleIntervalRef.current);
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
    };
  }, [isPlaying, channels]);

  return (
    <div id="ambient-sounds-card" className="relative overflow-hidden bg-neutral-900/60 backdrop-blur-md rounded-2xl border border-amber-950/20 shadow-xl p-5 md:p-6 transition-all duration-500 hover:border-amber-900/30">
      
      {/* Background visualizer canvas */}
      <div className="absolute inset-0 z-0 opacity-85 pointer-events-none rounded-2xl">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-950/30 text-amber-500 border border-amber-950/40">
              <Music className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h3 className="font-heading font-semibold text-neutral-100 tracking-tight text-base sm:text-lg">
                Ambient Focus Soundscape
              </h3>
              <p className="text-xs text-neutral-400 font-mono">
                Analog synthesizer white-noise and live pop engines
              </p>
            </div>
          </div>

          <button
            id="play-cozy-sound-btn"
            onClick={handlePlayToggle}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all duration-300 font-medium font-sans text-sm ${
              isPlaying
                ? 'bg-amber-600/20 text-amber-400 border border-amber-600/40 hover:bg-amber-600/30'
                : 'bg-amber-700 hover:bg-amber-600 text-neutral-900 hover:scale-[1.02] active:scale-95'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" /> Pause Ambient
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> Play Cozy
              </>
            )}
          </button>
        </div>

        {/* Channels sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-2">
          {channels.map((channel) => (
            <div
              key={channel.id}
              className={`flex flex-col gap-1.5 p-3 rounded-xl border transition-all duration-300 ${
                channel.active
                  ? 'bg-amber-950/15 border-amber-900/35 text-amber-100'
                  : 'bg-neutral-950/10 border-neutral-800/20 text-neutral-500'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <button
                  onClick={() => toggleChannel(channel.id)}
                  className="flex items-center gap-2 text-xs font-heading font-medium hover:text-amber-400 transition-colors text-left"
                >
                  <span className={`${channel.active ? 'text-amber-500' : 'text-neutral-600'}`}>
                    {channel.icon}
                  </span>
                  <span>{channel.name}</span>
                </button>
                <span className="text-[10px] font-mono opacity-60">
                  {channel.active ? Math.round(channel.volume * 100) + '%' : 'Off'}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={channel.volume}
                  onChange={(e) => handleChannelVolumeChange(channel.id, parseFloat(e.target.value))}
                  disabled={!channel.active}
                  className="w-full accent-amber-500 bg-neutral-950/40 cursor-pointer disabled:opacity-20 h-1.5 rounded-lg border-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Master Control */}
        <div className="flex items-center justify-between gap-4 mt-1 pt-3 border-t border-neutral-800/40">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <VolumeX className="w-3.5 h-3.5" />
            <span>Master Gain</span>
          </div>
          <div className="flex-1 max-w-[200px] flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={masterVolume}
              onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
              className="w-full accent-amber-600 bg-neutral-950/40 cursor-pointer h-1.5 rounded-lg border-none"
            />
            <span className="text-xs text-amber-500 font-mono w-8 text-right">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
