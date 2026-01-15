import * as Location from 'expo-location';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
    ActivityIndicator,
    Button,
    IconButton,
    List,
    Modal,
    Portal,
    Searchbar,
    Text,
    useTheme
} from 'react-native-paper';

interface LocationPickerProps {
  visible: boolean;
  onDismiss: () => void;
  onLocationSelect: (location: Location.LocationObject, placeName?: string) => void;
}

interface PlaceResult {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export default function LocationPicker({ visible, onDismiss, onLocationSelect }: LocationPickerProps) {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isGettingCurrentLocation, setIsGettingCurrentLocation] = useState(false);

  const searchPlaces = useCallback(async (query: string): Promise<PlaceResult[]> => {
    if (!query.trim()) return [];

    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodedQuery}&limit=10&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      
      return data.map((item: any, index: number) => ({
        id: `${item.place_id || index}`,
        name: item.display_name.split(',')[0] || item.name || 'Unknown Place',
        address: item.display_name || 'Unknown Address',
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
      }));
    } catch {
      // Fallback to mock data if API fails
      return getMockPlaces(query);
    }
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchPlaces(searchQuery);
      setSearchResults(results);
    } catch {
      Alert.alert('Search Error', 'Failed to search for places. Please try again.');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, searchPlaces]);

  // Fallback mock data for when API is unavailable
  const getMockPlaces = (query: string): PlaceResult[] => {
    const mockPlaces: PlaceResult[] = [
      {
        id: '1',
        name: 'Central Park',
        address: 'New York, NY, USA',
        latitude: 40.7829,
        longitude: -73.9654,
      },
      {
        id: '2',
        name: 'Golden Gate Park',
        address: 'San Francisco, CA, USA',
        latitude: 37.7694,
        longitude: -122.4862,
      },
      {
        id: '3',
        name: 'Hyde Park',
        address: 'London, UK',
        latitude: 51.5074,
        longitude: -0.1657,
      },
      {
        id: '4',
        name: 'Jardin du Luxembourg',
        address: 'Paris, France',
        latitude: 48.8462,
        longitude: 2.3376,
      },
      {
        id: '5',
        name: 'Ueno Park',
        address: 'Tokyo, Japan',
        latitude: 35.7148,
        longitude: 139.7717,
      },
    ];

    return mockPlaces.filter(place => 
      place.name.toLowerCase().includes(query.toLowerCase()) ||
      place.address.toLowerCase().includes(query.toLowerCase())
    );
  };

  const handleCurrentLocation = async () => {
    setIsGettingCurrentLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant location permissions to use your current location.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Try to get place name for current location
      let placeName = null;
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });
        if (reverseGeocode.length > 0) {
          const place = reverseGeocode[0];
          placeName = [place.city, place.region, place.country].filter(Boolean).join(', ');
        }
      } catch {
        // If reverse geocoding fails, continue without place name
      }

      onLocationSelect(currentLocation, placeName || undefined);
      onDismiss();
    } catch {
      Alert.alert('Location Error', 'Could not get your current location. Please try again.');
    } finally {
      setIsGettingCurrentLocation(false);
    }
  };

  const handlePlaceSelect = (place: PlaceResult) => {
    const mockLocation: Location.LocationObject = {
      coords: {
        latitude: place.latitude,
        longitude: place.longitude,
        altitude: null,
        accuracy: 100,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    };

    onLocationSelect(mockLocation, place.name);
    onDismiss();
  };

  useEffect(() => {
    if (searchQuery.trim()) {
      const timeoutId = setTimeout(handleSearch, 500);
      return () => clearTimeout(timeoutId);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, handleSearch]);

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.modal,
          { backgroundColor: theme.colors.background }
        ]}
      >
        <View style={styles.header}>
          <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.primary }]}>
            📍 Choose Location
          </Text>
          <IconButton
            icon="close"
            size={24}
            onPress={onDismiss}
            iconColor={theme.colors.onSurface}
          />
        </View>

        <View style={styles.content}>
          {/* Current Location Button */}
          <Button
            mode="contained"
            icon="crosshairs-gps"
            onPress={handleCurrentLocation}
            loading={isGettingCurrentLocation}
            disabled={isGettingCurrentLocation}
            style={[styles.currentLocationButton, { backgroundColor: theme.colors.primary }]}
          >
            Use Current Location
          </Button>

          <View style={styles.divider}>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Or search for a place worldwide
            </Text>
          </View>

          {/* Search Bar */}
          <Searchbar
            placeholder="Search for any place in the world..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={[styles.searchbar, { backgroundColor: theme.colors.surface }]}
            loading={isSearching}
            inputStyle={{ color: 'white' }}
            placeholderTextColor="white"
          />

          {/* Search Results */}
          <ScrollView style={styles.resultsContainer}>
            {isSearching ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}>
                  Searching for places...
                </Text>
              </View>
            ) : searchResults.length > 0 ? (
              searchResults.map((place) => (
                <List.Item
                  key={place.id}
                  title={place.name}
                  description={place.address}
                  left={(props) => <List.Icon {...props} icon="map-marker" />}
                  onPress={() => handlePlaceSelect(place)}
                  style={[styles.resultItem, { backgroundColor: theme.colors.surface }]}
                  titleStyle={{ color: theme.colors.onSurface }}
                  descriptionStyle={{ color: theme.colors.onSurfaceVariant }}
                />
              ))
            ) : searchQuery.trim() ? (
              <View style={styles.noResultsContainer}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                  No places found for &ldquo;{searchQuery}&rdquo;
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 8 }}>
                  Try searching for a city, park, landmark, or address
                </Text>
              </View>
            ) : (
              <View style={styles.helpContainer}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                  Search for any place in the world
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 8 }}>
                  Examples: &ldquo;Hyde Park London&rdquo;, &ldquo;Eiffel Tower&rdquo;, &ldquo;Tokyo&rdquo;, &ldquo;Central Park&rdquo;
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontWeight: 'bold',
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 10,
  },
  currentLocationButton: {
    marginBottom: 20,
  },
  divider: {
    alignItems: 'center',
    marginBottom: 20,
  },
  searchbar: {
    marginBottom: 20,
  },
  resultsContainer: {
    maxHeight: 300,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  noResultsContainer: {
    alignItems: 'center',
    padding: 20,
  },
  helpContainer: {
    alignItems: 'center',
    padding: 20,
  },
  resultItem: {
    marginBottom: 8,
    borderRadius: 8,
  },
}); 