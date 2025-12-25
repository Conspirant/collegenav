import React, { useState, useMemo } from 'react';
import { Search, MapPin, Navigation, X } from 'lucide-react';
import { locationCategories, nodes, searchLocations } from '@/data/campusGraph';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface LocationSelectorProps {
  type: 'start' | 'destination';
  value: string;
  onChange: (value: string) => void;
  excludeValue?: string;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  type,
  value,
  onChange,
  excludeValue,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const getNodeLabel = (id: string) => {
    const node = nodes.find(n => n.id === id);
    return node?.label || 'Select location';
  };

  const getNodeIcon = (id: string) => {
    const node = nodes.find(n => n.id === id);
    return node?.icon || '📍';
  };

  const isStart = type === 'start';

  // Filter locations based on search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return locationCategories;
    }

    const searchResults = searchLocations(searchQuery);
    const resultIds = searchResults.map(r => r.id);

    return locationCategories
      .map(category => ({
        ...category,
        locations: category.locations.filter(id => resultIds.includes(id)),
      }))
      .filter(category => category.locations.length > 0);
  }, [searchQuery]);

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isStart ? 'bg-accent/20 text-accent' : 'bg-destructive/20 text-destructive'
          }`}>
          {isStart ? <MapPin className="w-4 h-4" /> : <Navigation className="w-4 h-4" />}
        </div>
        <span className="text-sm font-medium text-muted-foreground">
          {isStart ? 'Start Location' : 'Destination'}
        </span>
      </div>

      <Select value={value} onValueChange={(val) => {
        onChange(val);
        setSearchQuery('');
        setIsSearching(false);
      }}>
        <SelectTrigger className="w-full h-14 text-base font-medium bg-secondary/50 border-0 rounded-xl focus:ring-2 focus:ring-primary/20">
          <SelectValue placeholder={isStart ? "Where are you now?" : "Where do you want to go?"}>
            {value ? (
              <span className="flex items-center gap-2">
                <span>{getNodeIcon(value)}</span>
                <span>{getNodeLabel(value)}</span>
              </span>
            ) : (
              isStart ? "Where are you now?" : "Where do you want to go?"
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-80 rounded-xl">
          {/* Search Input */}
          <div className="sticky top-0 p-2 bg-background border-b z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search locations..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearching(true);
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-full pl-9 pr-8 py-2 text-sm bg-secondary/50 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery('');
                    setIsSearching(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Location Categories */}
          {filteredCategories.length > 0 ? (
            filteredCategories.map(category => (
              <SelectGroup key={category.name}>
                <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 py-2">
                  {category.name}
                </SelectLabel>
                {category.locations
                  .filter(id => id !== excludeValue)
                  .map(locationId => {
                    const node = nodes.find(n => n.id === locationId);
                    if (!node) return null;
                    return (
                      <SelectItem
                        key={locationId}
                        value={locationId}
                        className="py-3 px-4 text-base cursor-pointer rounded-lg mx-1"
                      >
                        <span className="flex items-center gap-2">
                          <span>{node.icon || '📍'}</span>
                          <span>{node.label}</span>
                          {node.block && (
                            <span className="ml-auto text-xs text-muted-foreground">
                              {node.block}
                            </span>
                          )}
                        </span>
                      </SelectItem>
                    );
                  })}
              </SelectGroup>
            ))
          ) : (
            <div className="p-4 text-center text-muted-foreground text-sm">
              No locations found for "{searchQuery}"
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};
