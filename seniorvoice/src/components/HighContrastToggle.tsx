import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Moon } from 'lucide-react';

interface Props {
  enabled: boolean;
  onToggle: () => void;
}

const HighContrastToggle: React.FC<Props> = ({ enabled, onToggle }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onToggle}
      aria-pressed={enabled}
      title="Basculer le contraste"
      className={`p-3 rounded-2xl shadow-lg border transition-all duration-300 flex items-center gap-2 font-medium z-50
        ${enabled
          ? 'bg-indigo-600 text-white border-indigo-500 shadow-indigo-500/30'
          : 'bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 backdrop-blur-md shadow-sm'
        }
      `}
    >
      {enabled ? <Moon className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
      <span className="hidden md:inline">{enabled ? 'Contraste Fort' : 'Style Doux'}</span>
    </motion.button>
  );
};

export default HighContrastToggle;