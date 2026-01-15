import { FavoritePlace, NatureMemory } from '@/utils/storage';
import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Callout, Marker, Region } from 'react-native-maps';
import { Card, Text, useTheme } from 'react-native-paper';

interface MemoryMapProps {
  memories: NatureMemory[];
  favoritePlaces?: FavoritePlace[];
  onMemoryPress?: (memory: NatureMemory) => void;
  onFavoritePlacePress?: (place: FavoritePlace) => void;
}



export default function MemoryMap({ memories, favoritePlaces = [], onMemoryPress, onFavoritePlacePress }: MemoryMapProps) {
  const theme = useTheme();
  const mapRef = useRef<MapView>(null);
  const [selectedMemory, setSelectedMemory] = useState<NatureMemory | null>(null);
  const [selectedFavoritePlace, setSelectedFavoritePlace] = useState<FavoritePlace | null>(null);

  // Filter memories that have location data
  const memoriesWithLocation = memories.filter(memory => memory.location);

  // Calculate initial region based on memories and favorite places
  const getInitialRegion = (): Region => {
    const allLocations = [
      ...memoriesWithLocation.map(m => ({ lat: m.location.coords.latitude, lng: m.location.coords.longitude })),
      ...favoritePlaces.map(p => ({ lat: p.latitude, lng: p.longitude }))
    ];

    if (allLocations.length === 0) {
      // Default to a central location if no memories
      return {
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };
    }

    const latitudes = allLocations.map(loc => loc.lat);
    const longitudes = allLocations.map(loc => loc.lng);

    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const deltaLat = (maxLat - minLat) * 1.5; // Add some padding
    const deltaLng = (maxLng - minLng) * 1.5;

    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(deltaLat, 0.01), // Minimum zoom level
      longitudeDelta: Math.max(deltaLng, 0.01),
    };
  };

  const getMoodEmoji = (moods: string[]) => {
    const moodEmojis: { [key: string]: string } = {
      'Peaceful': '😌',
      'Amazed': '😲',
      'Nostalgic': '🥹',
      'Inspired': '✨',
      'Calm': '🧘',
      'Excited': '🤩',
      'Grateful': '🙏',
      'Curious': '🤔',
    };
    
    return moods.length > 0 ? moodEmojis[moods[0]] || '🌱' : '🌱';
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const handleMarkerPress = (memory: NatureMemory) => {
    setSelectedMemory(memory);
    if (onMemoryPress) {
      onMemoryPress(memory);
    }
  };

  const handleCalloutPress = () => {
    if (selectedMemory && onMemoryPress) {
      onMemoryPress(selectedMemory);
    }
  };

  const handleFavoritePlacePress = (place: FavoritePlace) => {
    setSelectedFavoritePlace(place);
    if (onFavoritePlacePress) {
      onFavoritePlacePress(place);
    }
  };

  const handleFavoritePlaceCalloutPress = () => {
    if (selectedFavoritePlace && onFavoritePlacePress) {
      onFavoritePlacePress(selectedFavoritePlace);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={getInitialRegion()}
        showsUserLocation={true}
        showsMyLocationButton={true}
        mapType="standard"
      >
        {/* Memory Markers */}
        {memoriesWithLocation.map((memory) => (
          <Marker
            key={`memory_${memory.id}`}
            coordinate={{
              latitude: memory.location.coords.latitude,
              longitude: memory.location.coords.longitude,
            }}
            onPress={() => handleMarkerPress(memory)}
          >
            <View style={[styles.markerContainer, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.markerEmoji}>
                {getMoodEmoji(memory.moods)}
              </Text>
            </View>
            
            <Callout onPress={handleCalloutPress}>
              <View style={styles.calloutContainer}>
                <Text style={[styles.calloutTitle, { color: theme.colors.primary }]}>
                  {formatDate(memory.timestamp)}
                </Text>
                <Text style={[styles.calloutText, { color: theme.colors.onSurface }]} numberOfLines={2}>
                  {memory.notes}
                </Text>
                {memory.moods.length > 0 && (
                  <Text style={[styles.calloutMoods, { color: theme.colors.primary }]}>
                    {memory.moods.join(', ')}
                  </Text>
                )}
                <Text style={[styles.calloutTap, { color: theme.colors.onSurfaceVariant }]}>
                  Tap to view details
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}

        {/* Favorite Place Markers */}
        {favoritePlaces.map((place) => (
          <Marker
            key={`favorite_${place.id}`}
            coordinate={{
              latitude: place.latitude,
              longitude: place.longitude,
            }}
            onPress={() => handleFavoritePlacePress(place)}
          >
            <View style={[styles.markerContainer, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.markerEmoji}>
                💚
              </Text>
            </View>
            
            <Callout onPress={handleFavoritePlaceCalloutPress}>
              <View style={styles.calloutContainer}>
                <Text style={[styles.calloutTitle, { color: '#4CAF50' }]}>
                  {place.name}
                </Text>
                {place.notes && (
                  <Text style={[styles.calloutText, { color: theme.colors.onSurface }]} numberOfLines={2}>
                    {place.notes}
                  </Text>
                )}
                <Text style={[styles.calloutTap, { color: theme.colors.onSurfaceVariant }]}>
                  Tap to manage
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Map Legend */}
      <Card style={[styles.legendCard, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <Text variant="titleSmall" style={{ color: theme.colors.primary, marginBottom: 12 }}>
            Map Legend
          </Text>
          <View style={styles.legendItems}>
            <Text variant="bodySmall" style={{ color: 'white', marginBottom: 8, fontWeight: 'bold' }}>
              Memories:
            </Text>
            <View style={styles.legendItem}>
              <View style={[styles.legendMarker, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.legendEmoji}>😌</Text>
              </View>
              <Text variant="bodySmall" style={{ color: 'white' }}>
                Peaceful
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendMarker, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.legendEmoji}>✨</Text>
              </View>
              <Text variant="bodySmall" style={{ color: 'white' }}>
                Inspired
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendMarker, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.legendEmoji}>🌱</Text>
              </View>
              <Text variant="bodySmall" style={{ color: 'white' }}>
                Other
              </Text>
            </View>
            <Text variant="bodySmall" style={{ color: 'white', marginTop: 12, marginBottom: 8, fontWeight: 'bold' }}>
              Favorite Places:
            </Text>
            <View style={styles.legendItem}>
              <View style={[styles.legendMarker, { backgroundColor: '#4CAF50' }]}>
                <Text style={styles.legendEmoji}>💚</Text>
              </View>
              <Text variant="bodySmall" style={{ color: 'white' }}>
                Favorite Place
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  markerEmoji: {
    fontSize: 20,
  },
  calloutContainer: {
    width: 200,
    padding: 8,
  },
  calloutTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  calloutText: {
    fontSize: 12,
    marginBottom: 4,
  },
  calloutMoods: {
    fontSize: 11,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  calloutTap: {
    fontSize: 10,
    fontStyle: 'italic',
  },
  legendCard: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 150,
  },
  legendItems: {
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legendEmoji: {
    fontSize: 12,
  },
}); 