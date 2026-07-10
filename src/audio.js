export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = true;
    
    // Synthesizer nodes
    this.droneOsc = null;
    this.arpTimer = null;
    
    // Core state
    this.isPlayingArp = false;
  }
  
  initContext() {
    if (this.ctx) return;
    
    // Create AudioContext (handling browser prefix)
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    
    // Master gain node
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime); // start silent
    this.masterGain.connect(this.ctx.destination);
  }
  
  toggleMute() {
    this.initContext();
    
    // Resume context if suspended (browser security autoplay policies)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    if (this.isMuted) {
      // Unmuting
      this.isMuted = false;
      this.masterGain.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 1.0);
      this.startAmbientSynth();
    } else {
      // Muting
      this.isMuted = true;
      this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.5);
      // Wait for ramp down to stop nodes if needed
      setTimeout(() => {
        if (this.isMuted) {
          this.stopAmbientSynth();
        }
      }, 500);
    }
    
    return this.isMuted;
  }
  
  // Procedural UI sounds (available even if master background track is silent/muted)
  playUIHover() {
    this.initContext();
    if (this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(this.isMuted ? 0 : 0.05, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.1);
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination); // Connect directly to destination so SFX is separate from masterGain (or connect to masterGain if preferred)
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }
  
  playUIClick() {
    this.initContext();
    if (this.ctx.state === 'suspended') return;
    
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.setValueAtTime(50, this.ctx.currentTime + 0.03);
    
    gainNode.gain.setValueAtTime(this.isMuted ? 0 : 0.12, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }
  
  playUISuccess() {
    this.initContext();
    if (this.ctx.state === 'suspended') return;
    
    const now = this.ctx.currentTime;
    
    // Simple double-tone beep
    const playBeep = (freq, start, duration) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      
      gainNode.gain.setValueAtTime(this.isMuted ? 0 : 0.15, start);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      osc.start(start);
      osc.stop(start + duration);
    };
    
    playBeep(523.25, now, 0.15); // C5
    playBeep(659.25, now + 0.12, 0.3); // E5
  }
  
  // Ambient cybernetic drone & synth loop generator
  startAmbientSynth() {
    if (this.isPlayingArp) return;
    this.isPlayingArp = true;
    
    const t = this.ctx.currentTime;
    
    // Low drone oscillator
    this.droneOsc = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();
    
    this.droneOsc.type = 'sawtooth';
    this.droneOsc.frequency.setValueAtTime(55, t); // A1 note
    
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(120, t);
    
    droneGain.gain.setValueAtTime(0.25, t);
    
    this.droneOsc.connect(lowpass);
    lowpass.connect(droneGain);
    droneGain.connect(this.masterGain);
    
    this.droneOsc.start();
    
    // Sequenced Synth Arpeggiator (infinite looping procedurally)
    const notes = [110, 130.81, 146.83, 164.81, 196.0, 220.0]; // A minor pentatonic scale
    let noteIndex = 0;
    const stepTime = 0.25; // 16th notes / 120bpm feel
    
    const playStep = () => {
      if (!this.isPlayingArp) return;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      // Cyber melody note
      const baseFreq = notes[noteIndex];
      // Octave jumping randomly
      const octaveMultiplier = Math.random() > 0.6 ? 2 : 1;
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * octaveMultiplier, this.ctx.currentTime);
      
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800 + Math.sin(this.ctx.currentTime) * 400, this.ctx.currentTime);
      filter.Q.setValueAtTime(3, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.45);
      
      // Determine next note
      noteIndex = (noteIndex + 1) % notes.length;
      
      // Random scale shifting occasionally
      if (Math.random() > 0.95) {
        noteIndex = Math.floor(Math.random() * notes.length);
      }
      
      // Schedule next trigger
      this.arpTimer = setTimeout(playStep, stepTime * 1000);
    };
    
    playStep();
  }
  
  stopAmbientSynth() {
    this.isPlayingArp = false;
    
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
      } catch (e) {}
      this.droneOsc = null;
    }
    
    if (this.arpTimer) {
      clearTimeout(this.arpTimer);
      this.arpTimer = null;
    }
  }
}
export const audio = new AudioEngine();
