import AddMemoryModal from '@/components/AddMemoryModal';
import FavoritePlaceModal from '@/components/FavoritePlaceModal';
import MemoryDetailModal from '@/components/MemoryDetailModal';
import MemoryMap from '@/components/MemoryMap';
import { FavoritePlace, favoritePlacesStorage, NatureMemory, storage } from '@/utils/storage';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Card, FAB, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MapScreen() {
  const theme = useTheme();
  const [memories, setMemories] = useState<NatureMemory[]>([]);
  const [favoritePlaces, setFavoritePlaces] = useState<FavoritePlace[]>([]);
  const [selectedMemory, setSelectedMemory] = useState<NatureMemory | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editingMemory, setEditingMemory] = useState<NatureMemory | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [favoritePlaceModalVisible, setFavoritePlaceModalVisible] = useState(false);
  const [editingFavoritePlace, setEditingFavoritePlace] = useState<FavoritePlace | null>(null);
  const [isRouteTracking, setIsRouteTracking] = useState(false);
  const [routeData, setRouteData] = useState({
    startTime: null as Date | null,
    distance: 0,
    duration: 0,
    coordinates: [] as Array<{ latitude: number; longitude: number }>,
  });
  const [showRouteHistory, setShowRouteHistory] = useState(false);
  const [routeMood, setRouteMood] = useState<string>('');
  const [stats, setStats] = useState({
    totalMemories: 0,
    totalDays: 0,
    mostCommonMood: null as string | null,
    locationsCount: 0,
  });

  useEffect(() => {
    loadMemories();
    loadFavoritePlaces();
  }, []);

  const loadMemories = async () => {
    try {
      const [memoriesData, statsData] = await Promise.all([
        storage.getMemories(),
        storage.getStats(),
      ]);
      setMemories(memoriesData);
      setStats(statsData);
    } catch {
      console.error('Error loading memories');
    }
  };

  const loadFavoritePlaces = async () => {
    try {
      const places = await favoritePlacesStorage.getFavoritePlaces();
      setFavoritePlaces(places);
    } catch {
      console.error('Error loading favorite places');
    }
  };

  const handleSaveFavoritePlace = async (place: FavoritePlace) => {
    try {
      if (editingFavoritePlace) {
        await favoritePlacesStorage.updateFavoritePlace(place);
        Alert.alert('Success', 'Favorite place updated successfully! ✏️');
      } else {
        await favoritePlacesStorage.saveFavoritePlace(place);
        Alert.alert('Success', 'Favorite place added successfully! 💚');
      }
      await loadFavoritePlaces();
      setEditingFavoritePlace(null);
    } catch {
      Alert.alert('Error', 'Failed to save favorite place. Please try again.');
    }
  };

  const handleDeleteFavoritePlace = async (placeId: string) => {
    Alert.alert(
      'Delete Favorite Place',
      'Are you sure you want to delete this favorite place?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await favoritePlacesStorage.deleteFavoritePlace(placeId);
              await loadFavoritePlaces();
            } catch {
              Alert.alert('Error', 'Failed to delete favorite place.');
            }
          },
        },
      ]
    );
  };

  const handleMemoryPress = (memory: NatureMemory) => {
    setSelectedMemory(memory);
    setDetailModalVisible(true);
  };

  const handleDeleteMemory = async (memoryId: string) => {
    Alert.alert(
      'Delete Memory',
      'Are you sure you want to delete this memory?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storage.deleteMemory(memoryId);
              await loadMemories();
              setDetailModalVisible(false);
              setSelectedMemory(null);
            } catch {
              Alert.alert('Error', 'Failed to delete memory.');
            }
          },
        },
      ]
    );
  };

  const handleSaveMemory = async (memory: NatureMemory) => {
    try {
      if (editingMemory) {
        await storage.updateMemory(memory);
        Alert.alert('Success', 'Memory updated successfully! ✏️');
      } else {
        await storage.saveMemory(memory);
        Alert.alert('Success', 'Memory saved successfully! 🌱');
      }
      await loadMemories();
      setEditingMemory(null);
    } catch {
      Alert.alert('Error', 'Failed to save memory. Please try again.');
    }
  };

  const handleEditMemory = (memory: NatureMemory) => {
    setEditingMemory(memory);
    setModalVisible(true);
  };

  const handleRouteTracking = () => {
    if (isRouteTracking) {
      // Stop tracking
      const endTime = new Date();
      const duration = routeData.startTime ? (endTime.getTime() - routeData.startTime.getTime()) / 1000 : 0;
      
      // Show mood selection first
      const moods = ['Peaceful', 'Amazed', 'Nostalgic', 'Inspired', 'Calm', 'Excited', 'Grateful', 'Curious'];
      
      Alert.alert(
        'Route Complete!',
        `Distance: ${routeData.distance.toFixed(2)} km\nDuration: ${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}\nCoordinates: ${routeData.coordinates.length}`,
        [
          ...moods.map(mood => ({
            text: mood,
            onPress: () => {
              // Create a memory from the route with selected mood
              const routeMemory: NatureMemory = {
                id: Date.now().toString(),
                notes: `Route Walk: Walked ${routeData.distance.toFixed(2)} km in ${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}. Route with ${routeData.coordinates.length} waypoints.`,
                timestamp: routeData.startTime?.toISOString() || new Date().toISOString(),
                moods: [mood],
                location: routeData.coordinates.length > 0 ? {
                  latitude: routeData.coordinates[0].latitude,
                  longitude: routeData.coordinates[0].longitude,
                } : undefined,
              };
              handleSaveMemory(routeMemory);
            }
          })),
          { text: 'Discard', style: 'cancel' }
        ]
      );
      
      setIsRouteTracking(false);
      setRouteData({
        startTime: null,
        distance: 0,
        duration: 0,
        coordinates: [],
      });
    } else {
      // Start tracking
      setIsRouteTracking(true);
      setRouteData({
        startTime: new Date(),
        distance: 0,
        duration: 0,
        coordinates: [],
      });
      
      Alert.alert(
        'Route Tracking Started',
        'Your route is now being tracked. Tap the walk button again to stop and save your route.',
        [{ text: 'OK' }]
      );
    }
  };

  const routeMemories = memories.filter(memory => 
    memory.notes && memory.notes.includes('Route Walk:')
  );

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return [h, m].map(v => v.toString().padStart(2, '0')).join(':');
  };

  const parseRouteData = (notes: string) => {
    const distanceMatch = notes.match(/Walked ([\d.]+) km/);
    const durationMatch = notes.match(/in (\d+):(\d+)/);
    const waypointsMatch = notes.match(/(\d+) waypoints/);
    
    return {
      distance: distanceMatch ? parseFloat(distanceMatch[1]) : 0,
      duration: durationMatch ? (parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2])) : 0,
      waypoints: waypointsMatch ? parseInt(waypointsMatch[1]) : 0,
    };
  };

  const memoriesWithLocation = memories.filter(memory => memory.location);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          🗺️ Memory Map
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: 'white' }]}>
          See your nature moments across the world
        </Text>
      </View>

      <View style={styles.content}>
        {memoriesWithLocation.length === 0 && favoritePlaces.length === 0 ? (
          <Card style={[styles.mapCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <View style={styles.mapPlaceholder}>
                <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                  No Memories or Favorite Places
                </Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8, textAlign: 'center' }}>
                  Add memories with location or favorite places to see them on the map. Your nature journey and special places will appear here as pins.
                </Text>
              </View>
            </Card.Content>
          </Card>
        ) : (
          <View style={styles.mapContainer}>
            <MemoryMap 
              memories={memories} 
              favoritePlaces={favoritePlaces}
              onMemoryPress={handleMemoryPress}
              onFavoritePlacePress={(place: FavoritePlace) => {
                Alert.alert(
                  place.name,
                  place.notes || 'No notes added',
                  [
                    { text: 'Edit', onPress: () => {
                      setEditingFavoritePlace(place);
                      setFavoritePlaceModalVisible(true);
                    }},
                    { text: 'Delete', style: 'destructive', onPress: () => handleDeleteFavoritePlace(place.id) },
                    { text: 'OK', style: 'cancel' }
                  ]
                );
              }}
            />
          </View>
        )}

        <Card style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.statsHeader}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                Map Stats
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {isRouteTracking && (
                  <Text style={{ color: '#FF4444', fontSize: 12, fontWeight: 'bold', marginRight: 8 }}>
                    🚶 Route Tracking Active
                  </Text>
                )}
                <Text 
                  style={{ color: theme.colors.primary, fontSize: 12, textDecorationLine: 'underline' }}
                  onPress={() => setShowRouteHistory(!showRouteHistory)}
                >
                  {showRouteHistory ? 'Hide' : 'View'} Routes ({routeMemories.length})
                </Text>
              </View>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {memoriesWithLocation.length}
                </Text>
                <Text variant="bodySmall" style={{ color: 'white' }}>
                  Memories
                </Text>
              </View>
              <View style={styles.stat}>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {favoritePlaces.length}
                </Text>
                <Text variant="bodySmall" style={{ color: 'white' }}>
                  Favorite Places
                </Text>
              </View>
              <View style={styles.stat}>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {routeMemories.length}
                </Text>
                <Text variant="bodySmall" style={{ color: 'white' }}>
                  Routes
                </Text>
              </View>
            </View>

            {/* Route History Section */}
            {showRouteHistory && routeMemories.length > 0 && (
              <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#333' }}>
                <Text variant="titleSmall" style={{ color: theme.colors.primary, marginBottom: 12 }}>
                  🚶 Route History
                </Text>
                {routeMemories.slice(0, 5).map((route, index) => {
                  const routeData = parseRouteData(route.notes);
                  return (
                    <View key={route.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#333' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: 'white', fontWeight: 'bold' }}>
                          Route #{routeMemories.length - index}
                        </Text>
                        <Text style={{ color: 'white', opacity: 0.8 }}>
                          {routeData.distance.toFixed(2)} km • {formatDuration(routeData.duration)}
                        </Text>
                        <Text style={{ color: 'white', opacity: 0.6, fontSize: 12 }}>
                          {new Date(route.timestamp).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={{ marginLeft: 12 }}>
                        <Text 
                          style={{ color: theme.colors.primary, fontSize: 12 }}
                          onPress={() => handleMemoryPress(route)}
                        >
                          View
                        </Text>
                      </View>
                    </View>
                  );
                })}
                {routeMemories.length > 5 && (
                  <Text style={{ color: 'white', opacity: 0.6, fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                    +{routeMemories.length - 5} more routes
                  </Text>
                )}
              </View>
            )}

          </Card.Content>
        </Card>
      </View>

      <View style={styles.fabContainer}>
        <FAB
          icon="walk"
          style={[styles.routeFab, { backgroundColor: isRouteTracking ? '#FF4444' : theme.colors.primary }]}
          onPress={handleRouteTracking}
          color="white"
        />
        <FAB
          icon="heart"
          style={[styles.fab, { backgroundColor: '#4CAF50' }]}
          onPress={() => {
            setEditingFavoritePlace(null);
            setFavoritePlaceModalVisible(true);
          }}
          color="white"
        />
      </View>

      <MemoryDetailModal
        visible={detailModalVisible}
        memory={selectedMemory}
        onDismiss={() => {
          setDetailModalVisible(false);
          setSelectedMemory(null);
        }}
        onDelete={handleDeleteMemory}
        onEdit={handleEditMemory}
      />

      <AddMemoryModal
        visible={modalVisible}
        onDismiss={() => {
          setModalVisible(false);
          setEditingMemory(null);
        }}
        onSave={handleSaveMemory}
        editingMemory={editingMemory}
      />

      <FavoritePlaceModal
        visible={favoritePlaceModalVisible}
        onDismiss={() => {
          setFavoritePlaceModalVisible(false);
          setEditingFavoritePlace(null);
        }}
        onSave={handleSaveFavoritePlace}
        editingPlace={editingFavoritePlace}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    opacity: 0.8,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 10,
  },
  mapCard: {
    flex: 1,
    marginBottom: 20,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  mapContainer: {
    flex: 1,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statsCard: {
    marginBottom: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  routeHistorySection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  routeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  routeInfo: {
    flex: 1,
  },
  routeActions: {
    marginLeft: 12,
  },
  stat: {
    alignItems: 'center',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    gap: 12,
  },
  fab: {
    margin: 0,
  },
  routeFab: {
    margin: 0,
  },
}); 