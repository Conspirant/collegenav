import React from 'react';
import { TransportPreference as TransportPref } from '@/data/campusGraph';

interface TransportPreferenceProps {
  value: TransportPref;
  onChange: (value: TransportPref) => void;
  showLabel?: boolean;
}

export const TransportPreference: React.FC<TransportPreferenceProps> = ({
  value,
  onChange,
  showLabel = true,
}) => {
  return (
    <div className="w-full">
      {showLabel && (
        <span className="text-sm font-medium text-muted-foreground mb-2 block">
          How do you prefer to change floors?
        </span>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => onChange('stairs')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            value === 'stairs'
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
          }`}
        >
          <span className="text-lg">🚶</span>
          <span className="font-medium text-sm">Stairs</span>
        </button>
        
        <button
          onClick={() => onChange('elevator')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            value === 'elevator'
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
          }`}
        >
          <span className="text-lg">🛗</span>
          <span className="font-medium text-sm">Elevator</span>
        </button>
        
        <button
          onClick={() => onChange('any')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            value === 'any'
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'bg-secondary/50 text-muted-foreground hover:bg-secondary'
          }`}
        >
          <span className="text-lg">🔀</span>
          <span className="font-medium text-sm">Any</span>
        </button>
      </div>
    </div>
  );
};
