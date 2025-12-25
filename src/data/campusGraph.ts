// Campus navigation graph - nodes represent locations, edges represent walkable paths
// Based on the provided architectural blueprint

export interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  type: 'room' | 'corridor' | 'intersection' | 'entrance' | 'exit' | 'landmark' | 'stairs' | 'elevator';
  floor: number; // 0 = Ground, 1 = First, 2 = Second
  block?: string;
  icon?: string; // Emoji icon for quick navigation
  description?: string; // Room description for details panel
}

export interface Edge {
  from: string;
  to: string;
  weight: number;
  isStairs?: boolean;
  isElevator?: boolean;
}

export type TransportPreference = 'stairs' | 'elevator' | 'any';

// Map dimensions - matching the blueprint proportions
export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 600;

// Floor labels
export const floors = [
  { id: 0, label: 'Ground Floor' },
  { id: 1, label: 'First Floor' },
  { id: 2, label: 'Second Floor' },
];

// All navigable locations on campus - based on the provided blueprint
// Blueprint shows an L-shaped building with:
// - Left side: Stairs, Entrance
// - Center-left: Elevator
// - Center: CAED Lab, Mech Dept
// - Center-bottom: Seminar Hall
// - Right side: Office (top), Boys WC, Library (bottom)
export const nodes: Node[] = [
  // ==================== GROUND FLOOR (0) ====================
  
  // Main Entrance (bottom-left corner as per blueprint)
  { 
    id: 'g-entrance', 
    x: 100, 
    y: 570, 
    label: 'Main Entrance', 
    type: 'entrance', 
    floor: 0,
    icon: '🚪',
    description: 'Main building entrance with security desk'
  },
  
  // Left Stairs (top-left corner - spiral staircase as per blueprint)
  { 
    id: 'g-stairs-left', 
    x: 100, 
    y: 220, 
    label: 'West Stairs', 
    type: 'stairs', 
    floor: 0,
    icon: '🚶',
    description: 'Staircase to upper floors'
  },
  
  // Elevator (above entrance, slightly to the right - as per blueprint)
  { 
    id: 'g-elevator', 
    x: 150, 
    y: 480, 
    label: 'Elevator', 
    type: 'elevator', 
    floor: 0,
    icon: '🛗',
    description: 'Elevator access to all floors'
  },
  
  // Main corridors - creating L-shaped path matching blueprint exactly
  { id: 'g-lobby', x: 150, y: 520, label: 'Main Lobby', type: 'intersection', floor: 0 },
  { id: 'g-corridor-1', x: 380, y: 520, label: 'Central Corridor', type: 'corridor', floor: 0 },
  { id: 'g-corridor-2', x: 550, y: 520, label: 'East Corridor', type: 'corridor', floor: 0 },
  { id: 'g-corridor-north', x: 380, y: 380, label: 'North Corridor', type: 'corridor', floor: 0 },
  { id: 'g-corridor-ne', x: 550, y: 380, label: 'NE Junction', type: 'corridor', floor: 0 },
  { id: 'g-corridor-east', x: 750, y: 380, label: 'East Wing', type: 'corridor', floor: 0 },
  { id: 'g-corridor-se', x: 750, y: 520, label: 'SE Junction', type: 'corridor', floor: 0 },
  { id: 'g-lib-corridor', x: 850, y: 520, label: 'Library Corridor', type: 'corridor', floor: 0 },
  
  // CAED Lab (center-right of entrance/elevator - large room as per blueprint)
  { 
    id: 'g-caed-lab', 
    x: 420, 
    y: 570, 
    label: 'CAED Lab', 
    type: 'room', 
    floor: 0, 
    block: 'Labs',
    icon: '💻',
    description: 'Computer Aided Engineering Design Laboratory'
  },
  
  // Mech Department (above CAED LAB - as per blueprint)
  { 
    id: 'g-mech-dept', 
    x: 420, 
    y: 380, 
    label: 'Mech Dept', 
    type: 'room', 
    floor: 0, 
    block: 'Mechanical',
    icon: '⚙️',
    description: 'Mechanical Engineering Department Office'
  },
  
  // Seminar Hall (below mech dept, to the right of CAED LAB - as per blueprint)
  { 
    id: 'g-seminar-hall', 
    x: 550, 
    y: 570, 
    label: 'Seminar Hall', 
    type: 'room', 
    floor: 0, 
    block: 'Facilities',
    icon: '🎤',
    description: 'Large seminar hall for presentations and events'
  },
  
  // Office (top-right corner - as per blueprint)
  { 
    id: 'g-office', 
    x: 750, 
    y: 250, 
    label: 'Office', 
    type: 'room', 
    floor: 0, 
    block: 'Admin',
    icon: '🏢',
    description: 'Administrative office'
  },
  
  // Boys WC (below office - as per blueprint)
  { 
    id: 'g-boys-wc', 
    x: 750, 
    y: 380, 
    label: 'Boys WC', 
    type: 'room', 
    floor: 0, 
    block: 'Facilities',
    icon: '🚹',
    description: 'Boys washroom'
  },
  
  // Library (bottom-right, large area - as per blueprint)
  { 
    id: 'g-library', 
    x: 850, 
    y: 570, 
    label: 'Library', 
    type: 'room', 
    floor: 0, 
    block: 'Facilities',
    icon: '📚',
    description: 'Main library with reading area and book collection'
  },
  
  // Lib (narrow vertical room to the right of boys wc - as per blueprint)
  { 
    id: 'g-lib', 
    x: 850, 
    y: 380, 
    label: 'Lib', 
    type: 'room', 
    floor: 0, 
    block: 'Facilities',
    icon: '📖',
    description: 'Library annex'
  },
  
  // Right Stairs (in bottom-right section, near library - as per blueprint)
  { 
    id: 'g-stairs-right', 
    x: 850, 
    y: 450, 
    label: 'East Stairs', 
    type: 'stairs', 
    floor: 0,
    icon: '🚶',
    description: 'Staircase near library'
  },
  
  // ==================== FIRST FLOOR (1) ====================
  
  // Stairs & Elevator
  { id: 'f1-stairs-left', x: 100, y: 220, label: 'West Stairs', type: 'stairs', floor: 1, icon: '🚶' },
  { id: 'f1-elevator', x: 150, y: 480, label: 'Elevator', type: 'elevator', floor: 1, icon: '🛗' },
  { id: 'f1-stairs-right', x: 850, y: 450, label: 'East Stairs', type: 'stairs', floor: 1, icon: '🚶' },
  
  // Corridors
  { id: 'f1-lobby', x: 150, y: 520, label: 'First Floor Lobby', type: 'intersection', floor: 1 },
  { id: 'f1-corridor-1', x: 380, y: 520, label: 'Central Corridor', type: 'corridor', floor: 1 },
  { id: 'f1-corridor-2', x: 550, y: 520, label: 'East Corridor', type: 'corridor', floor: 1 },
  { id: 'f1-corridor-north', x: 380, y: 380, label: 'North Corridor', type: 'corridor', floor: 1 },
  { id: 'f1-corridor-ne', x: 550, y: 380, label: 'NE Junction', type: 'corridor', floor: 1 },
  { id: 'f1-corridor-east', x: 750, y: 380, label: 'East Wing', type: 'corridor', floor: 1 },
  { id: 'f1-corridor-se', x: 750, y: 520, label: 'SE Junction', type: 'corridor', floor: 1 },
  { id: 'f1-lib-corridor', x: 850, y: 520, label: 'Corridor', type: 'corridor', floor: 1 },
  
  // CSE Department rooms
  { id: 'f1-cse-101', x: 100, y: 450, label: 'CSE-101', type: 'room', floor: 1, block: 'CSE', icon: '💻', description: 'Computer Science classroom' },
  { id: 'f1-cse-102', x: 100, y: 520, label: 'CSE-102', type: 'room', floor: 1, block: 'CSE', icon: '💻', description: 'Computer Science classroom' },
  { id: 'f1-cse-lab', x: 380, y: 570, label: 'CSE Lab', type: 'room', floor: 1, block: 'CSE', icon: '🖥️', description: 'Computer Science Laboratory' },
  
  // ECE Department rooms
  { id: 'f1-ece-101', x: 550, y: 380, label: 'ECE-101', type: 'room', floor: 1, block: 'ECE', icon: '📡', description: 'Electronics classroom' },
  { id: 'f1-ece-102', x: 650, y: 380, label: 'ECE-102', type: 'room', floor: 1, block: 'ECE', icon: '📡', description: 'Electronics classroom' },
  { id: 'f1-ece-lab', x: 550, y: 570, label: 'ECE Lab', type: 'room', floor: 1, block: 'ECE', icon: '🔌', description: 'Electronics Laboratory' },
  
  // Staff & Facilities
  { id: 'f1-staff-room-1', x: 750, y: 250, label: 'Staff Room 1', type: 'room', floor: 1, block: 'Admin', icon: '👨‍🏫', description: 'Faculty staff room' },
  { id: 'f1-staff-room-2', x: 750, y: 380, label: 'Staff Room 2', type: 'room', floor: 1, block: 'Admin', icon: '👩‍🏫', description: 'Faculty staff room' },
  { id: 'f1-girls-wc', x: 850, y: 570, label: 'Girls WC', type: 'room', floor: 1, block: 'Facilities', icon: '🚺', description: 'Girls washroom' },
  
  // ==================== SECOND FLOOR (2) ====================
  
  // Stairs & Elevator
  { id: 'f2-stairs-left', x: 100, y: 220, label: 'West Stairs', type: 'stairs', floor: 2, icon: '🚶' },
  { id: 'f2-elevator', x: 150, y: 480, label: 'Elevator', type: 'elevator', floor: 2, icon: '🛗' },
  { id: 'f2-stairs-right', x: 850, y: 450, label: 'East Stairs', type: 'stairs', floor: 2, icon: '🚶' },
  
  // Corridors
  { id: 'f2-lobby', x: 150, y: 520, label: 'Second Floor Lobby', type: 'intersection', floor: 2 },
  { id: 'f2-corridor-1', x: 380, y: 520, label: 'Central Corridor', type: 'corridor', floor: 2 },
  { id: 'f2-corridor-2', x: 550, y: 520, label: 'East Corridor', type: 'corridor', floor: 2 },
  { id: 'f2-corridor-north', x: 380, y: 380, label: 'North Corridor', type: 'corridor', floor: 2 },
  { id: 'f2-corridor-ne', x: 550, y: 380, label: 'NE Junction', type: 'corridor', floor: 2 },
  { id: 'f2-corridor-east', x: 750, y: 380, label: 'East Wing', type: 'corridor', floor: 2 },
  { id: 'f2-corridor-se', x: 750, y: 520, label: 'SE Junction', type: 'corridor', floor: 2 },
  { id: 'f2-lib-corridor', x: 850, y: 520, label: 'Corridor', type: 'corridor', floor: 2 },
  
  // Civil Department rooms
  { id: 'f2-civil-101', x: 100, y: 450, label: 'Civil-101', type: 'room', floor: 2, block: 'Civil', icon: '🏗️', description: 'Civil Engineering classroom' },
  { id: 'f2-civil-102', x: 100, y: 520, label: 'Civil-102', type: 'room', floor: 2, block: 'Civil', icon: '🏗️', description: 'Civil Engineering classroom' },
  { id: 'f2-civil-lab', x: 380, y: 570, label: 'Civil Lab', type: 'room', floor: 2, block: 'Civil', icon: '🧱', description: 'Civil Engineering Laboratory' },
  
  // EEE Department rooms
  { id: 'f2-eee-101', x: 550, y: 380, label: 'EEE-101', type: 'room', floor: 2, block: 'EEE', icon: '⚡', description: 'Electrical Engineering classroom' },
  { id: 'f2-eee-102', x: 650, y: 380, label: 'EEE-102', type: 'room', floor: 2, block: 'EEE', icon: '⚡', description: 'Electrical Engineering classroom' },
  { id: 'f2-eee-lab', x: 550, y: 570, label: 'EEE Lab', type: 'room', floor: 2, block: 'EEE', icon: '🔋', description: 'Electrical Engineering Laboratory' },
  
  // Admin & Facilities
  { id: 'f2-conference', x: 750, y: 250, label: 'Conference Room', type: 'room', floor: 2, block: 'Admin', icon: '🤝', description: 'Conference and meeting room' },
  { id: 'f2-principal', x: 750, y: 380, label: 'Principal Office', type: 'room', floor: 2, block: 'Admin', icon: '👔', description: 'Principal\'s office' },
  { id: 'f2-computer-lab', x: 850, y: 570, label: 'Computer Lab', type: 'room', floor: 2, block: 'Labs', icon: '🖥️', description: 'General computer laboratory' },
];

// Calculate distance between two nodes
const distance = (n1: Node, n2: Node): number => {
  return Math.sqrt(Math.pow(n2.x - n1.x, 2) + Math.pow(n2.y - n1.y, 2));
};

// Get node by ID helper
export const getNode = (id: string): Node | undefined => nodes.find(n => n.id === id);

// Define connections - [from, to, isStairs?, isElevator?]
const connections: [string, string, boolean?, boolean?][] = [
  // ==================== GROUND FLOOR CONNECTIONS ====================
  ['g-entrance', 'g-lobby'],
  ['g-lobby', 'g-corridor-1'],
  ['g-lobby', 'g-stairs-left'],
  ['g-stairs-left', 'g-elevator'],
  ['g-elevator', 'g-corridor-north'],
  ['g-corridor-1', 'g-corridor-2'],
  ['g-corridor-1', 'g-corridor-north'],
  ['g-corridor-1', 'g-caed-lab'],
  ['g-corridor-2', 'g-seminar-hall'],
  ['g-corridor-2', 'g-mech-dept'],
  ['g-corridor-2', 'g-corridor-se'],
  ['g-corridor-north', 'g-corridor-ne'],
  ['g-corridor-ne', 'g-mech-dept'],
  ['g-corridor-ne', 'g-corridor-east'],
  ['g-corridor-east', 'g-office'],
  ['g-corridor-east', 'g-boys-wc'],
  ['g-corridor-east', 'g-corridor-se'],
  ['g-corridor-se', 'g-lib-corridor'],
  ['g-lib-corridor', 'g-library'],
  ['g-lib-corridor', 'g-lib'],
  ['g-lib-corridor', 'g-stairs-right'],
  ['g-corridor-east', 'g-lib'],
  
  // ==================== FIRST FLOOR CONNECTIONS ====================
  ['f1-lobby', 'f1-corridor-1'],
  ['f1-lobby', 'f1-stairs-left'],
  ['f1-lobby', 'f1-cse-101'],
  ['f1-lobby', 'f1-cse-102'],
  ['f1-stairs-left', 'f1-elevator'],
  ['f1-elevator', 'f1-corridor-north'],
  ['f1-corridor-1', 'f1-corridor-2'],
  ['f1-corridor-1', 'f1-corridor-north'],
  ['f1-corridor-1', 'f1-cse-lab'],
  ['f1-corridor-2', 'f1-ece-lab'],
  ['f1-corridor-2', 'f1-ece-101'],
  ['f1-corridor-2', 'f1-corridor-se'],
  ['f1-corridor-north', 'f1-corridor-ne'],
  ['f1-corridor-ne', 'f1-ece-101'],
  ['f1-corridor-ne', 'f1-ece-102'],
  ['f1-corridor-ne', 'f1-corridor-east'],
  ['f1-corridor-east', 'f1-staff-room-1'],
  ['f1-corridor-east', 'f1-staff-room-2'],
  ['f1-corridor-east', 'f1-corridor-se'],
  ['f1-corridor-se', 'f1-lib-corridor'],
  ['f1-lib-corridor', 'f1-girls-wc'],
  ['f1-lib-corridor', 'f1-stairs-right'],
  
  // ==================== SECOND FLOOR CONNECTIONS ====================
  ['f2-lobby', 'f2-corridor-1'],
  ['f2-lobby', 'f2-stairs-left'],
  ['f2-lobby', 'f2-civil-101'],
  ['f2-lobby', 'f2-civil-102'],
  ['f2-stairs-left', 'f2-elevator'],
  ['f2-elevator', 'f2-corridor-north'],
  ['f2-corridor-1', 'f2-corridor-2'],
  ['f2-corridor-1', 'f2-corridor-north'],
  ['f2-corridor-1', 'f2-civil-lab'],
  ['f2-corridor-2', 'f2-eee-lab'],
  ['f2-corridor-2', 'f2-eee-101'],
  ['f2-corridor-2', 'f2-corridor-se'],
  ['f2-corridor-north', 'f2-corridor-ne'],
  ['f2-corridor-ne', 'f2-eee-101'],
  ['f2-corridor-ne', 'f2-eee-102'],
  ['f2-corridor-ne', 'f2-corridor-east'],
  ['f2-corridor-east', 'f2-conference'],
  ['f2-corridor-east', 'f2-principal'],
  ['f2-corridor-east', 'f2-corridor-se'],
  ['f2-corridor-se', 'f2-lib-corridor'],
  ['f2-lib-corridor', 'f2-computer-lab'],
  ['f2-lib-corridor', 'f2-stairs-right'],
  
  // ==================== FLOOR CONNECTIONS (STAIRS) ====================
  // Left stairs - Ground to First
  ['g-stairs-left', 'f1-stairs-left', true, false],
  // Left stairs - First to Second
  ['f1-stairs-left', 'f2-stairs-left', true, false],
  
  // Right stairs - Ground to First
  ['g-stairs-right', 'f1-stairs-right', true, false],
  // Right stairs - First to Second
  ['f1-stairs-right', 'f2-stairs-right', true, false],
  
  // ==================== FLOOR CONNECTIONS (ELEVATOR) ====================
  // Elevator - Ground to First
  ['g-elevator', 'f1-elevator', false, true],
  // Elevator - First to Second
  ['f1-elevator', 'f2-elevator', false, true],
  // Elevator - Ground to Second (direct)
  ['g-elevator', 'f2-elevator', false, true],
];

// Generate edges with calculated weights
export const edges: Edge[] = connections.map(([from, to, isStairs, isElevator]) => {
  const n1 = getNode(from);
  const n2 = getNode(to);
  let weight = n1 && n2 ? distance(n1, n2) : 100;
  
  // Floor transitions have fixed costs
  if (isStairs) weight = 50; // Stairs between floors
  if (isElevator) weight = 30; // Elevator is faster
  
  return { from, to, weight, isStairs: isStairs || false, isElevator: isElevator || false };
});

// Get all edges filtered by transport preference
export function getFilteredEdges(preference: TransportPreference): Edge[] {
  return edges.filter(edge => {
    if (preference === 'any') return true;
    if (preference === 'stairs') return !edge.isElevator;
    if (preference === 'elevator') return !edge.isStairs;
    return true;
  });
}

// Location categories for easy selection - organized by floor and type
export const locationCategories = [
  {
    name: '📍 Ground Floor - Main',
    locations: ['g-entrance', 'g-office', 'g-library'],
  },
  {
    name: '🔧 Ground Floor - Departments',
    locations: ['g-caed-lab', 'g-mech-dept', 'g-seminar-hall'],
  },
  {
    name: '🚻 Ground Floor - Facilities',
    locations: ['g-boys-wc'],
  },
  {
    name: '💻 First Floor - CSE',
    locations: ['f1-cse-101', 'f1-cse-102', 'f1-cse-lab'],
  },
  {
    name: '📡 First Floor - ECE',
    locations: ['f1-ece-101', 'f1-ece-102', 'f1-ece-lab'],
  },
  {
    name: '👩‍🏫 First Floor - Staff',
    locations: ['f1-staff-room-1', 'f1-staff-room-2', 'f1-girls-wc'],
  },
  {
    name: '🏗️ Second Floor - Civil',
    locations: ['f2-civil-101', 'f2-civil-102', 'f2-civil-lab'],
  },
  {
    name: '⚡ Second Floor - EEE',
    locations: ['f2-eee-101', 'f2-eee-102', 'f2-eee-lab'],
  },
  {
    name: '👔 Second Floor - Admin',
    locations: ['f2-conference', 'f2-principal', 'f2-computer-lab'],
  },
];

// Quick navigation destinations - most popular/important locations
export const quickNavDestinations = [
  { id: 'g-library', label: 'Library', icon: '📚' },
  { id: 'g-office', label: 'Office', icon: '🏢' },
  { id: 'g-boys-wc', label: 'Restroom', icon: '🚻' },
  { id: 'g-entrance', label: 'Exit', icon: '🚪' },
];

// Get all selectable locations (rooms and landmarks)
export const selectableLocations = nodes.filter(
  n => n.type === 'room' || n.type === 'landmark' || n.type === 'entrance'
);

// Get nodes for a specific floor
export function getFloorNodes(floor: number): Node[] {
  return nodes.filter(n => n.floor === floor);
}

// Search locations by label (for search feature)
export function searchLocations(query: string): Node[] {
  const lowerQuery = query.toLowerCase();
  return selectableLocations.filter(
    n => n.label.toLowerCase().includes(lowerQuery) ||
         n.block?.toLowerCase().includes(lowerQuery) ||
         n.description?.toLowerCase().includes(lowerQuery)
  );
}
