import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import MoodSelector from './MoodSelector';
import FeelingChips from './FeelingChips';
import { ArrowRight } from 'lucide-react';

export default function StepSelfCheckIn({
  selectedMood,
  onSelectMood,
  selectedFeelings,
  onToggleFeeling,
  onContinue,
}) {
  return (
    <Card className="max-w-xl mx-auto space-y-6">
      <MoodSelector selectedMood={selectedMood} onSelect={onSelectMood} />

      <FeelingChips selectedFeelings={selectedFeelings} onToggle={onToggleFeeling} />

      <div className="pt-4 border-t border-[var(--border)] flex justify-end">
        <Button
          variant="primary"
          icon={ArrowRight}
          disabled={!selectedMood}
          onClick={onContinue}
        >
          Continue
        </Button>
      </div>
    </Card>
  );
}
