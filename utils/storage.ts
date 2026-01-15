import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NatureMemory {
  id: string;
  notes: string;
  moods: string[];
  image?: string | null;
  location?: any | null;
  placeName?: string | null;
  timestamp: string;
}

const MEMORIES_KEY = '@naturely_memories';

export const storage = {
  // Save a new memory
  async saveMemory(memory: NatureMemory): Promise<void> {
    try {
      const existingMemories = await this.getMemories();
      const updatedMemories = [memory, ...existingMemories];
      await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(updatedMemories));
    } catch (error) {
      console.error('Error saving memory:', error);
      throw error;
    }
  },

  // Get all memories
  async getMemories(): Promise<NatureMemory[]> {
    try {
      const memoriesJson = await AsyncStorage.getItem(MEMORIES_KEY);
      return memoriesJson ? JSON.parse(memoriesJson) : [];
    } catch (error) {
      console.error('Error getting memories:', error);
      return [];
    }
  },

  // Delete a memory
  async deleteMemory(memoryId: string): Promise<void> {
    try {
      const existingMemories = await this.getMemories();
      const updatedMemories = existingMemories.filter(memory => memory.id !== memoryId);
      await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(updatedMemories));
    } catch (error) {
      console.error('Error deleting memory:', error);
      throw error;
    }
  },

  // Update a memory
  async updateMemory(updatedMemory: NatureMemory): Promise<void> {
    try {
      const existingMemories = await this.getMemories();
      const updatedMemories = existingMemories.map(memory => 
        memory.id === updatedMemory.id ? updatedMemory : memory
      );
      await AsyncStorage.setItem(MEMORIES_KEY, JSON.stringify(updatedMemories));
    } catch (error) {
      console.error('Error updating memory:', error);
      throw error;
    }
  },

  // Search memories
  async searchMemories(query: string, moodFilter?: string[]): Promise<NatureMemory[]> {
    try {
      const allMemories = await this.getMemories();
      let filteredMemories = allMemories;

      // Text search
      if (query.trim()) {
        const searchTerm = query.toLowerCase();
        filteredMemories = filteredMemories.filter(memory =>
          memory.notes.toLowerCase().includes(searchTerm)
        );
      }

      // Mood filter
      if (moodFilter && moodFilter.length > 0) {
        filteredMemories = filteredMemories.filter(memory =>
          moodFilter.some(mood => memory.moods.includes(mood))
        );
      }

      return filteredMemories;
    } catch (error) {
      console.error('Error searching memories:', error);
      return [];
    }
  },

  // Get memory statistics
  async getStats(): Promise<{
    totalMemories: number;
    totalDays: number;
    mostCommonMood: string | null;
    locationsCount: number;
  }> {
    try {
      const memories = await this.getMemories();
      
      // Count unique days
      const uniqueDays = new Set(
        memories.map(memory => new Date(memory.timestamp).toDateString())
      );

      // Find most common mood
      const moodCounts: { [key: string]: number } = {};
      memories.forEach(memory => {
        memory.moods.forEach(mood => {
          moodCounts[mood] = (moodCounts[mood] || 0) + 1;
        });
      });

      const mostCommonMood = Object.keys(moodCounts).reduce((a, b) =>
        moodCounts[a] > moodCounts[b] ? a : b, ''
      );

      // Count locations
      const locationsCount = memories.filter(memory => memory.location).length;

      return {
        totalMemories: memories.length,
        totalDays: uniqueDays.size,
        mostCommonMood: mostCommonMood || null,
        locationsCount,
      };
    } catch (error) {
      console.error('Error getting stats:', error);
      return {
        totalMemories: 0,
        totalDays: 0,
        mostCommonMood: null,
        locationsCount: 0,
      };
    }
  },

  // Get enhanced statistics for insights
  async getEnhancedStats(): Promise<{
    moodTrends: { mood: string; count: number; percentage: number; emoji: string }[];
    seasonalPatterns: { season: string; count: number; topMood: string; emoji: string }[];
    streakData: { currentStreak: number; longestStreak: number; lastMemoryDate: string | null };
    locationInsights: { totalLocations: number; mostVisitedArea: string | null };
  }> {
    try {
      const memories = await this.getMemories();
      
      // Calculate mood trends
      const moodCounts: { [key: string]: number } = {};
      memories.forEach(memory => {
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

      const moodTrends = Object.entries(moodCounts)
        .map(([mood, count]) => ({
          mood,
          count,
          percentage: (count / memories.length) * 100,
          emoji: moodEmojis[mood] || '🌱',
        }))
        .sort((a, b) => b.count - a.count);

      // Calculate seasonal patterns
      const seasonalData: { [key: string]: { count: number; moods: string[] } } = {
        'Spring': { count: 0, moods: [] },
        'Summer': { count: 0, moods: [] },
        'Autumn': { count: 0, moods: [] },
        'Winter': { count: 0, moods: [] },
      };

      const seasonalEmojis: { [key: string]: string } = {
        'Spring': '🌸',
        'Summer': '☀️',
        'Autumn': '🍂',
        'Winter': '❄️',
      };

      memories.forEach(memory => {
        const date = new Date(memory.timestamp);
        const month = date.getMonth();
        let season = '';
        
        if (month >= 2 && month <= 4) season = 'Spring';
        else if (month >= 5 && month <= 7) season = 'Summer';
        else if (month >= 8 && month <= 10) season = 'Autumn';
        else season = 'Winter';

        seasonalData[season].count++;
        seasonalData[season].moods.push(...memory.moods);
      });

      const seasonalPatterns = Object.entries(seasonalData)
        .map(([season, data]) => {
          const moodCounts: { [key: string]: number } = {};
          data.moods.forEach(mood => {
            moodCounts[mood] = (moodCounts[mood] || 0) + 1;
          });
          const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';
          
          return {
            season,
            count: data.count,
            topMood,
            emoji: seasonalEmojis[season],
          };
        })
        .filter(stat => stat.count > 0)
        .sort((a, b) => b.count - a.count);

      // Calculate streak data
      const streakData = this.calculateStreak(memories);

      // Calculate location insights
      const locationInsights = {
        totalLocations: memories.filter(m => m.location).length,
        mostVisitedArea: null, // Could be enhanced with clustering analysis
      };

      return {
        moodTrends,
        seasonalPatterns,
        streakData,
        locationInsights,
      };
    } catch (error) {
      console.error('Error getting enhanced stats:', error);
      return {
        moodTrends: [],
        seasonalPatterns: [],
        streakData: { currentStreak: 0, longestStreak: 0, lastMemoryDate: null },
        locationInsights: { totalLocations: 0, mostVisitedArea: null },
      };
    }
  },

  // Calculate streak data
  calculateStreak(memories: NatureMemory[]): { currentStreak: number; longestStreak: number; lastMemoryDate: string | null } {
    if (memories.length === 0) {
      return { currentStreak: 0, longestStreak: 0, lastMemoryDate: null };
    }

    const sortedMemories = memories
      .map(m => new Date(m.timestamp).toDateString())
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    const uniqueDates = [...new Set(sortedMemories)];
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (let i = 0; i < uniqueDates.length; i++) {
      const currentDate = new Date(uniqueDates[i]);
      const nextDate = i < uniqueDates.length - 1 ? new Date(uniqueDates[i + 1]) : null;
      
      if (nextDate) {
        const dayDiff = (currentDate.getTime() - nextDate.getTime()) / (24 * 60 * 60 * 1000);
        if (dayDiff === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak + 1);
          tempStreak = 0;
        }
      } else {
        longestStreak = Math.max(longestStreak, tempStreak + 1);
      }
    }

    // Calculate current streak
    if (uniqueDates.includes(today) || uniqueDates.includes(yesterday)) {
      let streak = 0;
      let checkDate = new Date();
      
      for (let i = 0; i < 365; i++) { // Check up to a year
        const dateString = checkDate.toDateString();
        if (uniqueDates.includes(dateString)) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
      currentStreak = streak;
    }

    return {
      currentStreak,
      longestStreak,
      lastMemoryDate: uniqueDates[0],
    };
  },
};

export interface FavoritePlace {
  id: string;
  name: string;
  notes?: string;
  latitude: number;
  longitude: number;
  placeName?: string;
  timestamp: string;
}

const FAVORITE_PLACES_KEY = '@naturely_favorite_places';

export const favoritePlacesStorage = {
  // Save a new favorite place
  async saveFavoritePlace(place: FavoritePlace): Promise<void> {
    try {
      const existingPlaces = await this.getFavoritePlaces();
      const updatedPlaces = [place, ...existingPlaces];
      await AsyncStorage.setItem(FAVORITE_PLACES_KEY, JSON.stringify(updatedPlaces));
    } catch (error) {
      console.error('Error saving favorite place:', error);
      throw error;
    }
  },

  // Get all favorite places
  async getFavoritePlaces(): Promise<FavoritePlace[]> {
    try {
      const placesJson = await AsyncStorage.getItem(FAVORITE_PLACES_KEY);
      return placesJson ? JSON.parse(placesJson) : [];
    } catch (error) {
      console.error('Error getting favorite places:', error);
      return [];
    }
  },

  // Delete a favorite place
  async deleteFavoritePlace(placeId: string): Promise<void> {
    try {
      const existingPlaces = await this.getFavoritePlaces();
      const updatedPlaces = existingPlaces.filter(place => place.id !== placeId);
      await AsyncStorage.setItem(FAVORITE_PLACES_KEY, JSON.stringify(updatedPlaces));
    } catch (error) {
      console.error('Error deleting favorite place:', error);
      throw error;
    }
  },

  // Update a favorite place
  async updateFavoritePlace(updatedPlace: FavoritePlace): Promise<void> {
    try {
      const existingPlaces = await this.getFavoritePlaces();
      const updatedPlaces = existingPlaces.map(place => 
        place.id === updatedPlace.id ? updatedPlace : place
      );
      await AsyncStorage.setItem(FAVORITE_PLACES_KEY, JSON.stringify(updatedPlaces));
    } catch (error) {
      console.error('Error updating favorite place:', error);
      throw error;
    }
  },
}; 

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  completed: boolean;
  emoji: string;
  photo?: string | null;
}

const CHALLENGES_KEY = '@naturely_challenges';

export const challengeStorage = {
  // Get all challenges
  async getChallenges(): Promise<Challenge[]> {
    try {
      const challengesJson = await AsyncStorage.getItem(CHALLENGES_KEY);
      return challengesJson ? JSON.parse(challengesJson) : [];
    } catch (error) {
      console.error('Error getting challenges:', error);
      return [];
    }
  },

  // Save a new challenge (add to list)
  async saveChallenge(challenge: Challenge): Promise<void> {
    try {
      const existingChallenges = await this.getChallenges();
      const updatedChallenges = [challenge, ...existingChallenges];
      await AsyncStorage.setItem(CHALLENGES_KEY, JSON.stringify(updatedChallenges));
    } catch (error) {
      console.error('Error saving challenge:', error);
      throw error;
    }
  },

  // Update a challenge
  async updateChallenge(updatedChallenge: Challenge): Promise<void> {
    try {
      const existingChallenges = await this.getChallenges();
      const updatedChallenges = existingChallenges.map(challenge =>
        challenge.id === updatedChallenge.id ? updatedChallenge : challenge
      );
      await AsyncStorage.setItem(CHALLENGES_KEY, JSON.stringify(updatedChallenges));
    } catch (error) {
      console.error('Error updating challenge:', error);
      throw error;
    }
  },

  // Delete a challenge
  async deleteChallenge(challengeId: string): Promise<void> {
    try {
      const existingChallenges = await this.getChallenges();
      const updatedChallenges = existingChallenges.filter(challenge => challenge.id !== challengeId);
      await AsyncStorage.setItem(CHALLENGES_KEY, JSON.stringify(updatedChallenges));
    } catch (error) {
      console.error('Error deleting challenge:', error);
      throw error;
    }
  },
}; 