import React, { useState, useRef, useEffect } from 'react';
import { Navigation, Clock, ArrowUpDown, Layers } from 'lucide-react';
import { LocationSelector } from './LocationSelector';
import { TransportPreference } from './TransportPreference';
import { QuickNav } from './QuickNav';
import { TransportPreference as TransportPref, getNode } from '@/data/campusGraph';
import { pathHasFloorChange } from '@/utils/pathfinding';

interface StartPanelProps {
  startLocation: string;
  destination: string;
  onStartChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onStartNavigation: () => void;
  estimatedTime?: number;
  canStart: boolean;
  transportPreference: TransportPref;
  onTransportPreferenceChange: (value: TransportPref) => void;
  currentPath: string[];
}

export const StartPanel: React.FC<StartPanelProps> = ({
  startLocation,
  destination,
  onStartChange,
  onDestinationChange,
  onStartNavigation,
  estimatedTime,
  canStart,
  transportPreference,
  onTransportPreferenceChange,
  currentPath,
}) => {
  const hasFloorChange = pathHasFloorChange(currentPath);
  const panelRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  // Get floor info for display
  const startNode = startLocation ? getNode(startLocation) : null;
  const endNode = destination ? getNode(destination) : null;
  const showFloorInfo = startNode && endNode && startNode.floor !== endNode.floor;

  // Swap start and destination
  const handleSwap = () => {
    const tempStart = startLocation;
    onStartChange(destination);
    onDestinationChange(tempStart);
  };

  // Handle drag start
  const handleDragStart = (clientY: number) => {
    setIsDragging(true);
    setDragStart(clientY);
    setCurrentY(0);
  };

  // Handle drag move
  const handleDragMove = (clientY: number) => {
    if (!isDragging) return;
    const deltaY = clientY - dragStart;
    if (deltaY > 0) {
      // Only allow dragging down, with resistance after threshold
      const resistance = deltaY > 150 ? 0.5 : 1;
      setCurrentY(deltaY * resistance);
    }
  };

  // Handle drag end
  const handleDragEnd = () => {
    if (!isDragging) return;
    
    const threshold = 100; // Dismiss threshold in pixels
    if (currentY > threshold) {
      setIsDismissed(true);
      // Reset after animation
      setTimeout(() => {
        setIsDismissed(false);
        setCurrentY(0);
      }, 300);
    } else {
      // Snap back
      setCurrentY(0);
    }
    setIsDragging(false);
  };

  // Touch event handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    handleDragStart(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      e.preventDefault();
      handleDragMove(e.touches[0].clientY);
    }
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    handleDragStart(e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleDragMove(e.clientY);
    }
  };

  const handleMouseUp = () => {
    handleDragEnd();
  };

  // Global mouse move/up handlers
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        handleDragMove(e.clientY);
      };
      const handleGlobalMouseUp = () => {
        handleDragEnd();
      };

      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove);
        document.removeEventListener('mouseup', handleGlobalMouseUp);
      };
    }
  }, [isDragging, dragStart, currentY]);

  const translateY = isDismissed ? '100%' : `${currentY}px`;
  const opacity = isDismissed ? 0 : Math.max(0.5, 1 - currentY / 300);
  const scale = isDismissed ? 0.95 : Math.max(0.98, 1 - currentY / 500);

  return (
    <div 
      ref={panelRef}
      className="absolute bottom-0 left-0 right-0 slide-up"
      style={{
        transform: `translateY(${translateY}) scale(${scale})`,
        opacity,
        transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease-out',
      }}
    >
      <div 
        className="glass-panel rounded-t-3xl rounded-b-none p-6 pb-8"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Header - draggable handle */}
        <div 
          className="flex items-center justify-center mb-4 cursor-grab active:cursor-grabbing select-none touch-none"
          onMouseDown={handleMouseDown}
        >
          <div className="w-12 h-1 bg-muted-foreground/20 rounded-full" />
        </div>

        {/* Quick Navigation Buttons */}
        {!startLocation && (
          <div className="mb-4">
            <QuickNav
              onSelect={onDestinationChange}
              currentDestination={destination}
              onStartSelect={onStartChange}
            />
          </div>
        )}

        {/* Location selectors with swap button */}
        <div className="relative space-y-3 mb-4">
          <LocationSelector
            type="start"
            value={startLocation}
            onChange={onStartChange}
            excludeValue={destination}
          />

          {/* Swap button */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[50%] -translate-y-1/2 z-10">
            <button
              onClick={handleSwap}
              disabled={!startLocation || !destination}
              className="w-10 h-10 rounded-full bg-background border-2 border-muted flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              title="Swap start and destination"
            >
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          <LocationSelector
            type="destination"
            value={destination}
            onChange={onDestinationChange}
            excludeValue={startLocation}
          />
        </div>

        {/* Path Info Section */}
        {canStart && (
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {/* Estimated time */}
            {estimatedTime !== undefined && (
              <div className="flex items-center gap-2 px-3 py-2 bg-secondary/50 rounded-xl">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">
                  {estimatedTime < 1 ? '< 1' : Math.ceil(estimatedTime)} min walk
                </span>
              </div>
            )}

            {/* Floor change indicator */}
            {showFloorInfo && (
              <div className="flex items-center gap-2 px-3 py-2 bg-accent/10 rounded-xl">
                <Layers className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-foreground">
                  Floor {startNode.floor === 0 ? 'G' : startNode.floor} → {endNode.floor === 0 ? 'G' : endNode.floor}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Transport preference (only show if floor change needed) */}
        {hasFloorChange && (
          <div className="mb-4">
            <TransportPreference
              value={transportPreference}
              onChange={onTransportPreferenceChange}
            />
          </div>
        )}

        {/* Start button */}
        <button
          onClick={onStartNavigation}
          disabled={!canStart}
          className={`w-full nav-button-accent flex items-center justify-center gap-3 ${!canStart ? 'opacity-50 cursor-not-allowed' : ''
            }`}
        >
          <Navigation className="w-5 h-5" />
          <span>Start Navigation</span>
        </button>

        {/* Helper text */}
        {!canStart && (
          <p className="text-center text-sm text-muted-foreground mt-3">
            {!startLocation && !destination
              ? 'Select start and destination locations'
              : !startLocation
                ? 'Select your starting location'
                : 'Select a destination'}
          </p>
        )}

        {/* Tap on map hint */}
        {!destination && (
          <p className="text-center text-xs text-accent mt-2">
            💡 Tip: Tap on any room on the map to set it as destination
          </p>
        )}
      </div>
    </div>
  );
};
