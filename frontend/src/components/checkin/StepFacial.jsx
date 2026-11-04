import React, { useEffect, useRef, useCallback } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import {
  Camera,
  CameraOff,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import * as apiService from '../../services/api';

export default function StepFacial({
  facialState = 'idle',
  onStateChange,
  facialResult = null,
  onFacialResultChange,
  onContinue,
  onSkip,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Ensure video element gets stream source after React mounts it on state transition to 'active'
  useEffect(() => {
    if (streamRef.current && videoRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch((err) => console.warn('Camera video play error:', err));
      }
    }
  }, [facialState]);

  const enableCamera = async () => {
    if (onFacialResultChange) onFacialResultChange(null);
    onStateChange('requesting');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        onStateChange('error');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      streamRef.current = stream;

      onStateChange('active');
    } catch (err) {
      console.warn('Camera access error:', err);
      stopCamera();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        onStateChange('permission_denied');
      } else {
        onStateChange('error');
      }
    }
  };

  const handleStopCamera = () => {
    stopCamera();
    onStateChange('stopped');
  };

  const captureFrameBlob = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.92);
    });
  };

  const handleAnalyze = async () => {
    onStateChange('capturing');
    const blob = await captureFrameBlob();

    if (!blob) {
      onStateChange('error');
      return;
    }

    stopCamera();
    onStateChange('processing');

    try {
      const data = await apiService.analyzeFacialExpression(blob);

      if (data.status === 'no_face' || !data.face_detected) {
        if (onFacialResultChange) {
          onFacialResultChange({ status: 'no_face', faceDetected: false });
        }
        onStateChange('no_face');
        return;
      }

      const result = {
        status: 'analyzed',
        faceDetected: true,
        emotion: data.emotion,
        mood: data.mood,
        confidence: data.confidence ?? null,
        disclaimer: data.disclaimer,
      };

      if (onFacialResultChange) onFacialResultChange(result);
      onStateChange('success');
    } catch (err) {
      console.error('Facial analysis failed:', err);
      onStateChange('error');
    }
  };

  const handleRetake = () => {
    if (onFacialResultChange) onFacialResultChange(null);
    enableCamera();
  };

  const handleContinueWithoutCamera = () => {
    stopCamera();
    if (onFacialResultChange) onFacialResultChange({ status: 'skipped' });
    onSkip();
  };

  const isCameraVisible =
    facialState === 'active' ||
    facialState === 'capturing' ||
    facialState === 'requesting';

  return (
    <Card className="max-w-xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Camera className="w-5 h-5 text-[var(--primary-dark)]" />
          <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
            Want to include facial expression?
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
          Allow MindFul to use your camera as one optional signal.
        </p>
      </div>

      <div className="relative rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border)] p-4 sm:p-6 flex flex-col items-center justify-center min-h-[260px] overflow-hidden">
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {/* IDLE */}
        {facialState === 'idle' && (
          <div className="flex flex-col items-center gap-4 text-center z-10">
            <div className="w-16 h-16 rounded-full bg-[var(--secondary)]/50 border border-[var(--primary)]/40 flex items-center justify-center text-[var(--primary-dark)]">
              <Camera className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">Camera is off</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5 max-w-xs">
                Facial cues provide extra depth to your tide analysis.
              </p>
            </div>
            <Button variant="primary" icon={Camera} onClick={enableCamera}>
              Enable Camera
            </Button>
          </div>
        )}

        {/* REQUESTING PERMISSION */}
        {facialState === 'requesting' && (
          <div className="flex flex-col items-center gap-3 text-center py-6">
            <div className="w-12 h-12 rounded-full border-3 border-[var(--primary)] border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-[var(--foreground)]">Requesting camera access…</p>
          </div>
        )}

        {/* CAMERA ACTIVE / CAPTURING */}
        {isCameraVisible && facialState !== 'requesting' && (
          <div className="relative w-full flex flex-col items-center gap-4">
            <div className="relative w-full max-w-sm aspect-[4/3] rounded-xl overflow-hidden bg-[var(--background)] border border-[var(--border)]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror"
                style={{ transform: 'scaleX(-1)' }}
              />

              {/* Subtle face-frame overlay — no aggressive animation */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-36 h-44 rounded-[50%] border-2 border-dashed border-[var(--primary)]/50" />
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[var(--surface)]/90 backdrop-blur-xs px-3 py-1.5 rounded-full border border-[var(--border)]">
              <span className="w-2 h-2 rounded-full bg-[var(--primary-dark)]" />
              <span className="text-xs font-medium text-[var(--foreground)]">Camera is active</span>
            </div>

            <p className="text-[11px] text-[var(--muted-foreground)] text-center max-w-xs">
              Used only as one optional signal in your check-in.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="primary"
                size="sm"
                icon={Sparkles}
                onClick={handleAnalyze}
                disabled={facialState === 'capturing'}
              >
                Analyze My Expression
              </Button>
              <Button variant="ghost" size="sm" icon={CameraOff} onClick={handleStopCamera}>
                Stop Camera
              </Button>
            </div>
          </div>
        )}

        {/* PROCESSING */}
        {facialState === 'processing' && (
          <div className="flex flex-col items-center gap-3 text-center py-6">
            <div className="w-12 h-12 rounded-full border-3 border-[var(--primary)] border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-[var(--foreground)]">Analyzing your expression…</p>
            <p className="text-xs text-[var(--muted-foreground)]">This usually takes a moment</p>
          </div>
        )}

        {/* SUCCESS */}
        {facialState === 'success' && facialResult && (
          <div className="flex flex-col items-center gap-4 w-full text-center">
            <div className="flex items-center gap-2">
              <Badge variant="seafoam">Facial signal captured</Badge>
            </div>

            <div className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)] block">
                    Emotion
                  </span>
                  <span className="text-base font-semibold text-[var(--foreground)]">
                    {facialResult.emotion || 'Unknown'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)] block">
                    Mood
                  </span>
                  <span className="text-base font-semibold text-[var(--primary-dark)] capitalize">
                    {facialResult.mood || 'neutral'}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                <span>Confidence</span>
                <span className="font-mono font-medium text-[var(--foreground)]">
                  {facialResult.confidence != null
                    ? `${Math.round(facialResult.confidence * 100)}%`
                    : 'Unavailable'}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[var(--muted-foreground)]">
              One signal used in your check-in. · AI estimate · Not a medical diagnosis
            </p>

            <button
              type="button"
              onClick={handleRetake}
              className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1 underline underline-offset-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Retake
            </button>
          </div>
        )}

        {/* NO FACE */}
        {facialState === 'no_face' && (
          <div className="flex flex-col items-center gap-3 text-center max-w-sm py-4">
            <div className="w-12 h-12 rounded-full bg-[var(--secondary)]/60 text-[var(--primary-dark)] flex items-center justify-center border border-[var(--primary)]/40">
              <CameraOff className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                We couldn't find a clear face.
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                Try adjusting your position or lighting.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleRetake}>
                Try Again
              </Button>
              <Button variant="ghost" size="sm" onClick={handleContinueWithoutCamera}>
                Continue Without Camera
              </Button>
            </div>
          </div>
        )}

        {/* PERMISSION DENIED */}
        {facialState === 'permission_denied' && (
          <div className="flex flex-col items-center gap-3 text-center max-w-sm py-4">
            <div className="w-12 h-12 rounded-full bg-[var(--coral)]/15 text-[var(--coral)] flex items-center justify-center border border-[var(--coral)]/30">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                Camera access wasn't enabled.
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                That's completely okay. You can continue without facial analysis.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={enableCamera}>
                Try Again
              </Button>
              <Button variant="ghost" size="sm" onClick={handleContinueWithoutCamera}>
                Continue Without Camera
              </Button>
            </div>
          </div>
        )}

        {/* ERROR */}
        {facialState === 'error' && (
          <div className="flex flex-col items-center gap-3 text-center max-w-sm py-4">
            <div className="w-12 h-12 rounded-full bg-[var(--coral)]/15 text-[var(--coral)] flex items-center justify-center border border-[var(--coral)]/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                We couldn't analyze your expression.
              </p>
              <p className="text-xs text-[var(--muted-foreground)] mt-1">
                Try again or continue without facial analysis.
              </p>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleRetake}>
                Try Again
              </Button>
              <Button variant="ghost" size="sm" onClick={handleContinueWithoutCamera}>
                Continue Without Camera
              </Button>
            </div>
          </div>
        )}

        {/* STOPPED */}
        {facialState === 'stopped' && (
          <div className="flex flex-col items-center gap-3 text-center z-10 py-4">
            <div className="w-12 h-12 rounded-full bg-[var(--secondary)]/60 text-[var(--primary-dark)] flex items-center justify-center border border-[var(--primary)]/40">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">Camera stopped</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                You can re-enable the camera or continue without facial analysis.
              </p>
            </div>
            <Button variant="ghost" size="sm" icon={Camera} onClick={enableCamera}>
              Enable Camera
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--surface-elevated)]/60 border border-[var(--border)]">
        <ShieldCheck className="w-4 h-4 text-[var(--primary-dark)] shrink-0 mt-0.5" />
        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
          <strong className="font-semibold text-[var(--foreground)]">Privacy note:</strong>{' '}
          Your camera is used only during this check-in.
        </p>
      </div>

      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            stopCamera();
            if (onFacialResultChange) onFacialResultChange({ status: 'skipped' });
            onSkip();
          }}
        >
          Skip
        </Button>
        <Button variant="primary" icon={ArrowRight} onClick={onContinue}>
          {facialState === 'success' ? 'Review Check-In' : 'Continue'}
        </Button>
      </div>
    </Card>
  );
}
