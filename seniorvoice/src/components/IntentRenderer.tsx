import React from 'react';
import IntentCard from './IntentCard';
import { Check, X, Command } from 'lucide-react';

interface Props {
  intent: string;
  entities: Record<string, any>;
  confidence?: number;
}

const IntentRenderer: React.FC<Props> = ({ intent, entities, confidence }) => {
  return (
    <IntentCard>
      <div className="flex items-center space-x-4 mb-4">
        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-2xl shadow-inner">
          <Command className="w-8 h-8 text-indigo-500" />
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white capitalize">
            {intent || 'Action'}
          </h3>
          {confidence !== undefined && (
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Précision : <span className={confidence > 0.8 ? 'text-green-500' : 'text-orange-500'}>{Math.round(confidence * 100)}%</span>
            </p>
          )}
        </div>
      </div>

      <div className="py-4 border-t border-gray-100 dark:border-gray-700/50">
        {(() => {
          switch (intent.toLowerCase()) {
            case 'reminder':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Rendez-vous {entities.date || ''} à {entities.time || ''} - {entities.event || 'événement inconnu'}
                </p>
              );
            case 'call':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Appel à {entities.person || 'inconnu'} {entities.time ? `à ${entities.time}` : ''}
                </p>
              );
            case 'medication':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Prise de médicaments à {entities.time || 'heure inconnue'}
                </p>
              );
            case 'alarm':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Alarme réglée pour {entities.time || 'heure inconnue'}
                </p>
              );
            case 'weather':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Météo pour {entities.date || 'aujourd\'hui'}
                </p>
              );
            case 'message':
              return (
                <p className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                  Envoyer un message à {entities.person || 'inconnu'}
                </p>
              );
            default:
              if (Object.keys(entities).length > 0) {
                return (
                  <div className="space-y-3">
                    {Object.entries(entities).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                        <span className="text-gray-500 dark:text-gray-400 font-medium capitalize">{key}</span>
                        <span className="text-gray-900 dark:text-gray-100 font-semibold">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                );
              }
              return <p className="text-gray-600 dark:text-gray-400 italic">Aucune entité n'a été trouvée.</p>;
          }
        })()}
      </div>

      <div className="flex gap-3 mt-6">
        <button className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-2xl font-semibold shadow-lg shadow-indigo-500/30 transition-all duration-300">
          <Check className="w-5 h-5" />
          Confirmer
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-white py-3 px-6 rounded-2xl font-semibold transition-all duration-300">
          <X className="w-5 h-5" />
          Annuler
        </button>
      </div>
    </IntentCard>
  );
};

export default IntentRenderer;