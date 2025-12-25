import React, { useRef, useState, useEffect } from 'react';
import { nodes, getFloorNodes, floors, Node } from '@/data/campusGraph';
import { ChevronUp, ChevronDown, ZoomIn, ZoomOut, Locate } from 'lucide-react';

interface CampusMapProps {
  pathCoordinates?: { x: number; y: number; floor: number }[];
  markerPosition?: { x: number; y: number; floor: number };
  onRecenter?: () => void;
  selectedStart?: string;
  selectedEnd?: string;
  currentFloor: number;
  onFloorChange: (floor: number) => void;
  onRoomClick?: (nodeId: string) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({
  pathCoordinates = [],
  markerPosition,
  selectedStart,
  selectedEnd,
  currentFloor,
  onFloorChange,
  onRoomClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 50, width: 900, height: 600 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  // Get floor-specific path coordinates
  const floorPathCoords = pathCoordinates.filter(p => p.floor === currentFloor);

  // Center on marker when navigating
  useEffect(() => {
    if (markerPosition && markerPosition.floor === currentFloor) {
      setViewBox(prev => ({
        ...prev,
        x: markerPosition.x - prev.width / 2,
        y: markerPosition.y - prev.height / 2,
      }));
    }
  }, [markerPosition, currentFloor]);

  // Auto-switch floor when marker changes floors
  useEffect(() => {
    if (markerPosition && markerPosition.floor !== currentFloor) {
      onFloorChange(markerPosition.floor);
    }
  }, [markerPosition, currentFloor, onFloorChange]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragStart.x) / zoom;
    const dy = (e.clientY - dragStart.y) / zoom;
    setViewBox(prev => ({
      ...prev,
      x: prev.x - dx,
      y: prev.y - dy,
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.3, 3));
    setViewBox(prev => ({
      ...prev,
      width: 900 / Math.min(zoom * 1.3, 3),
      height: 550 / Math.min(zoom * 1.3, 3),
    }));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.3, 0.5));
    setViewBox(prev => ({
      ...prev,
      width: 900 / Math.max(zoom / 1.3, 0.5),
      height: 550 / Math.max(zoom / 1.3, 0.5),
    }));
  };

  const handleRecenter = () => {
    setViewBox({ x: 0, y: 50, width: 900 / zoom, height: 600 / zoom });
  };

  // Generate path string for navigation line
  const pathString = floorPathCoords.length > 1
    ? `M ${floorPathCoords.map(p => `${p.x} ${p.y}`).join(' L ')}`
    : '';

  // Get nodes for current floor
  const floorNodes = getFloorNodes(currentFloor);
  const startNode = selectedStart ? nodes.find(n => n.id === selectedStart) : null;
  const endNode = selectedEnd ? nodes.find(n => n.id === selectedEnd) : null;

  // Handle room click
  const handleRoomClick = (nodeId: string) => {
    if (onRoomClick) {
      onRoomClick(nodeId);
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Floor Selector */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={() => onFloorChange(Math.min(2, currentFloor + 1))}
          disabled={currentFloor >= 2}
          className="control-button hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Go up one floor"
        >
          <ChevronUp className="w-5 h-5" />
        </button>

        <div className="glass-panel px-3 py-2 text-center min-w-[80px]">
          <span className="text-xs text-muted-foreground block">Floor</span>
          <span className="text-lg font-bold text-foreground">{currentFloor === 0 ? 'G' : currentFloor}</span>
        </div>

        <button
          onClick={() => onFloorChange(Math.max(0, currentFloor - 1))}
          disabled={currentFloor <= 0}
          className="control-button hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Go down one floor"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-24 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="control-button hover:bg-secondary"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={handleRecenter}
          className="control-button hover:bg-secondary"
          aria-label="Recenter"
        >
          <Locate className="w-5 h-5" />
        </button>
        <button
          onClick={handleZoomOut}
          className="control-button hover:bg-secondary"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
      </div>

      {/* Room Tooltip */}
      {hoveredRoom && (
        <div className="absolute top-20 left-4 z-30 glass-panel p-3 max-w-[200px]">
          {(() => {
            const room = nodes.find(n => n.id === hoveredRoom);
            if (!room) return null;
            return (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{room.icon || '📍'}</span>
                  <span className="font-bold text-foreground">{room.label}</span>
                </div>
                {room.description && (
                  <p className="text-xs text-muted-foreground">{room.description}</p>
                )}
                <p className="text-xs text-accent mt-1">Click to set as destination</p>
              </>
            );
          })()}
        </div>
      )}

      {/* Map Container */}
      <div
        ref={containerRef}
        className="w-full h-full bg-background overflow-hidden touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
          className="w-full h-full"
          style={{ touchAction: 'none' }}
        >
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.2" />
            </filter>

            <radialGradient id="markerGradient">
              <stop offset="0%" stopColor="hsl(217, 91%, 60%)" />
              <stop offset="100%" stopColor="hsl(217, 91%, 50%)" />
            </radialGradient>

            <pattern id="gridPattern" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="hsl(210, 30%, 88%)" strokeWidth="0.5" />
            </pattern>

            {/* Blueprint-style gradient background */}
            <linearGradient id="blueprintBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(210, 40%, 96%)" />
              <stop offset="100%" stopColor="hsl(210, 35%, 93%)" />
            </linearGradient>
          </defs>

          {/* Background with grid */}
          <rect x="-50" y="0" width="1000" height="700" fill="url(#blueprintBg)" />
          <rect x="-50" y="0" width="1000" height="700" fill="url(#gridPattern)" />

          {/* Floor Label */}
          <text x="450" y="80" textAnchor="middle" className="fill-muted-foreground font-bold text-xl">
            {floors[currentFloor]?.label || `Floor ${currentFloor}`}
          </text>

          {/* Main Building Outline - L-shaped as per blueprint */}
          <BuildingOutline />

          {/* Corridors */}
          <CorridorLayout />

          {/* Render floor-specific rooms */}
          <RoomLayout
            floor={currentFloor}
            hoveredRoom={hoveredRoom}
            selectedStart={selectedStart}
            selectedEnd={selectedEnd}
            onRoomHover={setHoveredRoom}
            onRoomClick={handleRoomClick}
          />

          {/* Stairs and Elevator */}
          <StairsElevatorLayout currentFloor={currentFloor} />

          {/* Navigation Path */}
          {pathString && (
            <>
              {/* Path glow */}
              <path
                d={pathString}
                fill="none"
                stroke="hsl(168, 76%, 50%)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#glow)"
                opacity="0.4"
              />
              {/* Main path */}
              <path
                d={pathString}
                fill="none"
                stroke="hsl(168, 80%, 45%)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Animated dots */}
              <path
                d={pathString}
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="3 15"
                className="dot-flow"
              />
            </>
          )}

          {/* Start marker */}
          {startNode && startNode.floor === currentFloor && (
            <g>
              <circle cx={startNode.x} cy={startNode.y} r="20" fill="hsl(142, 60%, 50%)" opacity="0.25" />
              <circle cx={startNode.x} cy={startNode.y} r="14" fill="hsl(142, 60%, 50%)" filter="url(#shadow)" />
              <text x={startNode.x} y={startNode.y + 5} textAnchor="middle" className="fill-white font-bold text-sm">A</text>
            </g>
          )}

          {/* End marker */}
          {endNode && endNode.floor === currentFloor && (
            <g>
              <circle cx={endNode.x} cy={endNode.y} r="20" fill="hsl(0, 70%, 55%)" opacity="0.25" />
              <circle cx={endNode.x} cy={endNode.y} r="14" fill="hsl(0, 70%, 55%)" filter="url(#shadow)" />
              <text x={endNode.x} y={endNode.y + 5} textAnchor="middle" className="fill-white font-bold text-sm">B</text>
            </g>
          )}

          {/* User marker */}
          {markerPosition && markerPosition.floor === currentFloor && (
            <g>
              <circle
                cx={markerPosition.x}
                cy={markerPosition.y}
                r="28"
                fill="none"
                stroke="hsl(217, 91%, 60%)"
                strokeWidth="3"
                opacity="0.4"
                className="marker-pulse"
              />
              <circle
                cx={markerPosition.x}
                cy={markerPosition.y}
                r="16"
                fill="url(#markerGradient)"
                stroke="white"
                strokeWidth="3"
                filter="url(#shadow)"
              />
              <circle
                cx={markerPosition.x}
                cy={markerPosition.y}
                r="5"
                fill="white"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

// Building Outline - L-shaped structure matching blueprint exactly
const BuildingOutline: React.FC = () => (
  <>
    {/* Main building envelope - L-shaped: longer horizontal arm, shorter vertical arm on left */}
    <path
      d={`
        M 50 200
        L 50 600
        L 900 600
        L 900 200
        L 750 200
        L 750 300
        L 200 300
        L 200 200
        Z
      `}
      fill="hsl(40, 25%, 97%)"
      stroke="hsl(220, 20%, 75%)"
      strokeWidth="3"
    />

    {/* Inner building details - slight inset for depth */}
    <path
      d={`
        M 60 210
        L 60 590
        L 890 590
        L 890 210
        L 740 210
        L 740 290
        L 190 290
        L 190 210
        Z
      `}
      fill="none"
      stroke="hsl(220, 15%, 85%)"
      strokeWidth="1"
      strokeDasharray="4 4"
    />
  </>
);

// Corridor Layout - matching blueprint pathways exactly (L-shaped main corridor)
const CorridorLayout: React.FC = () => (
  <>
    {/* Main horizontal corridor (top) - runs across the top of L-shape */}
    <path
      d="M 150 380 L 850 380"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="50"
      strokeLinecap="round"
    />

    {/* Main horizontal corridor (bottom) - runs along bottom of L-shape */}
    <path
      d="M 150 520 L 850 520"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="50"
      strokeLinecap="round"
    />

    {/* Vertical corridor left side - connects top and bottom (L-shape vertical arm) */}
    <path
      d="M 150 300 L 150 570"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="50"
      strokeLinecap="round"
    />

    {/* Vertical connector center - connects top and bottom corridors */}
    <path
      d="M 380 380 L 380 520"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="50"
      strokeLinecap="round"
    />

    {/* Vertical connector at east junction */}
    <path
      d="M 750 380 L 750 520"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="50"
      strokeLinecap="round"
    />

    {/* Library corridor - vertical on right side */}
    <path
      d="M 850 400 L 850 600"
      fill="none"
      stroke="hsl(0, 0%, 98%)"
      strokeWidth="45"
      strokeLinecap="round"
    />
  </>
);

// Room rendering component
interface RoomLayoutProps {
  floor: number;
  hoveredRoom: string | null;
  selectedStart?: string;
  selectedEnd?: string;
  onRoomHover: (id: string | null) => void;
  onRoomClick: (id: string) => void;
}

const RoomLayout: React.FC<RoomLayoutProps> = ({
  floor,
  hoveredRoom,
  selectedStart,
  selectedEnd,
  onRoomHover,
  onRoomClick
}) => {
  const floorNodes = getFloorNodes(floor);
  const rooms = floorNodes.filter(n => n.type === 'room' || n.type === 'entrance');

  const getRoomColor = (node: Node) => {
    if (node.id === selectedStart) return 'hsl(142, 60%, 85%)';
    if (node.id === selectedEnd) return 'hsl(0, 60%, 85%)';
    if (node.id === hoveredRoom) return 'hsl(217, 70%, 90%)';

    // Color by block/type
    switch (node.block) {
      case 'CSE': return 'hsl(217, 70%, 94%)';
      case 'ECE': return 'hsl(142, 60%, 94%)';
      case 'Civil': return 'hsl(30, 70%, 94%)';
      case 'EEE': return 'hsl(50, 60%, 94%)';
      case 'Mechanical': return 'hsl(30, 60%, 94%)';
      case 'Admin': return 'hsl(45, 60%, 94%)';
      case 'Labs': return 'hsl(270, 50%, 94%)';
      case 'Facilities': return 'hsl(200, 40%, 94%)';
      default: return 'hsl(0, 0%, 96%)';
    }
  };

  const getRoomStroke = (node: Node) => {
    if (node.id === selectedStart) return 'hsl(142, 60%, 50%)';
    if (node.id === selectedEnd) return 'hsl(0, 60%, 50%)';
    if (node.id === hoveredRoom) return 'hsl(217, 70%, 60%)';

    switch (node.block) {
      case 'CSE': return 'hsl(217, 50%, 70%)';
      case 'ECE': return 'hsl(142, 40%, 70%)';
      case 'Civil': return 'hsl(30, 50%, 70%)';
      case 'EEE': return 'hsl(50, 40%, 70%)';
      case 'Mechanical': return 'hsl(30, 40%, 70%)';
      case 'Admin': return 'hsl(45, 40%, 70%)';
      case 'Labs': return 'hsl(270, 40%, 70%)';
      case 'Facilities': return 'hsl(200, 30%, 70%)';
      default: return 'hsl(220, 15%, 80%)';
    }
  };

  // Get room dimensions based on type
  const getRoomSize = (node: Node) => {
    if (node.type === 'entrance') return { w: 90, h: 55 };
    if (node.label.includes('Lab') || node.label === 'Library' || node.label === 'Seminar Hall') {
      return { w: 120, h: 75 };
    }
    if (node.label.includes('WC')) return { w: 70, h: 50 };
    return { w: 100, h: 60 };
  };

  return (
    <g>
      {rooms.map(node => {
        const size = getRoomSize(node);
        const isSelected = node.id === selectedStart || node.id === selectedEnd;
        const isHovered = node.id === hoveredRoom;

        return (
          <g
            key={node.id}
            className="cursor-pointer transition-all"
            onMouseEnter={() => onRoomHover(node.id)}
            onMouseLeave={() => onRoomHover(null)}
            onClick={(e) => {
              e.stopPropagation();
              onRoomClick(node.id);
            }}
          >
            {/* Room rectangle */}
            <rect
              x={node.x - size.w / 2}
              y={node.y - size.h / 2}
              width={size.w}
              height={size.h}
              rx="8"
              fill={getRoomColor(node)}
              stroke={getRoomStroke(node)}
              strokeWidth={isSelected || isHovered ? 3 : 2}
              filter={isHovered ? "url(#shadow)" : undefined}
              style={{ transition: 'all 0.2s ease' }}
            />

            {/* Room icon */}
            {node.icon && (
              <text
                x={node.x}
                y={node.y - 8}
                textAnchor="middle"
                className="text-base pointer-events-none"
              >
                {node.icon}
              </text>
            )}

            {/* Room label */}
            <text
              x={node.x}
              y={node.y + (node.icon ? 12 : 5)}
              textAnchor="middle"
              className={`fill-foreground pointer-events-none ${node.label.length > 10 ? 'text-xs' : 'text-sm'
                } font-semibold`}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// Stairs and Elevator layout - matching blueprint positions exactly
const StairsElevatorLayout: React.FC<{ currentFloor: number }> = ({ currentFloor }) => (
  <>
    {/* West Stairs - top-left corner (spiral staircase) */}
    <g>
      <circle cx="100" cy="220" r="30" fill="hsl(200, 50%, 92%)" stroke="hsl(200, 40%, 70%)" strokeWidth="2" />
      <text x="100" y="225" textAnchor="middle" className="text-xl pointer-events-none">🚶</text>
      <text x="100" y="240" textAnchor="middle" className="fill-muted-foreground font-medium text-xs">Stairs</text>
      {currentFloor < 2 && <text x="100" y="205" textAnchor="middle" className="fill-accent text-sm">↑</text>}
      {currentFloor > 0 && <text x="100" y="255" textAnchor="middle" className="fill-accent text-sm">↓</text>}
    </g>

    {/* Elevator - above entrance, slightly to the right */}
    <g>
      <rect x="125" y="455" width="55" height="65" rx="8" fill="hsl(45, 50%, 92%)" stroke="hsl(45, 40%, 70%)" strokeWidth="2" />
      <text x="152" y="483" textAnchor="middle" className="text-xl pointer-events-none">🛗</text>
      <text x="152" y="508" textAnchor="middle" className="fill-muted-foreground font-medium text-xs">Elevator</text>
      <text x="152" y="528" textAnchor="middle" className="fill-muted-foreground text-[10px]">G-1-2</text>
    </g>

    {/* East Stairs - in bottom-right section, near library */}
    <g>
      <rect x="823" y="425" width="55" height="65" rx="8" fill="hsl(200, 50%, 92%)" stroke="hsl(200, 40%, 70%)" strokeWidth="2" />
      <text x="850" y="453" textAnchor="middle" className="text-xl pointer-events-none">🚶</text>
      <text x="850" y="478" textAnchor="middle" className="fill-muted-foreground font-medium text-xs">Stairs</text>
      {currentFloor < 2 && <text x="850" y="418" textAnchor="middle" className="fill-accent text-sm">↑</text>}
      {currentFloor > 0 && <text x="850" y="500" textAnchor="middle" className="fill-accent text-sm">↓</text>}
    </g>
  </>
);
