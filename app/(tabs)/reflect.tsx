import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, SegmentedButtons, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Reflection {
  id: string;
  type: 'daily' | 'weekly';
  question: string;
  response: string;
  timestamp: string;
  mood: string;
}

interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  emoji: string;
  type: 'memory' | 'reflection' | 'walk';
}

const reflectionPrompts = [
  "What was the most beautiful thing you noticed in nature today?",
  "How did being outside make you feel today?",
  "What surprised you about the natural world today?",
  "What would you like to explore more in nature?",
  "How has your relationship with nature changed this week?",
];

const mockReflections: Reflection[] = [
  {
    id: '1',
    type: 'daily',
    question: "What was the most beautiful thing you noticed in nature today?",
    response: "I saw a beautiful sunset over the lake. The colors were incredible - deep oranges and purples reflecting on the water.",
    timestamp: '2024-01-15T18:30:00Z',
    mood: 'Peaceful',
  },
  {
    id: '2',
    type: 'weekly',
    question: "How has your relationship with nature changed this week?",
    response: "I've been more mindful of the small details - like the way leaves rustle in the wind and the patterns in tree bark.",
    timestamp: '2024-01-14T20:00:00Z',
    mood: 'Inspired',
  },
];

const mockTimeline: TimelineEntry[] = [
  {
    id: '1',
    date: '2024-01-15',
    title: 'Sunset Walk',
    description: 'Evening walk by the lake, captured beautiful sunset photos',
    emoji: '🌅',
    type: 'memory',
  },
  {
    id: '2',
    date: '2024-01-15',
    title: 'Daily Reflection',
    description: 'Reflected on the beauty of natural light and colors',
    emoji: '💭',
    type: 'reflection',
  },
  {
    id: '3',
    date: '2024-01-14',
    title: 'Forest Trail',
    description: 'Explored a new hiking trail, found interesting mushrooms',
    emoji: '🍄',
    type: 'memory',
  },
  {
    id: '4',
    date: '2024-01-13',
    title: 'Weekly Reflection',
    description: 'Thought about how nature observation has improved my mindfulness',
    emoji: '🧘',
    type: 'reflection',
  },
];

export default function ReflectScreen() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState('reflections');
  const [selectedPrompt, setSelectedPrompt] = useState(reflectionPrompts[0]);
  const [reflectionText, setReflectionText] = useState('');
  const [selectedMood, setSelectedMood] = useState('');

  const moods = ['Peaceful', 'Amazed', 'Nostalgic', 'Inspired', 'Calm', 'Excited', 'Grateful', 'Curious'];

  const groupedTimeline = mockTimeline.reduce((groups, entry) => {
    const date = entry.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(entry);
    return groups;
  }, {} as Record<string, TimelineEntry[]>);

  const handleSaveReflection = () => {
    if (reflectionText.trim() && selectedMood) {
      // Save reflection logic here
      console.log('Saving reflection:', { selectedPrompt, reflectionText, selectedMood });
      setReflectionText('');
      setSelectedMood('');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          💭 Reflect
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: 'white' }]}>
          Journal your thoughts and review your journey
        </Text>
      </View>

      <SegmentedButtons
        value={activeTab}
        onValueChange={setActiveTab}
        buttons={[
          { value: 'reflections', label: 'Journal' },
          { value: 'timeline', label: 'Timeline' },
        ]}
        style={styles.segmentedButtons}
      />

      {activeTab === 'reflections' ? (
        <ScrollView style={styles.content}>
          {/* New Reflection */}
          <Card style={[styles.reflectionCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
                ✍️ New Reflection
              </Text>
              
              <Text style={{ color: 'white', marginBottom: 12 }}>
                {selectedPrompt}
              </Text>
              
              <TextInput
                mode="outlined"
                placeholder="Write your reflection..."
                value={reflectionText}
                onChangeText={setReflectionText}
                multiline
                numberOfLines={4}
                style={styles.textInput}
                theme={{ colors: { primary: theme.colors.primary } }}
              />
              
              <Text style={{ color: 'white', marginTop: 16, marginBottom: 8 }}>
                How are you feeling?
              </Text>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodScroll}>
                {moods.map(mood => (
                  <Chip
                    key={mood}
                    selected={selectedMood === mood}
                    onPress={() => setSelectedMood(mood)}
                    style={styles.moodChip}
                    textStyle={{ color: selectedMood === mood ? 'white' : theme.colors.primary }}
                  >
                    {mood}
                  </Chip>
                ))}
              </ScrollView>
              
              <Button
                mode="contained"
                onPress={handleSaveReflection}
                disabled={!reflectionText.trim() || !selectedMood}
                style={styles.saveButton}
              >
                Save Reflection
              </Button>
            </Card.Content>
          </Card>

          {/* Past Reflections */}
          <View style={styles.section}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 16 }}>
              📖 Past Reflections
            </Text>
            
            {mockReflections.map(reflection => (
              <Card key={reflection.id} style={[styles.pastReflectionCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content>
                  <View style={styles.reflectionHeader}>
                    <Text variant="titleSmall" style={{ color: theme.colors.primary }}>
                      {reflection.type === 'daily' ? '📅 Daily' : '📊 Weekly'}
                    </Text>
                    <Chip style={styles.moodChip} textStyle={{ color: 'white' }}>
                      {reflection.mood}
                    </Chip>
                  </View>
                  
                  <Text style={{ color: 'white', marginTop: 8, marginBottom: 12 }}>
                    {reflection.question}
                  </Text>
                  
                  <Text style={{ color: 'white', opacity: 0.9 }}>
                    {reflection.response}
                  </Text>
                  
                  <Text style={{ color: 'white', opacity: 0.6, fontSize: 12, marginTop: 8 }}>
                    {new Date(reflection.timestamp).toLocaleDateString()}
                  </Text>
                </Card.Content>
              </Card>
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView style={styles.content}>
          {Object.entries(groupedTimeline).map(([date, entries]) => (
            <View key={date} style={styles.timelineGroup}>
              <Text variant="titleMedium" style={{ color: theme.colors.primary, marginBottom: 12 }}>
                {new Date(date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
              
              {entries.map(entry => (
                <Card key={entry.id} style={[styles.timelineCard, { backgroundColor: theme.colors.surface }]}>
                  <Card.Content>
                    <View style={styles.timelineHeader}>
                      <Text variant="titleLarge" style={{ color: theme.colors.primary }}>
                        {entry.emoji}
                      </Text>
                      <View style={styles.timelineInfo}>
                        <Text variant="titleMedium" style={{ color: 'white' }}>
                          {entry.title}
                        </Text>
                        <Text style={{ color: 'white', opacity: 0.8 }}>
                          {entry.description}
                        </Text>
                      </View>
                      <Chip 
                        style={styles.typeChip} 
                        textStyle={{ color: 'white' }}
                      >
                        {entry.type}
                      </Chip>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          ))}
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
  reflectionCard: {
    marginBottom: 24,
  },
  textInput: {
    backgroundColor: 'transparent',
  },
  moodScroll: {
    marginBottom: 16,
  },
  moodChip: {
    marginRight: 8,
  },
  saveButton: {
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  pastReflectionCard: {
    marginBottom: 12,
  },
  reflectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineGroup: {
    marginBottom: 24,
  },
  timelineCard: {
    marginBottom: 8,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineInfo: {
    flex: 1,
    marginLeft: 12,
  },
  typeChip: {
    backgroundColor: '#666',
  },
}); 