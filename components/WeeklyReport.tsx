import { NatureMemory, storage } from '@/utils/storage';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Card, ProgressBar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

interface WeeklyReportProps {
  visible: boolean;
  onDismiss: () => void;
}

interface WeeklyStats {
  totalMemories: number;
  uniqueDays: number;
  topMood: string;
  moodBreakdown: { mood: string; count: number; emoji: string }[];
  locationsVisited: number;
  photosTaken: number;
  streakDays: number;
  weekStart: string;
  weekEnd: string;
}

export default function WeeklyReport({ visible, onDismiss }: WeeklyReportProps) {
  const theme = useTheme();
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadWeeklyReport = useCallback(async () => {
    setLoading(true);
    try {
      const memories = await storage.getMemories();
      const stats = calculateWeeklyStats(memories);
      setWeeklyStats(stats);
    } catch (error) {
      console.error('Error loading weekly report:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      loadWeeklyReport();
    }
  }, [visible, loadWeeklyReport]);

  const calculateWeeklyStats = (memories: NatureMemory[]): WeeklyStats => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)
    weekEnd.setHours(23, 59, 59, 999);

    // Filter memories for this week
    const weekMemories = memories.filter(memory => {
      const memoryDate = new Date(memory.timestamp);
      return memoryDate >= weekStart && memoryDate <= weekEnd;
    });

    // Calculate unique days
    const uniqueDays = new Set(
      weekMemories.map(memory => new Date(memory.timestamp).toDateString())
    );

    // Calculate mood breakdown
    const moodCounts: { [key: string]: number } = {};
    weekMemories.forEach(memory => {
      memory.moods.forEach(mood => {
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      });
    });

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

    const moodBreakdown = Object.entries(moodCounts)
      .map(([mood, count]) => ({
        mood,
        count,
        emoji: moodEmojis[mood] || '🌱',
      }))
      .sort((a, b) => b.count - a.count);

    const topMood = moodBreakdown[0]?.mood || 'None';

    // Calculate streak for this week
    let streakDays = 0;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateString = checkDate.toDateString();
      if (uniqueDays.has(dateString)) {
        streakDays++;
      } else {
        break;
      }
    }

    return {
      totalMemories: weekMemories.length,
      uniqueDays: uniqueDays.size,
      topMood,
      moodBreakdown,
      locationsVisited: new Set(weekMemories.filter(m => m.location).map(m => m.location?.name || '')).size,
      photosTaken: weekMemories.filter(m => m.image).length,
      streakDays,
      weekStart: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weekEnd: weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  };

  const getMotivationalMessage = (stats: WeeklyStats) => {
    if (stats.totalMemories === 0) {
      return "This week is a fresh start! Every nature moment counts towards your journey.";
    }
    
    if (stats.streakDays >= 5) {
      return "Amazing! You&apos;re building a beautiful connection with nature. Keep up the incredible work! 🌟";
    }
    
    if (stats.totalMemories >= 3) {
      return "You&apos;re doing great! Your nature awareness is growing stronger each day.";
    }
    
    return "Every nature memory is precious. You&apos;re on the right path! 🌱";
  };

  const getWeeklyGoal = (stats: WeeklyStats) => {
    const goal = 7; // 7 memories per week
    const progress = Math.min(stats.totalMemories / goal, 1);
    return { goal, progress };
  };

  if (!visible) {
    return null;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header with back button */}
      <View style={[styles.headerContainer, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity onPress={onDismiss} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: theme.colors.primary }]}>
            ← Back
          </Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.primary }]}>
          Weekly Report
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.reportHeader}>
          <Text style={[styles.subtitle, { color: 'white' }]}>
            {weeklyStats ? `${weeklyStats.weekStart} - ${weeklyStats.weekEnd}` : 'Loading...'}
          </Text>
        </View>

        {loading ? (
          <Card style={[styles.loadingCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text style={{ color: 'white' }}>
                Generating your weekly insights...
              </Text>
            </Card.Content>
          </Card>
        ) : weeklyStats ? (
          <View key="weekly-report-content">
            {/* Weekly Goal Progress */}
            <Card style={[styles.goalCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text style={{ color: theme.colors.primary, marginBottom: 8 }}>
                  🎯 Weekly Goal
                </Text>
                <View style={styles.goalProgress}>
                  <Text style={{ color: theme.colors.primary }}>
                    {weeklyStats.totalMemories}/7
                  </Text>
                  <Text style={{ color: 'white' }}>
                    Nature Memories
                  </Text>
                </View>
                <ProgressBar
                  progress={getWeeklyGoal(weeklyStats).progress}
                  color={theme.colors.primary}
                  style={styles.progressBar}
                />
              </Card.Content>
            </Card>

            {/* Motivational Message */}
            <Card style={[styles.messageCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text style={{ color: 'white', textAlign: 'center' }}>
                  {getMotivationalMessage(weeklyStats)}
                </Text>
              </Card.Content>
            </Card>

            {/* Key Stats */}
            <View style={styles.statsGrid}>
              <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: 'white' }}>
                    {weeklyStats.totalMemories}
                  </Text>
                  <Text style={{ color: 'white' }} numberOfLines={1}>
                    Total Memories
                  </Text>
                </Card.Content>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: 'white' }}>
                    {weeklyStats.uniqueDays}
                  </Text>
                  <Text style={{ color: 'white' }} numberOfLines={1}>
                    Days
                  </Text>
                </Card.Content>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: 'white' }}>
                    {weeklyStats.streakDays}
                  </Text>
                  <Text style={{ color: 'white' }} numberOfLines={1}>
                    Day Streak 🔥
                  </Text>
                </Card.Content>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: 'white' }}>
                    {weeklyStats.locationsVisited}
                  </Text>
                  <Text style={{ color: 'white' }} numberOfLines={1}>
                    Locations
                  </Text>
                </Card.Content>
              </Card>

              <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: 'white' }}>
                    {weeklyStats.photosTaken}
                  </Text>
                  <Text style={{ color: 'white' }} numberOfLines={1}>
                    Photos
                  </Text>
                </Card.Content>
              </Card>
            </View>

            {/* Mood Breakdown */}
            {weeklyStats.moodBreakdown.length > 0 && (
              <Card style={[styles.moodCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <Text style={{ color: theme.colors.primary, marginBottom: 16 }}>
                    🌱 This Week&apos;s Moods
                  </Text>
                  {weeklyStats.moodBreakdown.map((mood, index) => (
                    <View key={mood.mood} style={styles.moodRow}>
                      <View style={styles.moodInfo}>
                        <Text style={{ color: 'white' }}>
                          {mood.emoji} {mood.mood}
                        </Text>
                        <Text style={{ color: 'white' }}>
                          {mood.count} times
                        </Text>
                      </View>
                      <View style={styles.moodBar}>
                        <ProgressBar
                          progress={mood.count / weeklyStats.totalMemories}
                          color={theme.colors.primary}
                          style={styles.moodProgressBar}
                        />
                      </View>
                    </View>
                  ))}
                </Card.Content>
              </Card>
            )}

            {/* Weekly Highlights */}
            <Card style={[styles.highlightsCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text style={{ color: theme.colors.primary, marginBottom: 12 }}>
                  ✨ Weekly Highlights
                </Text>
                <View style={styles.highlightItem}>
                  <Text style={{ color: 'white' }}>
                    🌟 Most Common Mood: {weeklyStats.topMood}
                  </Text>
                </View>
                <View style={styles.highlightItem}>
                  <Text style={{ color: 'white' }}>
                    📍 Visited {weeklyStats.locationsVisited} different nature spots
                  </Text>
                </View>
                <View style={styles.highlightItem}>
                  <Text style={{ color: 'white' }}>
                    📸 Captured {weeklyStats.photosTaken} beautiful moments
                  </Text>
                </View>
              </Card.Content>
            </Card>
          </View>
        ) : null}
      </ScrollView>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    opacity: 0.8,
    fontSize: 16,
  },
  content: {
    padding: 20,
  },
  reportHeader: {
    marginBottom: 24,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  loadingCard: {
    marginBottom: 16,
  },
  goalCard: {
    marginBottom: 16,
  },
  goalProgress: {
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  messageCard: {
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '50%',
  },
  moodCard: {
    marginBottom: 16,
  },
  moodRow: {
    marginBottom: 12,
  },
  moodInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodProgressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  highlightsCard: {
    marginBottom: 16,
  },
  highlightItem: {
    marginBottom: 8,
  },
}); 