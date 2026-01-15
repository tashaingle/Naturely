import { FavoritePlace } from '@/utils/storage';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button, Modal, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import LocationPicker from './LocationPicker';

interface FavoritePlaceModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (place: FavoritePlace) => void;
  editingPlace?: FavoritePlace | null;
}

export default function FavoritePlaceModal({ 
  visible, 
  onDismiss, 
  onSave, 
  editingPlace 
}: FavoritePlaceModalProps) {
  const theme = useTheme();
  const [placeName, setPlaceName] = useState('');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationName, setLocationName] = useState('');
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [isGettingCurrentLocation, setIsGettingCurrentLocation] = useState(false);

  useEffect(() => {
    if (editingPlace) {
      setPlaceName(editingPlace.name);
      setNotes(editingPlace.notes || '');
      setLocation({
        coords: {
          latitude: editingPlace.latitude,
          longitude: editingPlace.longitude,
          altitude: null,
          accuracy: 100,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      });
      setLocationName(editingPlace.placeName || '');
    } else {
      setPlaceName('');
      setNotes('');
      setLocation(null);
      setLocationName('');
    }
  }, [editingPlace, visible]);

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

      setLocation(currentLocation);
      setLocationName(placeName || 'Current Location');
      setLocationPickerVisible(false);
    } catch {
      Alert.alert('Location Error', 'Could not get your current location. Please try again.');
    } finally {
      setIsGettingCurrentLocation(false);
    }
  };

  const handleLocationSelect = (selectedLocation: Location.LocationObject, selectedPlaceName?: string) => {
    setLocation(selectedLocation);
    setLocationName(selectedPlaceName || 'Selected Location');
    setLocationPickerVisible(false);
  };

  const handleSave = () => {
    if (!placeName.trim()) {
      Alert.alert('Error', 'Please enter a name for your favorite place.');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Please select a location.');
      return;
    }

    const favoritePlace: FavoritePlace = {
      id: editingPlace?.id || `place_${Date.now()}`,
      name: placeName.trim(),
      notes: notes.trim() || undefined,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      placeName: locationName || undefined,
      timestamp: editingPlace?.timestamp || new Date().toISOString(),
    };

    onSave(favoritePlace);
    onDismiss();
  };

  const handleDismiss = () => {
    setPlaceName('');
    setNotes('');
    setLocation(null);
    setLocationName('');
    onDismiss();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleDismiss}
        contentContainerStyle={[
          styles.modal,
          { backgroundColor: theme.colors.background }
        ]}
      >
        <SafeAreaView style={styles.modalContent}>
          <Text variant="headlineSmall" style={{ color: theme.colors.primary, marginBottom: 20 }}>
            {editingPlace ? '✏️ Edit Favorite Place' : '💚 Add Favorite Place'}
          </Text>

          {/* Place Name */}
          <TextInput
            mode="outlined"
            label="Place Name"
            placeholder="Enter a name for this place..."
            value={placeName}
            onChangeText={setPlaceName}
            style={styles.input}
            placeholderTextColor="white"
            textColor="white"
            outlineColor="white"
            activeOutlineColor="white"
          />

          {/* Location Selection */}
          <View style={styles.locationSection}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
              📍 Location
            </Text>
            
            {location ? (
              <View style={styles.selectedLocation}>
                <Text variant="bodyMedium" style={{ color: 'white', marginBottom: 4 }}>
                  {locationName}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
                  {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
                </Text>
                <Button
                  mode="outlined"
                  onPress={() => setLocationPickerVisible(true)}
                  style={styles.changeLocationButton}
                >
                  <Text style={{ color: 'white' }}>Change Location</Text>
                </Button>
              </View>
            ) : (
              <View style={styles.locationButtons}>
                <Button
                  mode="outlined"
                  icon="crosshairs-gps"
                  onPress={handleCurrentLocation}
                  loading={isGettingCurrentLocation}
                  style={styles.locationButton}
                >
                  <Text style={{ color: 'white' }}>Use Current Location</Text>
                </Button>
                <Button
                  mode="outlined"
                  icon="map-marker"
                  onPress={() => setLocationPickerVisible(true)}
                  style={styles.locationButton}
                >
                  <Text style={{ color: 'white' }}>Pick Location</Text>
                </Button>
              </View>
            )}
          </View>

          {/* Notes */}
          <TextInput
            mode="outlined"
            label="Notes (Optional)"
            placeholder="Add any notes about this place..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={styles.input}
            placeholderTextColor="white"
            textColor="white"
            outlineColor="white"
            activeOutlineColor="white"
          />

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={handleDismiss}
              style={styles.button}
            >
              <Text style={{ color: 'white' }}>Cancel</Text>
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              disabled={!placeName.trim() || !location}
              style={[styles.button, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={{ color: 'white' }}>
                {editingPlace ? 'Update Place' : 'Add Place'}
              </Text>
            </Button>
          </View>
        </SafeAreaView>

        {/* Location Picker Modal */}
        <LocationPicker
          visible={locationPickerVisible}
          onDismiss={() => setLocationPickerVisible(false)}
          onLocationSelect={handleLocationSelect}
        />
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
  modalContent: {
    padding: 20,
  },
  input: {
    marginBottom: 16,
  },
  locationSection: {
    marginBottom: 16,
  },
  locationButtons: {
    gap: 12,
  },
  locationButton: {
    marginBottom: 8,
  },
  selectedLocation: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  changeLocationButton: {
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
  },
}); 