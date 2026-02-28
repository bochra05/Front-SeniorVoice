import React from 'react';
import { IntentResponse } from '../App';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface HistoryListProps {
  items: IntentResponse[];
}

const HistoryList: React.FC<HistoryListProps> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-xl mx-auto mt-12 mb-8 text-left">
      <div className="flex items-center gap-2 mb-6 text-gray-700 dark:text-gray-300 px-2">
        <Clock className="w-5 h-5" />
        <h2 className="text-xl font-semibold tracking-wide">Historique Récent</h2>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.3 }}
            className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-md rounded-2xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-colors duration-300"
          >
            <div>
              <span className="inline-block px-3 py-1 mb-2 sm:mb-0 sm:mr-3 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/40 rounded-full">
                {item.intent || 'Inconnu'}
              </span>
              <span className="text-gray-800 dark:text-gray-200 font-medium text-sm sm:text-base">
                {item.entities && Object.keys(item.entities).length > 0
                  ? Object.entries(item.entities).map(([k, v]) => `${v}`).join(', ')
                  : 'Aucune donnée'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;