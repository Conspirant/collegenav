import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CampusMap } from '@/components/CampusMap';
import { StartPanel } from '@/components/StartPanel';
import { NavigationControls } from '@/components/NavigationControls';
import { useVoiceNavigation } from '@/hooks/useVoiceNavigation';
import {
  findShortestPath,
  getPathCoordinates,
  generateInstructions,
  getWalkingTime,
  NavigationInstruction
} from '@/utils/pathfinding';
import { nodes, TransportPreference, getNode } from '@/data/campusGraph';
import { toast } from 'sonner';

const Index: React.FC = () => {
  // Location state
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [transportPreference, setTransportPreference] = useState<TransportPreference>('any');
  const [currentFloor, setCurrentFloor] = useState(0);

  // Navigation state
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [pathCoordinates, setPathCoordinates] = useState<{ x: number; y: number; floor: number }[]>([]);
  const [markerPosition, setMarkerPosition] = useState<{ x: number; y: number; floor: number } | undefined>();
  const [currentInstructionIndex, setCurrentInstructionIndex] = useState(0);
  const [instructions, setInstructions] = useState<NavigationInstruction[]>([]);
  const [estimatedTime, setEstimatedTime] = useState<number | undefined>();

  // Voice navigation
  const { speak, stop: stopSpeaking, isMuted, toggleMute } = useVoiceNavigation();

  // Animation ref
  const animationRef = useRef<number>();
  const progressRef = useRef(0);

  // Calculate path when locations or transport preference changes
  useEffect(() => {
    if (startLocation && destination) {
      const result = findShortestPath(startLocation, destination, transportPreference);
      if (result) {
        setCurrentPath(result.path);
        const coords = getPathCoordinates(result.path);
        setPathCoordinates(coords);
        setEstimatedTime(getWalkingTime(result.distance));

        // Set current floor to start location's floor
        const startNode = getNode(startLocation);
        if (startNode) {
          setCurrentFloor(startNode.floor);
        }
      } else {
        setCurrentPath([]);
        setPathCoordinates([]);
        setEstimatedTime(undefined);
      }
    } else {
      setCurrentPath([]);
      setPathCoordinates([]);
      setEstimatedTime(undefined);
    }
  }, [startLocation, destination, transportPreference]);

  // Handle room click on map - set as destination
  const handleRoomClick = useCallback((nodeId: string) => {
    if (isNavigating) return; // Don't allow changes while navigating

    const node = getNode(nodeId);
    if (!node) return;

    // If no start location, set as destination
    if (!startLocation) {
      setDestination(nodeId);
      toast.success(`Destination: ${node.label}`, {
        description: 'Now select your starting location',
        duration: 2000,
      });
    } else if (nodeId === startLocation) {
      // If clicking the start location, unset it
      setStartLocation('');
      toast.info('Start location cleared');
    } else {
      // Set as destination
      setDestination(nodeId);
      toast.success(`Destination: ${node.label}`, {
        duration: 2000,
      });
    }

    // Switch to the clicked room's floor
    setCurrentFloor(node.floor);
  }, [isNavigating, startLocation]);

  // Start navigation
  const handleStartNavigation = useCallback(() => {
    if (!startLocation || !destination || currentPath.length < 2) return;

    setIsNavigating(true);
    const navInstructions = generateInstructions(currentPath);
    setInstructions(navInstructions);
    setCurrentInstructionIndex(0);
    progressRef.current = 0;

    // Start at first position
    const startNode = nodes.find(n => n.id === startLocation);
    if (startNode) {
      setMarkerPosition({ x: startNode.x, y: startNode.y, floor: startNode.floor });
      setCurrentFloor(startNode.floor);
    }

    // Speak first instruction with enhanced welcome
    if (navInstructions.length > 0) {
      const firstInstruction = navInstructions[0];
      const destNode = getNode(destination);
      if (destNode) {
        speak(`Navigation started. ${firstInstruction.text}. Your destination is ${destNode.label}.`, { delay: 500 });
      } else {
        speak(firstInstruction.text, { delay: 500 });
      }
    }

    toast.success('Navigation started!', {
      description: 'Follow the glowing path on the map',
    });

    // Start marker animation
    animateMarker(0);
  }, [startLocation, destination, currentPath, speak]);

  // Animate marker along path with enhanced voice navigation
  const animateMarker = useCallback((startIndex: number) => {
    if (pathCoordinates.length < 2) return;

    let currentSegment = startIndex;
    let segmentProgress = 0;
    const speed = 0.006; // Slightly slower for clarity
    let lastAnnouncedProgress = 0;
    let lastApproachAnnouncement = '';

    const animate = () => {
      if (currentSegment >= pathCoordinates.length - 1) {
        // Reached destination
        const lastCoord = pathCoordinates[pathCoordinates.length - 1];
        setMarkerPosition(lastCoord);
        progressRef.current = 100;

        // Speak arrival with enhanced message
        const arrivalInstruction = instructions.find(i => i.type === 'arrival');
        if (arrivalInstruction) {
          speak(arrivalInstruction.text, { priority: 'high' });
        }

        const destNode = getNode(destination);
        toast.success('You have arrived!', {
          description: destNode ? destNode.label : 'Destination reached',
        });

        // Stop navigation after a delay
        setTimeout(() => {
          handleStopNavigation();
        }, 3000);
        return;
      }

      segmentProgress += speed;

      // Check for approaching landmarks (when 70% through segment)
      if (segmentProgress > 0.7 && currentSegment < currentPath.length - 1) {
        const nextNodeId = currentPath[currentSegment + 1];
        const nextNode = getNode(nextNodeId);
        if (nextNode && (nextNode.type === 'room' || nextNode.type === 'landmark' || nextNode.type === 'stairs' || nextNode.type === 'elevator')) {
          const approachKey = `${currentSegment}-${nextNodeId}`;
          if (approachKey !== lastApproachAnnouncement) {
            lastApproachAnnouncement = approachKey;
            const dist = Math.round((1 - segmentProgress) * 50); // Approximate distance
            if (nextNode.type === 'stairs' || nextNode.type === 'elevator') {
              speak(`Approaching ${nextNode.label}`, { delay: 100 });
            } else if (dist < 20) {
              speak(`You're approaching ${nextNode.label}`, { delay: 100 });
            }
          }
        }
      }

      // Progress announcements at 25%, 50%, 75%
      const currentProgress = (currentSegment + segmentProgress) / (pathCoordinates.length - 1);
      if (currentProgress >= 0.25 && lastAnnouncedProgress < 0.25) {
        speak('You\'re about a quarter of the way there', { delay: 200 });
        lastAnnouncedProgress = 0.25;
      } else if (currentProgress >= 0.5 && lastAnnouncedProgress < 0.5) {
        speak('You\'re halfway there', { delay: 200 });
        lastAnnouncedProgress = 0.5;
      } else if (currentProgress >= 0.75 && lastAnnouncedProgress < 0.75) {
        speak('You\'re almost there', { delay: 200 });
        lastAnnouncedProgress = 0.75;
      }

      if (segmentProgress >= 1) {
        segmentProgress = 0;
        currentSegment++;
        lastApproachAnnouncement = ''; // Reset approach announcement

        // Check for instruction at this node
        if (currentSegment < currentPath.length) {
          const currentNodeId = currentPath[currentSegment];
          const instruction = instructions.find(i => i.nodeId === currentNodeId);
          if (instruction && instruction.type !== 'start') {
            setCurrentInstructionIndex(instructions.indexOf(instruction));
            // Add slight delay for natural speech flow
            speak(instruction.text, { delay: 300 });
          }
        }
      }

      if (currentSegment < pathCoordinates.length - 1) {
        const start = pathCoordinates[currentSegment];
        const end = pathCoordinates[currentSegment + 1];

        const x = start.x + (end.x - start.x) * segmentProgress;
        const y = start.y + (end.y - start.y) * segmentProgress;

        // Interpolate floor (snap at midpoint)
        const floor = segmentProgress < 0.5 ? start.floor : end.floor;

        setMarkerPosition({ x, y, floor });

        // Update progress
        const totalSegments = pathCoordinates.length - 1;
        const completedSegments = currentSegment + segmentProgress;
        progressRef.current = (completedSegments / totalSegments) * 100;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [pathCoordinates, currentPath, instructions, speak, destination]);

  // Stop navigation
  const handleStopNavigation = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsNavigating(false);
    setMarkerPosition(undefined);
    setCurrentInstructionIndex(0);
    progressRef.current = 0;
    stopSpeaking();
  }, [stopSpeaking]);

  // Recenter map on marker
  const handleRecenter = useCallback(() => {
    if (markerPosition) {
      setCurrentFloor(markerPosition.floor);
    }
    toast('Map recentered');
  }, [markerPosition]);

  // Handle floor change
  const handleFloorChange = useCallback((floor: number) => {
    setCurrentFloor(floor);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const canStart = !!startLocation && !!destination && currentPath.length >= 2;
  const currentInstruction = instructions[currentInstructionIndex]?.text;

  return (
    <div className="fixed inset-0 bg-background overflow-hidden">
      {/* Map */}
      <CampusMap
        pathCoordinates={isNavigating ? pathCoordinates : (canStart ? pathCoordinates : [])}
        markerPosition={markerPosition}
        selectedStart={startLocation}
        selectedEnd={destination}
        currentFloor={currentFloor}
        onFloorChange={handleFloorChange}
        onRoomClick={handleRoomClick}
      />

      {/* Navigation UI */}
      {isNavigating ? (
        <NavigationControls
          isNavigating={isNavigating}
          isMuted={isMuted}
          currentInstruction={currentInstruction}
          onRecenter={handleRecenter}
          onToggleMute={toggleMute}
          onStop={handleStopNavigation}
          progress={progressRef.current}
        />
      ) : (
        <StartPanel
          startLocation={startLocation}
          destination={destination}
          onStartChange={setStartLocation}
          onDestinationChange={setDestination}
          onStartNavigation={handleStartNavigation}
          estimatedTime={estimatedTime}
          canStart={canStart}
          transportPreference={transportPreference}
          onTransportPreferenceChange={setTransportPreference}
          currentPath={currentPath}
        />
      )}

      {/* App title when not navigating */}
      {!isNavigating && (
        <div className="absolute top-4 left-4 right-20">
          <div className="glass-panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <span className="text-xl">🏫</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Campus Navigator</h1>
              <p className="text-sm text-muted-foreground">
                {currentFloor === 0 ? 'Ground' : currentFloor === 1 ? '1st' : '2nd'} Floor • Tap rooms to navigate
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
