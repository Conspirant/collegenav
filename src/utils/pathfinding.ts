import { nodes, edges, Node, Edge, getFilteredEdges, TransportPreference, getNode } from '@/data/campusGraph';

interface DijkstraResult {
  path: string[];
  distance: number;
}

// Dijkstra's algorithm for shortest path with transport preference
export function findShortestPath(
  startId: string, 
  endId: string, 
  transportPreference: TransportPreference = 'any'
): DijkstraResult | null {
  const filteredEdges = getFilteredEdges(transportPreference);
  
  const distances: { [key: string]: number } = {};
  const previous: { [key: string]: string | null } = {};
  const unvisited = new Set<string>();

  // Initialize
  nodes.forEach(node => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    unvisited.add(node.id);
  });
  distances[startId] = 0;

  while (unvisited.size > 0) {
    // Find node with minimum distance
    let current: string | null = null;
    let minDist = Infinity;
    unvisited.forEach(id => {
      if (distances[id] < minDist) {
        minDist = distances[id];
        current = id;
      }
    });

    if (current === null || current === endId) break;
    unvisited.delete(current);

    // Get neighbors from filtered edges
    const neighbors = getNeighborsFromEdges(current, filteredEdges);
    for (const { neighbor, weight } of neighbors) {
      if (!unvisited.has(neighbor)) continue;
      
      const alt = distances[current] + weight;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  // Reconstruct path
  if (distances[endId] === Infinity) return null;

  const path: string[] = [];
  let current: string | null = endId;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return { path, distance: distances[endId] };
}

function getNeighborsFromEdges(nodeId: string, edgeList: Edge[]): { neighbor: string; weight: number }[] {
  const neighbors: { neighbor: string; weight: number }[] = [];
  
  edgeList.forEach(edge => {
    if (edge.from === nodeId) {
      neighbors.push({ neighbor: edge.to, weight: edge.weight });
    } else if (edge.to === nodeId) {
      neighbors.push({ neighbor: edge.from, weight: edge.weight });
    }
  });

  return neighbors;
}

// Get coordinates for a path
export function getPathCoordinates(path: string[]): { x: number; y: number; floor: number }[] {
  return path.map(id => {
    const node = nodes.find(n => n.id === id);
    return node ? { x: node.x, y: node.y, floor: node.floor } : { x: 0, y: 0, floor: 0 };
  });
}

// Calculate distance between two nodes
const nodeDistance = (n1: Node, n2: Node): number => {
  return Math.sqrt(Math.pow(n2.x - n1.x, 2) + Math.pow(n2.y - n1.y, 2));
};

// Get approximate distance in meters (assuming 1 pixel ≈ 0.1 meters)
const getDistanceText = (distance: number): string => {
  const meters = Math.round(distance * 0.1);
  if (meters < 5) return '';
  if (meters < 50) return ` in about ${meters} meters`;
  return ` in about ${Math.round(meters / 10) * 10} meters`;
};

// Generate navigation instructions with floor change announcements and enhanced details
export function generateInstructions(path: string[]): NavigationInstruction[] {
  const instructions: NavigationInstruction[] = [];
  
  if (path.length < 2) return instructions;

  for (let i = 0; i < path.length; i++) {
    const currentNode = nodes.find(n => n.id === path[i]);
    if (!currentNode) continue;

    if (i === 0) {
      const floorLabel = getFloorLabel(currentNode.floor);
      const nextNode = nodes.find(n => n.id === path[i + 1]);
      if (nextNode) {
        const dist = nodeDistance(currentNode, nextNode);
        const distText = getDistanceText(dist);
        instructions.push({
          nodeId: path[i],
          text: `Starting from ${currentNode.label} on the ${floorLabel}. Head towards ${nextNode.label}${distText}`,
          type: 'start',
          floor: currentNode.floor,
        });
      } else {
        instructions.push({
          nodeId: path[i],
          text: `Starting from ${currentNode.label} on the ${floorLabel}`,
          type: 'start',
          floor: currentNode.floor,
        });
      }
    } else if (i === path.length - 1) {
      const prevNode = nodes.find(n => n.id === path[i - 1]);
      if (prevNode) {
        const dist = nodeDistance(prevNode, currentNode);
        const distText = getDistanceText(dist);
        instructions.push({
          nodeId: path[i],
          text: `You have arrived at ${currentNode.label}${distText ? `. You're here` : ''}`,
          type: 'arrival',
          floor: currentNode.floor,
        });
      } else {
        instructions.push({
          nodeId: path[i],
          text: `You have arrived at ${currentNode.label}`,
          type: 'arrival',
          floor: currentNode.floor,
        });
      }
    } else {
      const prevNode = nodes.find(n => n.id === path[i - 1]);
      const nextNode = nodes.find(n => n.id === path[i + 1]);
      
      if (prevNode && nextNode) {
        const distToNext = nodeDistance(currentNode, nextNode);
        const distText = getDistanceText(distToNext);
        
        // Check for floor change
        if (prevNode.floor !== currentNode.floor) {
          const direction = currentNode.floor > prevNode.floor ? 'up' : 'down';
          const method = currentNode.type === 'elevator' ? 'elevator' : 'stairs';
          const floorLabel = getFloorLabel(currentNode.floor);
          
          instructions.push({
            nodeId: path[i],
            text: `Take the ${method} ${direction} to the ${floorLabel}. When you reach the ${floorLabel}, continue${distText}`,
            type: 'floor_change',
            floor: currentNode.floor,
          });
        } else if (currentNode.type === 'room' || currentNode.type === 'landmark') {
          // Approaching a landmark or room
          const direction = getDirection(prevNode, currentNode, nextNode);
          let approachText = '';
          if (direction === 'left' || direction === 'right') {
            approachText = `You'll ${direction === 'left' ? 'pass' : 'pass'} by ${currentNode.label} on your ${direction}`;
          } else {
            approachText = `You'll pass by ${currentNode.label}`;
          }
          instructions.push({
            nodeId: path[i],
            text: `${approachText}${distText}`,
            type: 'continue',
            floor: currentNode.floor,
          });
        } else {
          const direction = getDirection(prevNode, currentNode, nextNode);
          const instruction = generateTurnInstruction(direction, currentNode, nextNode, distText);
          if (instruction) {
            instructions.push({
              nodeId: path[i],
              text: instruction,
              type: direction === 'straight' ? 'continue' : 'turn',
              floor: currentNode.floor,
            });
          }
        }
      }
    }
  }

  return instructions;
}

export interface NavigationInstruction {
  nodeId: string;
  text: string;
  type: 'start' | 'turn' | 'continue' | 'arrival' | 'enter' | 'floor_change';
  floor: number;
}

function getFloorLabel(floor: number): string {
  switch (floor) {
    case 0: return 'Ground Floor';
    case 1: return 'First Floor';
    case 2: return 'Second Floor';
    default: return `Floor ${floor}`;
  }
}

function getDirection(prev: Node, current: Node, next: Node): 'left' | 'right' | 'straight' {
  // If on different floors, don't calculate turns
  if (prev.floor !== current.floor || current.floor !== next.floor) {
    return 'straight';
  }
  
  // Calculate angles
  const angle1 = Math.atan2(current.y - prev.y, current.x - prev.x);
  const angle2 = Math.atan2(next.y - current.y, next.x - current.x);
  
  let diff = angle2 - angle1;
  
  // Normalize to -PI to PI
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;

  // Threshold for turn detection
  const threshold = Math.PI / 6; // 30 degrees
  
  if (Math.abs(diff) < threshold) return 'straight';
  return diff > 0 ? 'right' : 'left';
}

function generateTurnInstruction(direction: string, node: Node, nextNode: Node, distText: string): string | null {
  if (node.type === 'room') {
    return `Enter ${node.label}`;
  }
  
  if (node.type === 'stairs') {
    return null; // Will be handled by floor change logic
  }
  
  if (node.type === 'elevator') {
    return null; // Will be handled by floor change logic
  }
  
  // Enhanced instructions with landmarks
  if (node.block && node.type === 'intersection') {
    if (direction === 'straight') {
      return `Continue straight through ${node.label}${distText}`;
    }
    // Add landmark context if next node is a room
    if (nextNode && (nextNode.type === 'room' || nextNode.type === 'landmark')) {
      return `Turn ${direction} at ${node.label} towards ${nextNode.label}${distText}`;
    }
    return `Turn ${direction} at ${node.label}${distText}`;
  }
  
  if (direction === 'straight') {
    // Only announce if there's a significant distance or approaching a landmark
    if (nextNode && (nextNode.type === 'room' || nextNode.type === 'landmark')) {
      return `Continue straight towards ${nextNode.label}${distText}`;
    }
    return null; // Don't announce "continue straight" too often
  }
  
  // Add next destination context for turns
  if (nextNode && (nextNode.type === 'room' || nextNode.type === 'landmark')) {
    return `Turn ${direction} towards ${nextNode.label}${distText}`;
  }
  
  return `Turn ${direction}${distText}`;
}

// Get estimated walking time in minutes
export function getWalkingTime(distance: number): number {
  // Assume average walking speed of 80 pixels per second in our scale
  // Add extra time for floor changes
  return Math.ceil(distance / 80 / 60 * 10) / 10;
}

// Check if path involves floor changes
export function pathHasFloorChange(path: string[]): boolean {
  if (path.length < 2) return false;
  
  const floors = path.map(id => {
    const node = getNode(id);
    return node?.floor ?? 0;
  });
  
  return floors.some((floor, i) => i > 0 && floor !== floors[i - 1]);
}

// Get floors involved in a path
export function getPathFloors(path: string[]): number[] {
  const floors = new Set<number>();
  path.forEach(id => {
    const node = getNode(id);
    if (node) floors.add(node.floor);
  });
  return Array.from(floors).sort();
}
