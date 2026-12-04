import { EqSettings, SynthComposition, Track } from '../types/music';

const EQ_FREQS = [60, 230, 910, 3600, 12000] as const;

export const EQ_PRESETS: Record<EqSettings['preset'], [number, number, number, number, number]> = {
  Flat: [0, 0, 0, 0, 0],
  'Bass Boost': [6, 4, 0, -1, 1],
  'Vocal Cut': [-2, 1, 5, 4, 1],
  Electronic: [5, 2, -2, 3, 5],
  Rock: [4, 2, -1, 3, 4],
  Custom: [0, 0, 0, 0, 0],
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class CutlyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayFilter: BiquadFilterNode | null = null;
  private delayWet: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private eqNodes: BiquadFilterNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;

  private htmlAudio: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;

  private currentTrack: Track | null = null;
  private isPlaying = false;
  private volume = 0.8;
  private muted = false;
  private eqBands: [number, number, number, number, number] = [0, 0, 0, 0, 0];

  private schedulerId: number | null = null;
  private rafId: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private trackStartTimestamp = 0;
  private trackOffsetSeconds = 0;

  private onTimeUpdateCb: ((time: number) => void) | null = null;
  private onEndedCb: (() => void) | null = null;
  private freqBins = new Uint8Array(64);

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 20;
      this.compressor.ratio.value = 4;

      this.eqNodes = EQ_FREQS.map((freq, idx) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1.0;
        filter.gain.value = this.eqBands[idx];
        return filter;
      });

      // Warm tape-style stereo space delay
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.27;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      this.delayFilter = this.ctx.createBiquadFilter();
      this.delayFilter.type = 'lowpass';
      this.delayFilter.frequency.value = 1900;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.22;

      this.delayNode.connect(this.delayFilter);
      this.delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayFilter.connect(this.delayWet);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqBins = new Uint8Array(this.analyser.frequencyBinCount);

      for (let i = 0; i < this.eqNodes.length - 1; i++) {
        this.eqNodes[i].connect(this.eqNodes[i + 1]);
      }
      this.eqNodes[this.eqNodes.length - 1].connect(this.compressor);
      this.delayWet.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      const length = this.ctx.sampleRate * 0.5;
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getInputNode(): AudioNode {
    this.ensureContext();
    return this.eqNodes[0];
  }

  public setCallbacks(onTimeUpdate: (seconds: number) => void, onEnded: () => void): void {
    this.onTimeUpdateCb = onTimeUpdate;
    this.onEndedCb = onEnded;
  }

  public setVolume(vol: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public setEqBands(bands: [number, number, number, number, number]): void {
    this.eqBands = bands;
    if (this.ctx && this.eqNodes.length === 5) {
      bands.forEach((gain, idx) => {
        this.eqNodes[idx].gain.setTargetAtTime(gain, this.ctx!.currentTime, 0.03);
      });
    }
  }

  public getSpectrum(barsCount = 24): number[] {
    if (!this.analyser || !this.isPlaying) {
      return Array.from({ length: barsCount }, () => 0.06);
    }
    this.analyser.getByteFrequencyData(this.freqBins);
    const out: number[] = [];
    const usable = Math.min(this.freqBins.length, 48);
    for (let i = 0; i < barsCount; i++) {
      const idx = Math.floor((i / barsCount) * usable);
      out.push(Math.max(0.08, this.freqBins[idx] / 255));
    }
    return out;
  }

  public loadTrack(track: Track, startSeconds = 0, autoPlay = false): void {
    const wasSameTrack = this.currentTrack?.id === track.id;
    this.stopInternal();
    this.currentTrack = track;
    this.trackOffsetSeconds = Math.max(0, Math.min(track.duration, startSeconds));
    this.currentStep = Math.floor(this.trackOffsetSeconds * (track.composition.bpm / 60) * 4);

    if (track.isLocal && track.localUrl) {
      this.setupLocalAudio(track.localUrl, this.trackOffsetSeconds);
    } else if (!wasSameTrack && this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
    }

    if (autoPlay) {
      this.play();
    } else {
      this.onTimeUpdateCb?.(this.trackOffsetSeconds);
    }
  }

  private setupLocalAudio(url: string, startSeconds: number): void {
    const ctx = this.ensureContext();
    if (!this.htmlAudio) {
      this.htmlAudio = new Audio();
      this.htmlAudio.crossOrigin = 'anonymous';
      this.mediaSource = ctx.createMediaElementSource(this.htmlAudio);
      this.mediaSource.connect(this.getInputNode());
      this.htmlAudio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.stopClockLoop();
        this.onEndedCb?.();
      });
    }
    if (this.htmlAudio.src !== url) {
      this.htmlAudio.src = url;
    }
    this.htmlAudio.currentTime = startSeconds;
  }

  public play(): void {
    if (!this.currentTrack) return;
    const ctx = this.ensureContext();

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.trackStartTimestamp = performance.now();

    if (this.currentTrack.isLocal && this.currentTrack.localUrl && this.htmlAudio) {
      this.htmlAudio.currentTime = this.trackOffsetSeconds;
      void this.htmlAudio.play();
      this.startClockLoop();
      return;
    }

    if (this.delayNode) {
      this.delayNode.delayTime.setValueAtTime((60 / this.currentTrack.composition.bpm) * 0.75, ctx.currentTime);
    }

    this.nextNoteTime = ctx.currentTime + 0.04;
    this.schedulerId = window.setInterval(() => this.scheduleAhead(), 35);
    this.startClockLoop();
  }

  public pause(): void {
    if (!this.isPlaying) return;
    this.trackOffsetSeconds = this.getCurrentTime();
    this.isPlaying = false;
    this.stopInternal();
  }

  public seekTo(seconds: number): void {
    if (!this.currentTrack) return;
    const clamped = Math.max(0, Math.min(this.currentTrack.duration, seconds));
    this.trackOffsetSeconds = clamped;
    this.trackStartTimestamp = performance.now();
    this.currentStep = Math.floor(clamped * (this.currentTrack.composition.bpm / 60) * 4);

    if (this.currentTrack.isLocal && this.htmlAudio) {
      this.htmlAudio.currentTime = clamped;
    }
    this.onTimeUpdateCb?.(clamped);
  }

  public getCurrentTime(): number {
    if (!this.currentTrack) return 0;
    if (this.currentTrack.isLocal && this.htmlAudio) {
      return this.htmlAudio.currentTime || this.trackOffsetSeconds;
    }
    if (!this.isPlaying) return this.trackOffsetSeconds;
    const elapsed = (performance.now() - this.trackStartTimestamp) / 1000;
    return Math.min(this.currentTrack.duration, this.trackOffsetSeconds + elapsed);
  }

  private stopInternal(): void {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.htmlAudio && !this.htmlAudio.paused) {
      this.htmlAudio.pause();
    }
    this.stopClockLoop();
  }

  private startClockLoop(): void {
    this.stopClockLoop();
    const tick = () => {
      if (!this.isPlaying || !this.currentTrack) return;
      const nowTime = this.getCurrentTime();
      this.onTimeUpdateCb?.(nowTime);

      if (!this.currentTrack.isLocal && nowTime >= this.currentTrack.duration) {
        this.isPlaying = false;
        this.trackOffsetSeconds = 0;
        this.stopInternal();
        this.onEndedCb?.();
        return;
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private stopClockLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private scheduleAhead(): void {
    if (!this.ctx || !this.currentTrack || !this.isPlaying) return;
    const comp = this.currentTrack.composition;
    const stepDuration = 60 / comp.bpm / 4;

    while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
      this.triggerStep(comp, this.currentStep, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.currentStep += 1;
    }
  }

  private triggerStep(comp: SynthComposition, step: number, time: number, stepDur: number): void {
    const barStep = step % 16;
    const barIndex = Math.floor(step / 16) % comp.chords.length;

    this.triggerDrums(comp.drumPattern, barStep, time);

    // Lush warm chord pads on downbeat + syncopation
    if (barStep === 0 || (comp.drumPattern !== 'minimal' && barStep === 10)) {
      const chord = comp.chords[barIndex];
      const dur = barStep === 0 ? stepDur * 14 : stepDur * 6;
      chord.forEach((semitone) => {
        this.playWarmVoice(midiToFreq(comp.rootMidi + semitone), time, dur, 'triangle', 0.036, 1250, true);
      });
    }

    // Punchy sub/analog bassline
    if (barStep % 2 === 0) {
      const bassIdx = (barIndex * 2 + Math.floor(barStep / 8)) % comp.bass.length;
      const bassSemi = comp.bass[bassIdx];
      const bassFreq = midiToFreq(comp.rootMidi - 24 + bassSemi);
      const isOctaveJump = barStep === 6 || barStep === 14;
      this.playWarmVoice(
        isOctaveJump ? bassFreq * 2 : bassFreq,
        time,
        stepDur * 1.85,
        comp.timbre === 'acid-bass' ? 'sawtooth' : 'triangle',
        comp.timbre === 'sub-trap' ? 0.19 : 0.14,
        comp.timbre === 'acid-bass' ? 780 : 420,
        false
      );
    }

    // Expressive lead melody (skip every few steps for breathing space)
    const shouldPlayLead = barStep % 2 === 0 && (barStep !== 14 || comp.timbre === 'neon-arp');
    if (shouldPlayLead) {
      const melIdx = Math.floor(step / 2) % comp.melody.length;
      const noteSemi = comp.melody[melIdx];
      const wave: OscillatorType =
        comp.timbre === 'neon-arp' || comp.timbre === 'crunch-guitar' ? 'sawtooth' : 'triangle';
      const cutoff =
        comp.timbre === 'crunch-guitar'
          ? 1850
          : comp.timbre === 'neon-arp'
          ? 2100
          : comp.timbre === 'glass-pad'
          ? 1050
          : 1550;
      const gain = comp.timbre === 'neon-arp' ? 0.045 : 0.06;
      this.playWarmVoice(midiToFreq(comp.rootMidi + 12 + noteSemi), time, stepDur * 2.4, wave, gain, cutoff, true);
    }
  }

  private playWarmVoice(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    filterFreq: number,
    sendToDelay: boolean
  ): void {
    if (!this.ctx) return;
    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const amp = this.ctx.createGain();

    oscA.type = type;
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(freq, time);
    oscB.frequency.setValueAtTime(freq * 1.003, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, time);
    filter.Q.setValueAtTime(1.1, time);

    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.linearRampToValueAtTime(peakGain, time + 0.025);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(amp);
    amp.connect(this.getInputNode());
    if (sendToDelay && this.delayNode) {
      amp.connect(this.delayNode);
    }

    oscA.start(time);
    oscB.start(time);
    oscA.stop(time + duration + 0.03);
    oscB.stop(time + duration + 0.03);
  }

  private triggerDrums(pattern: SynthComposition['drumPattern'], barStep: number, time: number): void {
    if (pattern === 'minimal') {
      if (barStep === 0 || barStep === 8) this.playKick(time, 0.16);
      if (barStep === 4 || barStep === 12) this.playHat(time, 0.02);
      return;
    }

    if (pattern === 'four-on-floor') {
      if (barStep % 4 === 0) this.playKick(time, 0.28);
      if (barStep === 4 || barStep === 12) this.playSnare(time, 0.1);
      if (barStep % 2 === 1) this.playHat(time, 0.04);
      return;
    }

    if (pattern === 'trap') {
      if (barStep === 0 || barStep === 6 || barStep === 10) this.playKick(time, 0.32);
      if (barStep === 8) this.playSnare(time, 0.12);
      if (barStep % 2 === 0 || barStep >= 13) {
        this.playHat(time, barStep >= 13 ? 0.055 : 0.035);
      }
      return;
    }

    if (pattern === 'halftime') {
      if (barStep === 0 || barStep === 10) this.playKick(time, 0.24);
      if (barStep === 8) this.playSnare(time, 0.1);
      if (barStep % 2 === 0) this.playHat(time, 0.03);
      return;
    }

    if (barStep === 0 || barStep === 3 || barStep === 8 || barStep === 10) this.playKick(time, 0.26);
    if (barStep === 4 || barStep === 12) this.playSnare(time, 0.13);
    if (barStep % 2 === 0) this.playHat(time, 0.045);
  }

  private playKick(time: number, gainVal: number): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    amp.gain.setValueAtTime(gainVal, time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
    osc.connect(amp);
    amp.connect(this.getInputNode());
    osc.start(time);
    osc.stop(time + 0.24);
  }

  private playSnare(time: number, gainVal: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, time);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gainVal, time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.getInputNode());
    src.start(time);
    src.stop(time + 0.15);
  }

  private playHat(time: number, gainVal: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(8000, time);
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gainVal, time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.getInputNode());
    src.start(time);
    src.stop(time + 0.05);
  }
}

export const audioEngine = new CutlyAudioEngine();
