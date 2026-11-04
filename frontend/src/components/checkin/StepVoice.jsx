import React, { useState, useEffect, useRef } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import {
  Mic,
  Square,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Volume2,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import * as apiService from '../../services/api';

const MAX_RECORDING_SECONDS = 10; // Auto stop after 10s limit

export default function StepVoice({
  voiceState = 'idle',
  onStateChange,
  voiceResult = null,
  onVoiceResultChange,
  onContinue,
  onSkip,
}) {
  const [seconds, setSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [bars, setBars] = useState(Array(24).fill(6));

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const barRef = useRef(null);
  const audioRef = useRef(null);

  // Clean up timer and audio URLs on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (barRef.current) clearInterval(barRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // Handle live audio visualizer animation during recording
  useEffect(() => {
    if (voiceState === 'recording') {
      barRef.current = setInterval(() => {
        setBars(Array(24).fill(0).map(() => Math.floor(Math.random() * 28) + 6));
      }, 120);
    } else {
      if (barRef.current) clearInterval(barRef.current);
    }
  }, [voiceState]);

  // Start Browser Audio Recording
  const startRecording = async () => {
    setErrorMessage('');
    audioChunksRef.current = [];
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    if (onVoiceResultChange) onVoiceResultChange(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMessage('Audio recording is not supported in this browser.');
        onStateChange('permission_denied');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Pick the best MIME type librosa can decode without ffmpeg.
      // Preference order: ogg/opus (soundfile native) → webm/opus → webm → let browser choose.
      const PREFERRED_TYPES = [
        'audio/ogg;codecs=opus',
        'audio/ogg',
        'audio/webm;codecs=opus',
        'audio/webm',
      ];
      const mimeType = PREFERRED_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const finalMime = mediaRecorder.mimeType || 'audio/webm';
        const ext = finalMime.includes('ogg') ? '.ogg' : '.webm';
        const blob = new Blob(audioChunksRef.current, { type: finalMime });
        // Attach extension info for the server
        blob._ext = ext;
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        onStateChange('recorded');
      };

      mediaRecorder.start();
      onStateChange('recording');
      setSeconds(0);

      // Start 1-second interval timer
      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= MAX_RECORDING_SECONDS) {
            // Auto stop at max limit
            stopRecording();
            return MAX_RECORDING_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      console.warn('Microphone access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Microphone access is needed to use voice check-in.');
        onStateChange('permission_denied');
      } else {
        setErrorMessage('Could not connect to microphone. Please check your audio settings.');
        onStateChange('error');
      }
    }
  };

  // Stop Browser Audio Recording
  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

// Helper function to decode browser audio and encode to standard 16-bit PCM WAV
async function convertBlobToWav(rawBlob) {
  try {
    const arrayBuffer = await rawBlob.arrayBuffer();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return rawBlob;

    const audioContext = new AudioContextClass();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const numOfChan = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numOfChan * 2 + 44;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);
    const channels = [];
    const sampleRate = audioBuffer.sampleRate;
    let pos = 0;

    function writeString(str) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(pos++, str.charCodeAt(i));
      }
    }

    function setUint16(data) {
      view.setUint16(pos, data, true);
      pos += 2;
    }

    function setUint32(data) {
      view.setUint32(pos, data, true);
      pos += 4;
    }

    // RIFF chunk descriptor
    writeString('RIFF');
    setUint32(length - 8);
    writeString('WAVE');

    // fmt sub-chunk
    writeString('fmt ');
    setUint32(16); // SubChunk1Size (16 for PCM)
    setUint16(1);  // AudioFormat (1 for PCM)
    setUint16(numOfChan);
    setUint32(sampleRate);
    setUint32(sampleRate * 2 * numOfChan); // ByteRate
    setUint16(numOfChan * 2);              // BlockAlign
    setUint16(16);                         // BitsPerSample

    // data sub-chunk
    writeString('data');
    setUint32(length - pos - 4);

    for (let i = 0; i < numOfChan; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    let offset = 0;
    while (offset < audioBuffer.length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    audioContext.close();
    const wavBlob = new Blob([buffer], { type: 'audio/wav' });
    wavBlob._ext = '.wav';
    return wavBlob;
  } catch (err) {
    console.warn('WAV conversion failed, sending raw blob:', err);
    return rawBlob;
  }
}

  // Submit recorded audio Blob to FastAPI model
  const handleAnalyzeVoice = async () => {
    if (!audioBlob) {
      onStateChange('error');
      setErrorMessage("No recording found. Please try recording again.");
      return;
    }

    onStateChange('processing');
    setErrorMessage('');

    try {
      const wavBlob = await convertBlobToWav(audioBlob);
      const data = await apiService.analyzeVoice(wavBlob);
      if (onVoiceResultChange) {
        onVoiceResultChange(data);
      }
      onStateChange('analyzed');
    } catch (err) {
      console.error('Voice analysis failed:', err);
      setErrorMessage(err.message || "We couldn't analyze that recording.");
      onStateChange('error');
    }
  };

  // Reset to record again
  const handleReRecord = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioBlob(null);
    setSeconds(0);
    setErrorMessage('');
    if (onVoiceResultChange) onVoiceResultChange(null);
    onStateChange('idle');
  };

  // Toggle playback of recorded audio preview
  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <Card className="max-w-xl mx-auto space-y-6">
      {/* Step Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Mic className="w-5 h-5 text-[var(--primary-dark)]" />
          <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
            Voice Check-In
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
          Record a short voice note (3–10 seconds). Our model analyzes acoustic signals in how you speak.
        </p>
      </div>

      {/* Main Interactive Mic Box */}
      <div className="rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-6 sm:p-8 flex flex-col items-center justify-center min-h-[220px] transition-all relative overflow-hidden">

        {/* Hidden HTML Audio element for preview playback */}
        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            className="hidden"
          />
        )}

        {/* 1. IDLE STATE */}
        {voiceState === 'idle' && (
          <div className="flex flex-col items-center gap-4 text-center">
            <button
              type="button"
              onClick={startRecording}
              className="w-20 h-20 rounded-full bg-[var(--secondary)]/60 hover:bg-[var(--secondary)] border-2 border-[var(--primary)] text-[var(--primary-dark)] flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-dark)]"
            >
              <Mic className="w-8 h-8 text-[var(--primary-dark)]" />
            </button>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">Record a short voice note</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Speak naturally for 3–10 seconds
              </p>
            </div>
          </div>
        )}

        {/* 2. RECORDING STATE */}
        {voiceState === 'recording' && (
          <div className="flex flex-col items-center gap-5 w-full text-center">
            {/* Animated Waveform Visualizer */}
            <div className="flex items-center justify-center gap-1 h-12 w-full max-w-xs">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-full transition-all duration-100 bg-[var(--primary)]"
                  style={{
                    height: `${h}px`,
                    opacity: 0.5 + (i % 4) * 0.12,
                  }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--coral)] animate-ping" />
              <span className="text-sm font-semibold text-[var(--foreground)]">
                Listening… ({formatTime(seconds)} / {formatTime(MAX_RECORDING_SECONDS)})
              </span>
            </div>

            <Button variant="danger" icon={Square} onClick={stopRecording}>
              Stop recording
            </Button>
          </div>
        )}

        {/* 3. PROCESSING STATE */}
        {voiceState === 'processing' && (
          <div className="flex flex-col items-center gap-3 text-center py-4">
            <div className="w-12 h-12 rounded-full border-3 border-[var(--primary)] border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-[var(--foreground)]">
              Listening to your voice…
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Analyzing acoustic signals and speech tone
            </p>
          </div>
        )}

        {/* 4. RECORDED STATE (Playback & Ready to Analyze) */}
        {voiceState === 'recorded' && (
          <div className="flex flex-col items-center gap-4 w-full text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--secondary)]/60 text-[var(--primary-dark)] flex items-center justify-center border border-[var(--primary)]/40">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Voice note recorded
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Duration: {formatTime(seconds)}
              </p>
            </div>

            {/* Audio Playback Controls */}
            {audioUrl && (
              <div className="flex items-center gap-3 bg-[var(--surface)] px-4 py-2.5 rounded-xl border border-[var(--border)] w-full max-w-xs">
                <button
                  type="button"
                  onClick={togglePlayback}
                  className="w-8 h-8 rounded-full bg-[var(--primary-dark)] text-white flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1 text-left">
                  <div className="text-[11px] font-medium text-[var(--foreground)]">Preview Recording</div>
                  <div className="text-[10px] text-[var(--muted-foreground)] flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-[var(--primary-dark)]" /> Click play to listen
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 mt-1">
              <button
                type="button"
                onClick={handleReRecord}
                className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1 underline underline-offset-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Re-record
              </button>

              <Button
                variant="primary"
                size="sm"
                icon={Sparkles}
                onClick={handleAnalyzeVoice}
              >
                Analyze Voice Signal
              </Button>
            </div>
          </div>
        )}

        {/* 5. ANALYZED STATE (Display Real Model Output) */}
        {voiceState === 'analyzed' && voiceResult && (
          <div className="flex flex-col items-center gap-4 w-full text-center">
            <div className="flex items-center gap-2">
              <Badge variant="seafoam">Voice-based estimate</Badge>
            </div>

            <div className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)] block">
                    Detected Emotion
                  </span>
                  <span className="text-base font-semibold text-[var(--foreground)]">
                    {voiceResult.emotion || 'Neutral'}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)] block">
                    Wellness Mood State
                  </span>
                  <span className="text-base font-semibold text-[var(--primary-dark)] capitalize">
                    {voiceResult.mood || 'neutral'}
                  </span>
                </div>
              </div>

              {/* Confidence metric */}
              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                <span>Model Signal Confidence</span>
                <span className="font-mono font-medium text-[var(--foreground)]">
                  {voiceResult.confidence != null
                    ? `${Math.round(voiceResult.confidence * 100)}%`
                    : 'Confidence unavailable'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between w-full text-xs text-[var(--muted-foreground)] pt-1">
              <button
                type="button"
                onClick={handleReRecord}
                className="hover:text-[var(--foreground)] flex items-center gap-1 underline underline-offset-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Re-record audio
              </button>

              <span className="text-[11px] text-[var(--primary-dark)] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary-dark)]" /> Voice signal captured
              </span>
            </div>
          </div>
        )}

        {/* 6. PERMISSION DENIED STATE */}
        {voiceState === 'permission_denied' && (
          <div className="flex flex-col items-center gap-3 text-center max-w-sm">
            <div className="w-12 h-12 rounded-full bg-[var(--coral)]/15 text-[var(--coral)] flex items-center justify-center border border-[var(--coral)]/30">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Microphone Access Required
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                {errorMessage || 'Microphone access is needed to use voice check-in.'}
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={startRecording}>
                Try Again
              </Button>
              <Button variant="ghost" size="sm" onClick={onSkip}>
                Continue Without Voice
              </Button>
            </div>
          </div>
        )}

        {/* 7. GENERAL ERROR STATE */}
        {voiceState === 'error' && (
          <div className="flex flex-col items-center gap-3 text-center max-w-sm">
            <div className="w-12 h-12 rounded-full bg-[var(--coral)]/15 text-[var(--coral)] flex items-center justify-center border border-[var(--coral)]/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                We couldn't analyze that recording.
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                {errorMessage || 'Try recording again or continue without voice.'}
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleReRecord}>
                Try Again
              </Button>
              <Button variant="ghost" size="sm" onClick={onSkip}>
                Continue Without Voice
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Privacy Guarantee Banner */}
      <div className="p-3 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-xl flex items-start gap-2.5 text-xs text-[var(--muted-foreground)]">
        <ShieldCheck className="w-4 h-4 text-[var(--primary-dark)] shrink-0 mt-0.5" />
        <div>
          <span className="font-medium text-[var(--foreground)]">Your recording is processed for this check-in.</span>
          <p className="text-[11px] mt-0.5">
            Temporary audio files are deleted immediately after model inference. AI estimate · Not a medical diagnosis.
          </p>
        </div>
      </div>

      {/* Action Navigation Footer */}
      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onSkip}>
          Skip voice
        </Button>
        <Button
          variant="primary"
          icon={ArrowRight}
          onClick={onContinue}
        >
          {voiceState === 'analyzed' || voiceState === 'recorded' ? 'Continue' : 'Skip & Continue'}
        </Button>
      </div>
    </Card>
  );
}
