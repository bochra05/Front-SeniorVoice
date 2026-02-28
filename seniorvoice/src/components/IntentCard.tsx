import React from 'react';
import { motion } from 'framer-motion';

interface IntentCardProps {
  children: React.ReactNode;
}

const IntentCard: React.FC<IntentCardProps> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-white/70 dark:bg-gray-800/80 backdrop-blur-xl border border-white/40 dark:border-gray-700/50
                 rounded-3xl p-6 shadow-xl shadow-indigo-100/50 dark:shadow-none
                 w-full max-w-xl mx-auto my-4 text-left transition-colors duration-300"
    >
      {children}
    </motion.div>
  );
};

export default IntentCard;