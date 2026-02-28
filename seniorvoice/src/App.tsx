import React, { useState, useEffect } from 'react';
import MicButton from './components/MicButton';
import IntentRenderer from './components/IntentRenderer';
import HistoryList from './components/HistoryList';
import HighContrastToggle from './components/HighContrastToggle';
import { transcribeAudio } from './services/speechApi';
import { detectIntent } from './services/intentApi';
import { motion, AnimatePresence } from 'framer-motion';
import { Info } from 'lucide-react';

export interface IntentResponse {
  intent: string;
  entities: Record<string, any>;
  confidence?: number;
}

const App: React.FC = () => {
  const [history, setHistory] = useState<IntentResponse[]>([]);
  const [currentResponse, setCurrentResponse] = useState<IntentResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAbout, setShowAbout] = useState(false);

  const [processingState, setProcessingState] = useState<'transcribing' | 'understanding' | null>(null);

  useEffect(() => {
    // Add dark mode depending on highContrast flag, or just use CSS classes
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  const handleAudio = async (blob: Blob) => {
    setError(null);
    setCurrentResponse(null);
    setIsProcessing(true);

    try {
      setProcessingState('transcribing');
      const { text } = await transcribeAudio(blob);

      setProcessingState('understanding');
      const { intent, entities } = await detectIntent(text);

      // We rely completely on the API for structured output
      setCurrentResponse({ intent, entities });
      setHistory((prev) => [{ intent, entities }, ...prev].slice(0, 5));
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Une erreur est survenue.");
    } finally {
      setIsProcessing(false);
      setProcessingState(null);
    }
  };

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center justify-center p-6 transition-colors duration-500 overflow-hidden ${highContrast ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-[#f0ebf8] via-[#f9f3f9] to-[#e4e4f4]'}`}>

      {/* Abstract Background Blurs */}
      {!highContrast && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-300/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-blob" />
          <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-pink-300/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-blob animation-delay-2000" />
          <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] bg-indigo-300/30 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 animate-blob animation-delay-4000" />
        </div>
      )}

      {/* Top Navigation / Controls */}
      <nav className="absolute top-0 w-full p-6 flex justify-between items-center z-50">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAbout(true)}
          className="p-3 bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-full shadow-sm border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-colors"
          title="À propos"
        >
          <Info className="w-6 h-6" />
        </motion.button>
        <HighContrastToggle enabled={highContrast} onToggle={() => setHighContrast(!highContrast)} />
      </nav>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-2xl flex flex-col items-center mt-16 pb-12">
        {/* Dynamic Orb & Mic Area */}
        <div className="flex-grow flex flex-col items-center justify-center w-full min-h-[350px]">
          <MicButton onAudioRecorded={handleAudio} disabled={isProcessing} processingState={processingState} />
        </div>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 px-6 py-4 bg-red-50 dark:bg-red-900/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-2xl shadow-sm text-center font-medium"
              role="alert"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Intent / Result */}
        <div className="w-full mt-8">
          <AnimatePresence mode="popLayout">
            {currentResponse && (
              <IntentRenderer
                key="intent-card"
                intent={currentResponse.intent}
                entities={currentResponse.entities}
                confidence={currentResponse.confidence}
              />
            )}
          </AnimatePresence>
        </div>

        {/* History */}
        <div className="w-full mt-8">
          <HistoryList items={history} />
        </div>
      </main>

      {/* About Modal */}
      <AnimatePresence>
        {showAbout && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAbout(false)}
              className="fixed inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed z-[101] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border border-white/20"
            >
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">À propos de SeniorVoice</h2>
              <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8">
                Un assistant vocal de nouvelle génération, conçu spécifiquement pour être simple, clair, et apaisant. Vos requêtes sont traitées avec soin et confidentialité.
              </p>
              <button
                onClick={() => setShowAbout(false)}
                className="w-full py-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-2xl font-bold transition-colors"
              >
                Fermer
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};

export default App;