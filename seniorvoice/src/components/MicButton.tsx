import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Loader2 } from 'lucide-react';

interface MicButtonProps {
  onAudioRecorded: (blob: Blob) => void;
  disabled?: boolean;
  processingState?: 'transcribing' | 'understanding' | null;
}

const MicButton: React.FC<MicButtonProps> = ({ onAudioRecorded, disabled = false, processingState }) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing'>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        onAudioRecorded(blob);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setStatus('listening');
    } catch (err) {
      console.error(err);
    }
  };

  const stopListening = () => {
    mediaRecorderRef.current?.stop();
    setStatus('processing');
  };

  const handleClick = () => {
    if (disabled) return;
    if (status === 'idle') {
      startListening();
    } else if (status === 'listening') {
      stopListening();
    }
  };

  useEffect(() => {
    if (!disabled && status === 'processing') {
      setStatus('idle');
    }
  }, [disabled, status]);

  return (
    <div className="flex flex-col items-center justify-center space-y-12 my-12 relative w-full">
      {/* Dynamic Glowing Orb / Aura Background */}
      <AnimatePresence>
        {(status === 'listening' || status === 'processing') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute -z-10 w-[300px] h-[300px] md:w-[400px] md:h-[400px]"
          >
            <motion.div
              animate={status === 'listening' ? {
                scale: [1, 1.1, 1],
                rotate: [0, 90, 180, 270, 360],
              } : {
                scale: [1, 1.05, 1],
                rotate: [0, 360],
              }}
              transition={{
                duration: status === 'listening' ? 4 : 8,
                repeat: Infinity,
                ease: "linear"
              }}
              className="w-full h-full rounded-full blur-3xl opacity-60"
              style={{
                background: status === 'listening'
                  ? 'radial-gradient(circle, rgba(168,85,247,0.8) 0%, rgba(99,102,241,0.6) 40%, rgba(236,72,153,0.3) 100%)'
                  : 'radial-gradient(circle, rgba(99,102,241,0.6) 0%, rgba(59,130,246,0.4) 100%)'
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center min-h-[4rem] flex flex-col items-center justify-end z-10 transition-all duration-500">
        <h2 className="text-xl md:text-2xl font-medium tracking-wide">
          {status === 'idle' && <span className="text-gray-600 dark:text-gray-300">Touchez pour parler</span>}
          {status === 'listening' && <span className="text-purple-600 dark:text-purple-300 animate-pulse">Listening...</span>}
          {status === 'processing' && processingState === 'transcribing' && <span className="text-blue-600 dark:text-blue-300">Transcribing...</span>}
          {status === 'processing' && processingState === 'understanding' && <span className="text-indigo-600 dark:text-indigo-300">Understanding...</span>}
          {status === 'processing' && !processingState && <span className="text-blue-600 dark:text-blue-300">Processing...</span>}
        </h2>
      </div>

      {/* 3D Interactive Main Button */}
      <motion.button
        onClick={handleClick}
        disabled={disabled}
        aria-label="Microphone"
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        className={`relative z-10 flex items-center justify-center w-28 h-28 md:w-36 md:h-36 rounded-full shadow-2xl transition-shadow duration-300 outline-none
          ${status === 'idle' ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-purple-500/30 hover:shadow-purple-500/50' : ''}
          ${status === 'listening' ? 'bg-gradient-to-br from-red-400 to-rose-600 shadow-rose-500/50' : ''}
          ${status === 'processing' ? 'bg-gray-400 cursor-not-allowed shadow-none' : ''}
        `}
      >
        <span className="absolute inset-0 rounded-full bg-white opacity-10 backdrop-blur-sm" />

        {status === 'idle' && <Mic className="w-12 h-12 md:w-14 md:h-14 text-white drop-shadow-md" />}
        {status === 'listening' && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center"
          >
            <Square className="w-10 h-10 md:w-12 md:h-12 text-white fill-white drop-shadow-md" />
          </motion.div>
        )}
        {status === 'processing' && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          >
            <Loader2 className="w-12 h-12 md:w-14 md:h-14 text-white drop-shadow-md" />
          </motion.div>
        )}

        {/* Outer glowing rings */}
        {status === 'listening' && (
          <>
            <motion.div
              animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-rose-400"
            />
            <motion.div
              animate={{ scale: [1, 1.8], opacity: [0.3, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.4, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border border-rose-300"
            />
          </>
        )}
      </motion.button>
    </div>
  );
};

export default MicButton;