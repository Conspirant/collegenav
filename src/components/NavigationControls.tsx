import React from 'react';
import { Crosshair, Volume2, VolumeX, X, Navigation } from 'lucide-react';

interface NavigationControlsProps {
  isNavigating: boolean;
  isMuted: boolean;
  currentInstruction?: string;
  onRecenter: () => void;
  onToggleMute: () => void;
  onStop: () => void;
  progress: number;
}

export const NavigationControls: React.FC<NavigationControlsProps> = ({
  isNavigating,
  isMuted,
  currentInstruction,
  onRecenter,
  onToggleMute,
  onStop,
  progress,
}) => {
  if (!isNavigating) return null;

  return (
    <>
      {/* Top instruction bar */}
      <div className="absolute top-4 left-4 right-4 fade-in-up">
        <div className="glass-panel p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
              <Navigation className="w-5 h-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-lg font-semibold text-foreground truncate">
                {currentInstruction || 'Starting navigation...'}
              </p>
              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control buttons */}
      <div className="absolute bottom-32 right-4 flex flex-col gap-3 fade-in-up">
        <button
          onClick={onRecenter}
          className="control-button hover:bg-secondary"
          aria-label="Recenter map"
        >
          <Crosshair className="w-5 h-5 text-foreground" />
        </button>
        
        <button
          onClick={onToggleMute}
          className="control-button hover:bg-secondary"
          aria-label={isMuted ? "Unmute voice" : "Mute voice"}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-muted-foreground" />
          ) : (
            <Volume2 className="w-5 h-5 text-foreground" />
          )}
        </button>
      </div>

      {/* Stop navigation button */}
      <div className="absolute bottom-4 left-4 right-4 fade-in-up">
        <button
          onClick={onStop}
          className="w-full h-14 bg-destructive text-destructive-foreground font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <X className="w-5 h-5" />
          Stop Navigation
        </button>
      </div>
    </>
  );
};
