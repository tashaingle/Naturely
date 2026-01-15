import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Chip, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Badge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  category: string;
}

const badges: Badge[] = [
  {
    id: '1',
    name: 'First Steps',
    description: 'Log your first nature memory',
    emoji: '🌱',
    unlocked: true,
    progress: 1,
    maxProgress: 1,
    category: 'Getting Started',
  },
  {
    id: '2',
    name: 'Bird Watcher',
    description: 'Log 5 memories about birds',
    emoji: '🐦',
    unlocked: false,
    progress: 2,
    maxProgress: 5,
    category: 'Wildlife',
  },
  {
    id: '3',
    name: 'Tree Hugger',
    description: 'Visit 10 different locations',
    emoji: '🌳',
    unlocked: false,
    progress: 3,
    maxProgress: 10,
    category: 'Exploration',
  },
  {
    id: '4',
    name: 'Sunset Chaser',
    description: 'Log 3 sunset memories',
    emoji: '🌅',
    unlocked: false,
    progress: 1,
    maxProgress: 3,
    category: 'Sky',
  },
  {
    id: '5',
    name: 'Nature Photographer',
    description: 'Take 20 photos',
    emoji: '📸',
    unlocked: false,
    progress: 8,
    maxProgress: 20,
    category: 'Photography',
  },
  {
    id: '6',
    name: 'Seasonal Explorer',
    description: 'Log memories in all 4 seasons',
    emoji: '🍂',
    unlocked: false,
    progress: 2,
    maxProgress: 4,
    category: 'Seasons',
  },
];

const mockStats = {
  totalMemories: 24,
  totalDays: 18,
  currentStreak: 5,
  longestStreak: 12,
  totalLocations: 8,
  totalPhotos: 15,
  averageMood: 'Peaceful',
  topLocation: 'Central Park',
  monthlyProgress: [12, 8, 15, 24], // Last 4 months
};

export default function ProgressScreen() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState('stats');

  const unlockedBadges = badges.filter(badge => badge.unlocked);
  const lockedBadges = badges.filter(badge => !badge.unlocked);

  const getProgressPercentage = (badge: Badge) => {
    return Math.min((badge.progress / badge.maxProgress) * 100, 100);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          📊 Progress
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: 'white' }]}>
          Track your stats and achievements
        </Text>
      </View>

      <SegmentedButtons
        value={activeTab}
        onValueChange={setActiveTab}
        buttons={[
          { value: 'stats', label: 'Statistics' },
          { value: 'badges', label: 'Badges' },
        ]}
        style={styles.segmentedButtons}
      />

      {activeTab === 'stats' ? (
        <ScrollView style={styles.content}>
          {/* Key Stats Grid */}
          <View style={styles.statsGrid}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {mockStats.totalMemories}
                </Text>
                <Text style={{ color: 'white' }}>Total Memories</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {mockStats.currentStreak}
                </Text>
                <Text style={{ color: 'white' }}>Day Streak 🔥</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {mockStats.totalLocations}
                </Text>
                <Text style={{ color: 'white' }}>Locations</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {mockStats.totalPhotos}
                </Text>
                <Text style={{ color: 'white' }}>Photos</Text>
              </Card.Content>
            </Card>
          </View>

          {/* Detailed Stats */}
          <Card style={[styles.detailCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                📈 Your Journey
              </Text>
              
              <View style={styles.statRow}>
                <Text style={{ color: 'white' }}>Longest Streak:</Text>
                <Text style={{ color: theme.colors.primary }}>{mockStats.longestStreak} days</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={{ color: 'white' }}>Average Mood:</Text>
                <Text style={{ color: theme.colors.primary }}>{mockStats.averageMood}</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={{ color: 'white' }}>Favorite Location:</Text>
                <Text style={{ color: theme.colors.primary }}>{mockStats.topLocation}</Text>
              </View>
              
              <View style={styles.statRow}>
                <Text style={{ color: 'white' }}>Active Days:</Text>
                <Text style={{ color: theme.colors.primary }}>{mockStats.totalDays} days</Text>
              </View>
            </Card.Content>
          </Card>

          {/* Monthly Progress */}
          <Card style={[styles.detailCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                📅 Monthly Activity
              </Text>
              <View style={styles.monthlyProgress}>
                {mockStats.monthlyProgress.map((count, index) => (
                  <View key={index} style={styles.monthBar}>
                    <View 
                      style={[
                        styles.monthBarFill, 
                        { 
                          backgroundColor: theme.colors.primary,
                          height: `${(count / Math.max(...mockStats.monthlyProgress)) * 60}%`
                        }
                      ]} 
                    />
                    <Text style={{ color: 'white', fontSize: 12, marginTop: 4 }}>
                      {count}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.monthLabels}>
                <Text style={{ color: 'white', fontSize: 12 }}>Jan</Text>
                <Text style={{ color: 'white', fontSize: 12 }}>Feb</Text>
                <Text style={{ color: 'white', fontSize: 12 }}>Mar</Text>
                <Text style={{ color: 'white', fontSize: 12 }}>Apr</Text>
              </View>
            </Card.Content>
          </Card>
        </ScrollView>
      ) : (
        <ScrollView style={styles.content}>
          {/* Unlocked Badges */}
          {unlockedBadges.length > 0 && (
            <View style={styles.badgeSection}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                🏆 Unlocked Badges ({unlockedBadges.length})
              </Text>
              {unlockedBadges.map(badge => (
                <Card key={badge.id} style={[styles.badgeCard, { backgroundColor: theme.colors.surface }]}>
                  <Card.Content>
                    <View style={styles.badgeHeader}>
                      <Text variant="titleLarge" style={{ color: theme.colors.primary }}>
                        {badge.emoji}
                      </Text>
                      <View style={styles.badgeInfo}>
                        <Text variant="titleMedium" style={{ color: 'white' }}>
                          {badge.name}
                        </Text>
                        <Text style={{ color: 'white', opacity: 0.8 }}>
                          {badge.description}
                        </Text>
                      </View>
                      <Chip style={styles.unlockedChip} textStyle={{ color: 'white' }}>
                        ✓ Unlocked
                      </Chip>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}

          {/* Locked Badges */}
          <View style={styles.badgeSection}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
              🔒 Locked Badges ({lockedBadges.length})
            </Text>
            {lockedBadges.map(badge => (
              <Card key={badge.id} style={[styles.badgeCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <View style={styles.badgeHeader}>
                    <Text variant="titleLarge" style={{ color: 'white', opacity: 0.5 }}>
                      {badge.emoji}
                    </Text>
                    <View style={styles.badgeInfo}>
                      <Text variant="titleMedium" style={{ color: 'white', opacity: 0.7 }}>
                        {badge.name}
                      </Text>
                      <Text style={{ color: 'white', opacity: 0.6 }}>
                        {badge.description}
                      </Text>
                      <Text style={{ color: theme.colors.primary, fontSize: 12, marginTop: 4 }}>
                        Progress: {badge.progress}/{badge.maxProgress}
                      </Text>
                    </View>
                    <Chip style={styles.lockedChip} textStyle={{ color: 'white' }}>
                      🔒 Locked
                    </Chip>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        </ScrollView>
      )}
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
  },
  detailCard: {
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthlyProgress: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 80,
    marginBottom: 8,
  },
  monthBar: {
    alignItems: 'center',
    flex: 1,
  },
  monthBarFill: {
    width: 20,
    borderRadius: 10,
    minHeight: 4,
  },
  monthLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  badgeSection: {
    marginBottom: 24,
  },
  badgeCard: {
    marginBottom: 12,
  },
  badgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  unlockedChip: {
    backgroundColor: '#4CAF50',
  },
  lockedChip: {
    backgroundColor: '#666',
  },
}); 