import { NatureMemory } from '@/utils/storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Button, IconButton, Modal, Portal, Text, useTheme } from 'react-native-paper';

interface MemoryDetailModalProps {
  visible: boolean;
  memory: NatureMemory | null;
  onDismiss: () => void;
  onDelete?: (memoryId: string) => void;
  onEdit?: (memory: NatureMemory) => void;
}



export default function MemoryDetailModal({ 
  visible, 
  memory, 
  onDismiss, 
  onDelete,
  onEdit
}: MemoryDetailModalProps) {
  const theme = useTheme();

  if (!memory) return null;

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getMoodEmoji = (mood: string) => {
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
    
    return moodEmojis[mood] || '🌱';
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
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.primary }]}>
              🌱 Memory Details
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={onDismiss}
              iconColor={theme.colors.onSurface}
            />
          </View>

          {/* Date and Time */}
          <View style={styles.dateSection}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
              {formatDate(memory.timestamp)}
            </Text>
            <Text variant="bodyMedium" style={{ color: 'white' }}>
              {formatTime(memory.timestamp)}
            </Text>
          </View>

          {/* Image */}
          {memory.image && (
            <View style={styles.imageSection}>
              <Image source={{ uri: memory.image }} style={styles.image} />
            </View>
          )}

          {/* Notes */}
          <View style={styles.notesSection}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 8 }}>
              📝 Your Experience
            </Text>
            <Text variant="bodyLarge" style={{ color: 'white', lineHeight: 24 }}>
              {memory.notes}
            </Text>
          </View>

          {/* Moods */}
          {memory.moods.length > 0 && (
            <View style={styles.moodsSection}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 8 }}>
                😌 How You Felt
              </Text>
              <View style={styles.moodsContainer}>
                {memory.moods.map((mood) => (
                  <View key={mood} style={[styles.moodChip, { backgroundColor: theme.colors.surface }]}>
                    <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
                    <Text variant="bodyMedium" style={{ color: 'white', marginLeft: 8 }}>
                      {mood}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Location */}
          {memory.location && (
            <View style={styles.locationSection}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 8 }}>
                📍 Location
              </Text>
              <View style={[styles.locationCard, { backgroundColor: theme.colors.surface }]}>
                <MaterialCommunityIcons 
                  name="map-marker" 
                  size={20} 
                  color={theme.colors.primary} 
                />
                <Text variant="bodyMedium" style={{ color: 'white', marginLeft: 8 }}>
                  {memory.placeName || `${memory.location.coords.latitude.toFixed(6)}, ${memory.location.coords.longitude.toFixed(6)}`}
                </Text>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            {onEdit && (
              <Button
                mode="contained"
                icon="pencil"
                onPress={() => {
                  onEdit(memory);
                  onDismiss();
                }}
                style={[styles.editButton, { backgroundColor: theme.colors.primary }]}
              >
                Edit Memory
              </Button>
            )}
            {onDelete && (
              <Button
                mode="outlined"
                icon="delete"
                onPress={() => {
                  onDelete(memory.id);
                  onDismiss();
                }}
                style={[styles.deleteButton, { borderColor: theme.colors.error }]}
                textColor={theme.colors.error}
              >
                Delete Memory
              </Button>
            )}
          </View>
        </ScrollView>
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
  dateSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  imageSection: {
    marginBottom: 20,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 12,
  },
  notesSection: {
    marginBottom: 20,
  },
  moodsSection: {
    marginBottom: 20,
  },
  moodsContainer: {
    gap: 8,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  moodEmoji: {
    fontSize: 20,
  },
  locationSection: {
    marginBottom: 20,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  actionButtons: {
    marginTop: 20,
    marginBottom: 20,
    gap: 12,
  },
  editButton: {
    marginBottom: 8,
  },
  deleteButton: {
    borderWidth: 2,
  },
}); 