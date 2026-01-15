import CompleteChallengeModal from '@/components/CompleteChallengeModal';
import { Challenge, challengeStorage } from '@/utils/storage';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Searchbar, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';


const defaultChallenges: Challenge[] = [
  {
    id: '1',
    title: 'Bird Watching',
    description: 'Identify 5 different bird species in your area',
    category: 'Wildlife',
    difficulty: 'easy',
    completed: false,
    emoji: '🐦',
    photo: null,
  },
  {
    id: '2',
    title: 'Tree Identification',
    description: 'Learn to identify 3 different tree species',
    category: 'Plants',
    difficulty: 'medium',
    completed: false,
    emoji: '🌳',
    photo: null,
  },
  {
    id: '3',
    title: 'Nature Photography',
    description: 'Take 10 photos of different natural elements',
    category: 'Photography',
    difficulty: 'easy',
    completed: false,
    emoji: '📸',
    photo: null,
  },
  {
    id: '4',
    title: 'Wildflower Hunt',
    description: 'Find and photograph 5 different wildflowers',
    category: 'Plants',
    difficulty: 'medium',
    completed: false,
    emoji: '🌸',
    photo: null,
  },
  {
    id: '5',
    title: 'Sunset Observation',
    description: 'Watch a complete sunset and note the colors',
    category: 'Sky',
    difficulty: 'easy',
    completed: false,
    emoji: '🌅',
    photo: null,
  },
  {
    id: '6',
    title: 'Trail Exploration',
    description: 'Walk a new trail and document your discoveries',
    category: 'Adventure',
    difficulty: 'hard',
    completed: false,
    emoji: '🥾',
    photo: null,
  },
];

export default function DiscoverScreen() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState('challenges');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  // Load challenges from storage or initialize with defaults
  useEffect(() => {
    const loadChallenges = async () => {
      setLoading(true);
      let storedChallenges = await challengeStorage.getChallenges();
      if (!storedChallenges || storedChallenges.length === 0) {
        // First time: initialize with defaults
        for (const challenge of defaultChallenges) {
          await challengeStorage.saveChallenge(challenge);
        }
        storedChallenges = await challengeStorage.getChallenges();
      }
      setChallenges(storedChallenges);
      setLoading(false);
    };
    loadChallenges();
  }, []);

  const categories = ['all', 'Wildlife', 'Plants', 'Photography', 'Sky', 'Adventure'];

  const filteredChallenges = challenges.filter(challenge => {
    const matchesSearch = challenge.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         challenge.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || challenge.category === selectedCategory;
    return matchesSearch && matchesCategory && !challenge.completed;
  });

  const completedChallenges = challenges.filter(challenge => challenge.completed);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'hard': return '#F44336';
      default: return theme.colors.primary;
    }
  };

  // Open modal to complete challenge
  const handleStartChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setModalVisible(true);
  };

  // Save completed challenge (with photo)
  const handleCompleteChallenge = async (photo: string | null) => {
    if (!selectedChallenge) return;
    const updatedChallenge = { ...selectedChallenge, completed: true, photo };
    await challengeStorage.updateChallenge(updatedChallenge);
    // Refresh challenges
    const refreshed = await challengeStorage.getChallenges();
    setChallenges(refreshed);
    setModalVisible(false);
    setSelectedChallenge(null);
  };

  // Edit or remove photo for completed challenge
  const handleEditCompleted = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          🧭 Discover
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: 'white' }]}>
          Explore challenges and search your memories
        </Text>
      </View>

      <SegmentedButtons
        value={activeTab}
        onValueChange={setActiveTab}
        buttons={[
          { value: 'challenges', label: 'Challenges' },
          { value: 'search', label: 'Search' },
        ]}
        style={styles.segmentedButtons}
      />

      {activeTab === 'challenges' ? (
        <ScrollView style={styles.content}>
          <View style={styles.categoryFilter}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map(category => (
                <Chip
                  key={category}
                  selected={selectedCategory === category}
                  onPress={() => setSelectedCategory(category)}
                  style={styles.categoryChip}
                  textStyle={{ color: selectedCategory === category ? 'white' : theme.colors.primary }}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Chip>
              ))}
            </ScrollView>
          </View>

          {filteredChallenges.map(challenge => (
            <Card key={challenge.id} style={[styles.challengeCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <View style={styles.challengeHeader}>
                  <Text variant="titleMedium" style={{ color: 'white' }}>
                    {challenge.emoji} {challenge.title}
                  </Text>
                  <Chip
                    style={[styles.difficultyChip, { backgroundColor: getDifficultyColor(challenge.difficulty) }]}
                    textStyle={{ color: 'white' }}
                  >
                    {challenge.difficulty}
                  </Chip>
                </View>
                <Text variant="bodyMedium" style={{ color: 'white', marginTop: 8 }}>
                  {challenge.description}
                </Text>
                <View style={styles.challengeFooter}>
                  <Chip style={styles.categoryChip} textStyle={{ color: theme.colors.primary }}>
                    {challenge.category}
                  </Chip>
                  <Button
                    mode={challenge.completed ? "contained" : "outlined"}
                    onPress={() => handleStartChallenge(challenge)}
                    style={styles.challengeButton}
                  >
                    {challenge.completed ? 'Completed' : 'Start Challenge'}
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))}

          {/* Completed Challenges Section */}
          {completedChallenges.length > 0 && (
            <View style={{ marginTop: 32 }}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
                ✅ Completed Challenges
              </Text>
              {completedChallenges.map(challenge => (
                <Card key={challenge.id} style={[styles.challengeCard, { backgroundColor: theme.colors.surface, opacity: 0.7 }]}>
                  <Card.Content>
                    <View style={styles.challengeHeader}>
                      <Text variant="titleMedium" style={{ color: 'white' }}>
                        {challenge.emoji} {challenge.title}
                      </Text>
                      <Chip
                        style={[styles.difficultyChip, { backgroundColor: getDifficultyColor(challenge.difficulty) }]}
                        textStyle={{ color: 'white' }}
                      >
                        {challenge.difficulty}
                      </Chip>
                    </View>
                    <Text variant="bodyMedium" style={{ color: 'white', marginTop: 8 }}>
                      {challenge.description}
                    </Text>
                    {challenge.photo && (
                      <Image source={{ uri: challenge.photo }} style={{ width: '100%', height: 120, borderRadius: 8, marginTop: 12 }} />
                    )}
                    <View style={styles.challengeFooter}>
                      <Chip style={styles.categoryChip} textStyle={{ color: theme.colors.primary }}>
                        {challenge.category}
                      </Chip>
                      <Button
                        mode="outlined"
                        onPress={() => handleEditCompleted(challenge)}
                        style={styles.challengeButton}
                      >
                        {challenge.photo ? 'Edit Photo' : 'Add Photo'}
                      </Button>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={styles.content}>
          <Searchbar
            placeholder="Search memories, locations, moods..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchBar}
          />

          {searchQuery ? (
            <Card style={[styles.searchCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                  Search Results
                </Text>
                <Text style={{ color: 'white' }}>
                  Search functionality will be implemented here. You can search through your memories, locations, and moods.
                </Text>
              </Card.Content>
            </Card>
          ) : (
            <Card style={[styles.searchCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                  🔍 Search Your Memories
                </Text>
                <Text style={{ color: 'white', marginBottom: 12 }}>
                  Find specific memories by:
                </Text>
                <View style={styles.searchTips}>
                  <Text style={{ color: 'white' }}>• Location name</Text>
                  <Text style={{ color: 'white' }}>• Mood or feeling</Text>
                  <Text style={{ color: 'white' }}>• Date or time period</Text>
                  <Text style={{ color: 'white' }}>• Description keywords</Text>
                </View>
              </Card.Content>
            </Card>
          )}
        </View>
      )}

      {/* Complete Challenge Modal */}
      <CompleteChallengeModal
        visible={modalVisible}
        onDismiss={() => { setModalVisible(false); setSelectedChallenge(null); }}
        onSave={handleCompleteChallenge}
        challenge={selectedChallenge}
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
    paddingBottom: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    opacity: 0.8,
  },
  segmentedButtons: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  categoryFilter: {
    marginBottom: 16,
  },
  categoryChip: {
    marginRight: 8,
  },
  challengeCard: {
    marginBottom: 16,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  difficultyChip: {
    marginLeft: 8,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  challengeButton: {
    marginLeft: 8,
  },
  searchBar: {
    marginBottom: 16,
  },
  searchCard: {
    marginBottom: 16,
  },
  searchTips: {
    marginLeft: 8,
  },
}); 