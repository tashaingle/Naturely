import AddMemoryModal from '@/components/AddMemoryModal';
import MemoryDetailModal from '@/components/MemoryDetailModal';
import { NatureMemory, storage } from '@/utils/storage';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Card, FAB, IconButton, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NatureLogScreen() {
  const theme = useTheme();

  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<NatureMemory | null>(null);
  const [editingMemory, setEditingMemory] = useState<NatureMemory | null>(null);
  const [memories, setMemories] = useState<NatureMemory[]>([]);
  const [stats, setStats] = useState({
    totalMemories: 0,
    totalDays: 0,
    mostCommonMood: null as string | null,
    locationsCount: 0,
    currentStreak: 0,
  });

  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    try {
      const [memoriesData, statsData, enhancedStats] = await Promise.all([
        storage.getMemories(),
        storage.getStats(),
        storage.getEnhancedStats(),
      ]);
      setMemories(memoriesData);
      setStats({
        ...statsData,
        currentStreak: enhancedStats.streakData.currentStreak,
      });
    } catch {
      console.error('Error loading memories');
    }
  };

  const handleSaveMemory = async (memory: NatureMemory) => {
    try {
      if (editingMemory) {
        await storage.updateMemory(memory);
      } else {
        await storage.saveMemory(memory);
      }
      await loadMemories(); // Reload to show updated memory
      setEditingMemory(null);
    } catch {
      Alert.alert('Error', 'Failed to save memory. Please try again.');
    }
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

  const handleMemoryPress = (memory: NatureMemory) => {
    setSelectedMemory(memory);
    setDetailModalVisible(true);
  };

  const handleEditMemory = (memory: NatureMemory) => {
    setEditingMemory(memory);
    setModalVisible(true);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
            🌱 Nature Log
          </Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: 'white' }]}>
            Capture your moments with nature
          </Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                {stats.totalMemories}
              </Text>
              <Text variant="bodyMedium" style={{ color: 'white' }}>
                Memories
              </Text>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                {stats.totalDays}
              </Text>
              <Text variant="bodyMedium" style={{ color: 'white' }}>
                Days
              </Text>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                {stats.currentStreak}
              </Text>
              <Text variant="bodyMedium" style={{ color: 'white' }}>
                Day Streak 🔥
              </Text>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.content}>
          {memories.length === 0 ? (
            <Card style={[styles.welcomeCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                  Welcome to Naturely
                </Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}>
                  Start your journey by logging your first nature memory. Take a photo, add your thoughts, and capture how nature made you feel today.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <View style={styles.memoriesList}>
              {memories.map((memory) => (
                <Card 
                  key={memory.id} 
                  style={[styles.memoryCard, { backgroundColor: theme.colors.surface }]}
                  onPress={() => handleMemoryPress(memory)}
                >
                  {memory.image && (
                    <Card.Cover source={{ uri: memory.image }} style={styles.memoryImage} />
                  )}
                  <Card.Content>
                    <View style={styles.memoryHeader}>
                      <Text variant="titleMedium" style={{ color: theme.colors.primary, flex: 1 }}>
                        {formatDate(memory.timestamp)}
                      </Text>
                      <IconButton
                        icon="delete"
                        size={20}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleDeleteMemory(memory.id);
                        }}
                        iconColor={theme.colors.error}
                      />
                    </View>
                    <Text variant="bodyMedium" style={{ color: 'white', marginTop: 8 }}>
                      {memory.notes}
                    </Text>
                    {memory.moods.length > 0 && (
                      <View style={styles.moodsContainer}>
                        {memory.moods.map((mood) => (
                          <Text key={mood} variant="bodySmall" style={{ color: theme.colors.primary, marginRight: 8 }}>
                            {mood}
                          </Text>
                        ))}
                      </View>
                    )}
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => {
          setEditingMemory(null);
          setModalVisible(true);
        }}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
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
    padding: 20,
    paddingTop: 10,
  },
  welcomeCard: {
    marginBottom: 20,
  },
  memoriesList: {
    marginBottom: 20,
  },
  memoryCard: {
    marginBottom: 16,
  },
  memoryImage: {
    height: 200,
  },
  memoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80, // Account for tab bar height
  },
});
