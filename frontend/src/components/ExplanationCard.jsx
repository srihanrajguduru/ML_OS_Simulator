import { motion, AnimatePresence } from 'framer-motion';
import { Info, Lightbulb } from '@phosphor-icons/react';
import { Alert, AlertDescription } from './ui/alert';

export function ExplanationCard({ state }) {
  const { explanationMode, currentExplanation, currentTime } = state;

  if (!explanationMode || !currentExplanation) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentTime}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        data-testid="explanation-card"
        className="mb-4"
      >
        <Alert className="bg-amber-50 border-amber-200">
          <Lightbulb className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-sm text-slate-700 ml-2">
            <span className="font-mono text-amber-600 mr-2">[T{currentTime}]</span>
            {currentExplanation}
          </AlertDescription>
        </Alert>
      </motion.div>
    </AnimatePresence>
  );
}
