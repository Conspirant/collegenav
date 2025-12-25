import React from 'react';
import { quickNavDestinations } from '@/data/campusGraph';

interface QuickNavProps {
    onSelect: (destination: string) => void;
    currentDestination?: string;
    onStartSelect?: (start: string) => void;
}

export const QuickNav: React.FC<QuickNavProps> = ({
    onSelect,
    currentDestination,
    onStartSelect
}) => {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Quick Navigation
                </span>
                {onStartSelect && (
                    <button
                        onClick={() => onStartSelect('g-entrance')}
                        className="text-xs text-accent hover:text-accent/80 transition-colors"
                    >
                        Start from Entrance
                    </button>
                )}
            </div>

            <div className="flex flex-wrap gap-2">
                {quickNavDestinations.map(dest => (
                    <button
                        key={dest.id}
                        onClick={() => onSelect(dest.id)}
                        disabled={currentDestination === dest.id}
                        className={`
              flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
              transition-all duration-200
              ${currentDestination === dest.id
                                ? 'bg-primary text-primary-foreground scale-105'
                                : 'bg-secondary/70 hover:bg-secondary text-foreground hover:scale-105'
                            }
            `}
                    >
                        <span className="text-base">{dest.icon}</span>
                        <span>{dest.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
