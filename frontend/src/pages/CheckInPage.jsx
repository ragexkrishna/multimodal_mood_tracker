import React, { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import CheckInProgress from '../components/checkin/CheckInProgress';
import StepSelfCheckIn from '../components/checkin/StepSelfCheckIn';
import StepReflection from '../components/checkin/StepReflection';
import StepVoice from '../components/checkin/StepVoice';
import StepFacial from '../components/checkin/StepFacial';
import StepReview from '../components/checkin/StepReview';
import StepAnalyzing from '../components/checkin/StepAnalyzing';
import StepResult from '../components/checkin/StepResult';
import CancelModal from '../components/checkin/CancelModal';
import { ArrowLeft, X } from 'lucide-react';
import * as apiService from '../services/api';

export default function CheckInPage() {
  const navigate = useNavigate();

  // Primary Check-In State
  const [step, setStep] = useState(1);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedFeelings, setSelectedFeelings] = useState([]);
  const [reflectionText, setReflectionText] = useState('');
  const [voiceState, setVoiceState] = useState('idle');
  const [voiceResult, setVoiceResult] = useState(null);
  const [facialState, setFacialState] = useState('idle');
  const [facialInput, setFacialInput] = useState(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Result from the real /check-in API call
  const [checkInResult, setCheckInResult] = useState(null);

  // Prevent double-submitting
  const hasSubmittedRef = useRef(false);

  // Toggle feeling chip selection
  const handleToggleFeeling = (feeling) => {
    setSelectedFeelings((prev) =>
      prev.includes(feeling)
        ? prev.filter((f) => f !== feeling)
        : [...prev, feeling]
    );
  };

  // Back navigation logic
  const handleGoBack = () => {
    if (step === 1) {
      setIsCancelModalOpen(true);
    } else if (step > 1 && step <= 5) {
      setStep((prev) => prev - 1);
    }
  };

  // Confirm cancellation
  const handleConfirmLeave = () => {
    setIsCancelModalOpen(false);
    navigate('/home');
  };

  // Jump directly to step (from Review screen edit buttons)
  const handleGoToStep = (targetStep) => {
    setStep(targetStep);
  };

  /**
   * Called by StepAnalyzing when its animation completes.
   * We fire the actual /check-in API here so the animation can run in parallel.
   */
  const handleAnalysisComplete = useCallback(async () => {
    // Prevent double-call if StepAnalyzing re-renders
    if (hasSubmittedRef.current) {
      setStep(7);
      return;
    }
    hasSubmittedRef.current = true;

    try {
      const data = await apiService.submitCheckIn({
        selfMood: selectedMood?.id || 'okay',
        feelings: selectedFeelings,
        reflection: reflectionText,
        voiceRecording: voiceResult ? { emotion: voiceResult.emotion, mood: voiceResult.mood } : null,
        facialInput: facialInput?.status === 'analyzed'
          ? { emotion: facialInput.emotion, mood: facialInput.mood }
          : null,
      });
      setCheckInResult(data);
    } catch (err) {
      console.warn('Check-in API call failed, using self-reported mood as fallback:', err);
      // Graceful fallback — use self-reported mood
      setCheckInResult({
        status: 'success',
        result: {
          mood: selectedMood?.id || 'okay',
          confidence: null,
          source: 'self-reported',
        },
        disclaimer: 'AI estimate · Not a medical diagnosis.',
      });
    }

    setStep(7);
  }, [selectedMood, selectedFeelings, reflectionText, voiceResult, facialInput]);

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* HEADER (Only show header on non-analyzing / non-result steps) */}
      {step <= 5 && (
        <PageHeader
          title="Take a moment for yourself."
          subtitle="There's no right or wrong way to feel. Let's check in."
          badge={<Badge variant="seafoam">Check-In</Badge>}
          action={
            <Button
              variant="ghost"
              size="sm"
              icon={X}
              onClick={() => setIsCancelModalOpen(true)}
            >
              Cancel
            </Button>
          }
        />
      )}

      {/* Subtle Step Progress (Steps 1 to 4) */}
      {step <= 4 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={handleGoBack}
            >
              Back
            </Button>
            <CheckInProgress currentStep={step} totalSteps={3} />
          </div>
        </div>
      )}

      {/* STEP 1: SELF CHECK-IN */}
      {step === 1 && (
        <StepSelfCheckIn
          selectedMood={selectedMood}
          onSelectMood={setSelectedMood}
          selectedFeelings={selectedFeelings}
          onToggleFeeling={handleToggleFeeling}
          onContinue={() => setStep(2)}
        />
      )}

      {/* STEP 2: REFLECTION */}
      {step === 2 && (
        <StepReflection
          reflectionText={reflectionText}
          onChangeText={setReflectionText}
          onContinue={() => setStep(3)}
          onSkip={() => {
            setStep(3);
          }}
        />
      )}

      {/* STEP 3: OPTIONAL VOICE */}
      {step === 3 && (
        <StepVoice
          voiceState={voiceState}
          onStateChange={setVoiceState}
          voiceResult={voiceResult}
          onVoiceResultChange={setVoiceResult}
          onContinue={() => setStep(4)}
          onSkip={() => {
            setVoiceState('skipped');
            setVoiceResult(null);
            setStep(4);
          }}
        />
      )}

      {/* STEP 4: OPTIONAL FACIAL */}
      {step === 4 && (
        <StepFacial
          facialState={facialState}
          onStateChange={setFacialState}
          facialResult={facialInput}
          onFacialResultChange={setFacialInput}
          onContinue={() => setStep(5)}
          onSkip={() => {
            setFacialState('skipped');
            setFacialInput({ status: 'skipped' });
            setStep(5);
          }}
        />
      )}

      {/* STEP 5: REVIEW BEFORE ANALYSIS */}
      {step === 5 && (
        <div className="space-y-4">
          <div className="flex justify-start">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => setStep(4)}
            >
              Back to Facial Check-In
            </Button>
          </div>
          <StepReview
            selectedMood={selectedMood}
            selectedFeelings={selectedFeelings}
            reflectionText={reflectionText}
            voiceState={voiceState}
            voiceResult={voiceResult}
            facialInput={facialInput}
            onAnalyze={() => {
              // Reset submit guard so re-entering the flow works
              hasSubmittedRef.current = false;
              setCheckInResult(null);
              setStep(6);
            }}
            onGoToStep={handleGoToStep}
          />
        </div>
      )}

      {/* STEP 6: ANALYSIS LOADING STATE — fires real API call on complete */}
      {step === 6 && (
        <StepAnalyzing onComplete={handleAnalysisComplete} />
      )}

      {/* STEP 7: RESULT SCREEN — shows real AI result */}
      {step === 7 && (
        <StepResult
          selectedMood={selectedMood}
          selectedFeelings={selectedFeelings}
          reflectionText={reflectionText}
          voiceState={voiceState}
          voiceResult={voiceResult}
          facialInput={facialInput}
          checkInResult={checkInResult}
        />
      )}

      {/* CANCEL CONFIRMATION DIALOG */}
      <CancelModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirmLeave={handleConfirmLeave}
      />
    </div>
  );
}
