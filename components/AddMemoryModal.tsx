import { NatureMemory } from '@/utils/storage';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, View } from 'react-native';
import {
    Button,
    Chip,
    IconButton,
    Modal,
    Portal,
    Text,
    TextInput,
    useTheme
} from 'react-native-paper';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import LocationPicker from './LocationPicker';

interface AddMemoryModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (memory: any) => void;
  editingMemory?: NatureMemory | null;
}

const moodOptions = [
  { label: 'Peaceful', emoji: '😌' },
  { label: 'Amazed', emoji: '😲' },
  { label: 'Nostalgic', emoji: '🥹' },
  { label: 'Inspired', emoji: '✨' },
  { label: 'Calm', emoji: '🧘' },
  { label: 'Excited', emoji: '🤩' },
  { label: 'Grateful', emoji: '🙏' },
  { label: 'Curious', emoji: '🤔' },
];

export default function AddMemoryModal({ visible, onDismiss, onSave, editingMemory }: AddMemoryModalProps) {
  const theme = useTheme();
  const [notes, setNotes] = useState('');
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  
  // Animation values for leaf falling effect
  const leafOpacity = useSharedValue(0);
  const leafTranslateY = useSharedValue(-100);
  const leafRotate = useSharedValue(0);
  const [showLeaf, setShowLeaf] = useState(false);

  // Load editing data when modal opens
  useEffect(() => {
    if (editingMemory) {
      setNotes(editingMemory.notes);
      setSelectedMoods(editingMemory.moods);
      setImage(editingMemory.image || null);
      setLocation(editingMemory.location || null);
      setPlaceName(editingMemory.placeName || null);
    } else {
      // Reset form for new memory
      handleReset();
    }
  }, [editingMemory, visible]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to add photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera permissions to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0].uri);
    }
  };

  const handleLocationSelect = (selectedLocation: Location.LocationObject, selectedPlaceName?: string) => {
    setLocation(selectedLocation);
    setPlaceName(selectedPlaceName || null);
  };

  const toggleMood = (mood: string) => {
    // Add haptic feedback for mood selection
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setSelectedMoods(prev => 
      prev.includes(mood) 
        ? prev.filter(m => m !== mood)
        : [...prev, mood]
    );
  };

  const triggerLeafAnimation = () => {
    setShowLeaf(true);
    leafOpacity.value = withTiming(1, { duration: 300 });
    leafTranslateY.value = withSpring(400, { damping: 15, stiffness: 100 });
    leafRotate.value = withSpring(360, { damping: 15, stiffness: 100 });
    
    // Hide leaf after animation
    setTimeout(() => {
      leafOpacity.value = withTiming(0, { duration: 300 });
      setTimeout(() => setShowLeaf(false), 300);
    }, 2000);
  };

  const leafAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: leafOpacity.value,
      transform: [
        { translateY: leafTranslateY.value },
        { rotate: `${leafRotate.value}deg` }
      ],
    };
  });

  const handleSave = async () => {
    if (!notes.trim()) {
      Alert.alert('Notes Required', 'Please add some notes about your nature memory.');
      return;
    }

    setIsLoading(true);
    
    try {
      const memory = {
        id: editingMemory?.id || Date.now().toString(),
        notes: notes.trim(),
        moods: selectedMoods,
        image: image,
        location: location,
        placeName: placeName,
        timestamp: editingMemory?.timestamp || new Date().toISOString(),
      };

      onSave(memory);
      handleReset();
      onDismiss();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      triggerLeafAnimation();
    } catch {
      Alert.alert('Error', 'Failed to save memory. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setNotes('');
    setSelectedMoods([]);
    setImage(null);
    setLocation(null);
    setPlaceName(null);
  };

  return (
    <Portal>
      {/* Animated Leaf - move here to ensure visibility */}
      {showLeaf && (
        <Animated.View style={[styles.leaf, leafAnimatedStyle]} pointerEvents="none">
          <Text style={{ fontSize: 48 }}>🍃</Text>
        </Animated.View>
      )}
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.modal,
          { backgroundColor: theme.colors.background }
        ]}
      >
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.primary }]}>
              {editingMemory ? '✏️ Edit Memory' : '🌱 Add Nature Memory'}
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={onDismiss}
              iconColor={theme.colors.onSurface}
            />
          </View>

          {/* Photo Section */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
              📸 Photo (Optional)
            </Text>
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} />
                <Button
                  mode="outlined"
                  onPress={() => setImage(null)}
                  style={styles.removeButton}
                >
                  <Text style={{ color: 'white' }}>Remove Photo</Text>
                </Button>
              </View>
            ) : (
              <View style={styles.photoButtons}>
                <Button
                  mode="outlined"
                  icon="camera"
                  onPress={takePhoto}
                  style={styles.photoButton}
                >
                  <Text style={{ color: 'white' }}>Take Photo</Text>
                </Button>
                <Button
                  mode="outlined"
                  icon="image"
                  onPress={pickImage}
                  style={styles.photoButton}
                >
                  <Text style={{ color: 'white' }}>Choose Photo</Text>
                </Button>
              </View>
            )}
          </View>

          {/* Notes Section */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
              📝 Notes
            </Text>
            <TextInput
              mode="outlined"
              placeholder="What did you experience? How did nature make you feel?"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              style={styles.textInput}
              placeholderTextColor="white"
              textColor="white"
            />
          </View>

          {/* Mood Section */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
              😌 How did you feel?
            </Text>
            <View style={styles.moodContainer}>
              {moodOptions.map((mood) => (
                <Chip
                  key={mood.label}
                  mode={selectedMoods.includes(mood.label) ? "flat" : "outlined"}
                  selected={selectedMoods.includes(mood.label)}
                  onPress={() => toggleMood(mood.label)}
                  style={styles.moodChip}
                  textStyle={{ color: 'white' }}
                >
                  {mood.emoji} {mood.label}
                </Chip>
              ))}
            </View>
          </View>

          {/* Location Section */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
              📍 Location
            </Text>
            {location ? (
              <View style={styles.locationContainer}>
                <Text variant="bodyMedium" style={{ color: 'white' }}>
                  {placeName || 'Location captured'}
                </Text>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setLocation(null);
                    setPlaceName(null);
                  }}
                  style={styles.removeButton}
                >
                  <Text style={{ color: 'white' }}>Remove Location</Text>
                </Button>
              </View>
            ) : (
              <Button
                mode="outlined"
                icon="map-marker"
                onPress={() => setLocationPickerVisible(true)}
                style={styles.locationButton}
              >
                <Text style={{ color: 'white' }}>Choose Location</Text>
              </Button>
            )}
          </View>

          {/* Save Button */}
          <View style={styles.saveSection}>
            <Button
              mode="contained"
              onPress={handleSave}
              loading={isLoading}
              disabled={!notes.trim() || isLoading}
              style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
            >
              <Text style={{ color: 'white' }}>{editingMemory ? 'Update Memory' : 'Save Memory'}</Text>
            </Button>
          </View>
        </ScrollView>
      </Modal>

      <LocationPicker
        visible={locationPickerVisible}
        onDismiss={() => setLocationPickerVisible(false)}
        onLocationSelect={handleLocationSelect}
      />
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  scrollView: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontWeight: 'bold',
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoButton: {
    flex: 1,
  },
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  removeButton: {
    marginTop: 8,
  },
  textInput: {
    minHeight: 100,
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  moodChip: {
    marginBottom: 4,
  },
  locationContainer: {
    alignItems: 'center',
  },
  locationButton: {
    width: '100%',
  },
  saveSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  saveButton: {
    paddingVertical: 8,
  },
  leaf: {
    position: 'absolute',
    left: '50%',
    marginLeft: -24,
    top: 0,
    zIndex: 1000,
  },
}); 