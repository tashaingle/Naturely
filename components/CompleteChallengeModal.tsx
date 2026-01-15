import { Challenge } from '@/utils/storage';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { Button, IconButton, Modal, Portal, Text, useTheme } from 'react-native-paper';

interface CompleteChallengeModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (photo: string | null) => void;
  challenge: Challenge | null;
}

export default function CompleteChallengeModal({ visible, onDismiss, onSave, challenge }: CompleteChallengeModalProps) {
  const theme = useTheme();
  const [image, setImage] = useState<string | null>(challenge?.photo || null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setImage(challenge?.photo || null);
  }, [challenge, visible]);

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

  const handleSave = () => {
    setIsLoading(true);
    onSave(image);
    setIsLoading(false);
    onDismiss();
  };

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
            {challenge ? `${challenge.emoji} Complete Challenge` : 'Complete Challenge'}
          </Text>
          <IconButton
            icon="close"
            size={24}
            onPress={onDismiss}
            iconColor={theme.colors.onSurface}
          />
        </View>
        <Text style={{ color: 'white', marginBottom: 12, textAlign: 'center' }}>
          {challenge?.title}
        </Text>
        {/* Photo Section */}
        <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
          📸 Add a photo (optional)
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
        <View style={styles.saveSection}>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={isLoading}
            style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={{ color: 'white' }}>Mark as Complete</Text>
          </Button>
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
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontWeight: 'bold',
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
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoButton: {
    flex: 1,
  },
  saveSection: {
    marginTop: 20,
    marginBottom: 10,
  },
  saveButton: {
    paddingVertical: 8,
  },
}); 