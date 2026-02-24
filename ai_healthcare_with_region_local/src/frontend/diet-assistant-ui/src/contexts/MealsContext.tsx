import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE_URL } from '../config';
import { useUser } from './UserContext';

interface Meal {
  id: string;
  time: string;
  name: string;
  calories: number;
  completed: boolean;
  items: string[];
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface MealsContextType {
  todaysMeals: Meal[];
  mealsLoading: boolean;
  mealsError: string | null;
  mealHistory: { [key: string]: Meal[] };
  fetchDiet: (forceRefresh?: boolean, customSeed?: string) => Promise<void>;
  regenerateMeals: () => void;
  updateMealCompletion: (mealId: string, completed: boolean) => void;
}

const MealsContext = createContext<MealsContextType | undefined>(undefined);

export const useMeals = () => {
  const context = useContext(MealsContext);
  if (context === undefined) {
    throw new Error('useMeals must be used within a MealsProvider');
  }
  return context;
};

interface MealsProviderProps {
  children: ReactNode;
}

export const MealsProvider: React.FC<MealsProviderProps> = ({ children }) => {
  const [todaysMeals, setTodaysMeals] = useState<Meal[]>([]);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [mealsError, setMealsError] = useState<string | null>(null);
  const [mealHistory, setMealHistory] = useState<{[key: string]: Meal[]}>({});
  const { getUserData } = useUser();

  // Function to generate daily seed for meal variation
  const getDailySeed = () => {
    const today = new Date().toISOString().split('T')[0];
    const userData = getUserData();
    const seed = `${today}-${userData?.age || 25}-${userData?.weight || 70}-${userData?.country || 'India'}-${userData?.city || 'Delhi'}-${userData?.region || 'North'}`;
    return seed;
  };

  // Function to fetch diet from backend
  const fetchDiet = async (forceRefresh: boolean = false, customSeed?: string) => {
    console.log('fetchDiet called with forceRefresh:', forceRefresh, 'customSeed:', customSeed);
    setMealsLoading(true);
    setMealsError(null);
    try {
      const userData = getUserData();
      console.log('User data:', userData);
      if (!userData) {
        throw new Error('User data not available');
      }

      const dailySeed = customSeed || getDailySeed();
      const historyKey = `${userData.country || 'India'}-${userData.city || 'Delhi'}-${userData.region || 'North'}-${dailySeed}`;
      console.log('Daily seed:', dailySeed, 'History key:', historyKey);

      // Check if we have cached meals for today unless force refresh
      if (!forceRefresh && mealHistory[historyKey]) {
        console.log('Using cached meals:', mealHistory[historyKey]);
        setTodaysMeals(mealHistory[historyKey]);
        setMealsLoading(false);
        return;
      }

      console.log('Making API request to:', `${API_BASE_URL}/api/diet`);
      const requestBody = {
        country: (userData.country || 'India').toLowerCase(),
        city: (userData.city || 'Delhi').toLowerCase(),
        region: (userData.region || 'North').toLowerCase(),
        diet_type: userData.dietary_restrictions?.includes('vegetarian') ? 'vegetarian' : 'omnivore',
        target_calories: userData.calorieGoal || 2000,
        protein_goal: userData.proteinGoal || 150,
        carbs_goal: userData.carbsGoal || 250,
        fat_goal: userData.fatGoal || 70,
        seed: dailySeed, // Add seed for daily variation
      };
      console.log('Request body:', requestBody);

      const response = await fetch(`${API_BASE_URL}/api/diet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`Failed to fetch diet data: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('API response data:', data);

      // Check for API errors in response
      if (data.error) {
        console.error('API returned error:', data.error);
        throw new Error(data.error);
      }

      // Update meals with personalized plan - create user-specific meals
      console.log('Processing personalized plan:', data.personalized_plan);
      if (data.personalized_plan && data.personalized_plan.length > 0) {
        const mealTypes = [
          { id: 'breakfast', time: '8:00 AM', name: 'Breakfast' },
          { id: 'lunch', time: '1:00 PM', name: 'Lunch' },
          { id: 'dinner', time: '7:00 PM', name: 'Dinner' }
        ];

        const updatedMeals = mealTypes.map((mealType, index) => {
          const apiMeal = data.personalized_plan[index % data.personalized_plan.length]; // Cycle through meals if fewer than 3
          console.log(`Processing meal ${index}:`, apiMeal);
          const todayProgress = JSON.parse(localStorage.getItem('mealProgress') || '{}');

          return {
            id: mealType.id,
            time: mealType.time,
            name: apiMeal.title || mealType.name,
            calories: Math.round(apiMeal.nutrition?.nutrients?.find((n: any) => n.name === 'Calories')?.amount || 500),
            completed: todayProgress.meals?.[mealType.id] || false,
            items: apiMeal.extendedIngredients?.slice(0, 3).map((ing: any) => ing.name) || ['Custom meal based on your preferences'],
            macros: {
              protein: Math.round(apiMeal.nutrition?.nutrients?.find((n: any) => n.name === 'Protein')?.amount || 20),
              carbs: Math.round(apiMeal.nutrition?.nutrients?.find((n: any) => n.name === 'Carbohydrates')?.amount || 50),
              fat: Math.round(apiMeal.nutrition?.nutrients?.find((n: any) => n.name === 'Fat')?.amount || 15),
            }
          };
        });

        console.log('Updated meals:', updatedMeals);
        // Cache the meals
        setMealHistory(prev => ({
          ...prev,
          [historyKey]: updatedMeals
        }));

        setTodaysMeals(updatedMeals);
      } else {
        console.log('No personalized plan, using fallback meals');
        // Fallback to static meals if no personalized plan
        const todayProgress = JSON.parse(localStorage.getItem('mealProgress') || '{}');
        const fallbackMeals = [
          {
            id: 'breakfast',
            time: '8:00 AM',
            name: 'Breakfast',
            calories: 450,
            completed: todayProgress.meals?.breakfast || false,
            items: ['Oatmeal with fruits', 'Greek yogurt', 'Whole grain toast'],
            macros: { protein: 20, carbs: 45, fat: 15 }
          },
          {
            id: 'lunch',
            time: '1:00 PM',
            name: 'Lunch',
            calories: 650,
            completed: todayProgress.meals?.lunch || false,
            items: ['Grilled chicken', 'Brown rice', 'Steamed vegetables'],
            macros: { protein: 40, carbs: 50, fat: 25 }
          },
          {
            id: 'dinner',
            time: '7:00 PM',
            name: 'Dinner',
            calories: 550,
            completed: todayProgress.meals?.dinner || false,
            items: ['Baked salmon', 'Sweet potato', 'Green salad'],
            macros: { protein: 35, carbs: 45, fat: 20 }
          }
        ];
        setTodaysMeals(fallbackMeals);
        setMealHistory(prev => ({
          ...prev,
          [historyKey]: fallbackMeals
        }));
      }
    } catch (error) {
      console.error('Error fetching diet:', error);
      setMealsError(error instanceof Error ? error.message : 'Failed to load meals');

      // Provide fallback meals when API fails
      const todayProgress = JSON.parse(localStorage.getItem('mealProgress') || '{}');
      const fallbackMeals = [
        {
          id: 'breakfast',
          time: '8:00 AM',
          name: 'Breakfast',
          calories: 450,
          completed: todayProgress.meals?.breakfast || false,
          items: ['Oatmeal with fruits', 'Greek yogurt', 'Whole grain toast'],
          macros: { protein: 20, carbs: 45, fat: 15 }
        },
        {
          id: 'lunch',
          time: '1:00 PM',
          name: 'Lunch',
          calories: 650,
          completed: todayProgress.meals?.lunch || false,
          items: ['Grilled chicken', 'Brown rice', 'Steamed vegetables'],
          macros: { protein: 40, carbs: 50, fat: 25 }
        },
        {
          id: 'dinner',
          time: '7:00 PM',
          name: 'Dinner',
          calories: 550,
          completed: todayProgress.meals?.dinner || false,
          items: ['Baked salmon', 'Sweet potato', 'Green salad'],
          macros: { protein: 35, carbs: 45, fat: 20 }
        }
      ];
      setTodaysMeals(fallbackMeals);
    } finally {
      setMealsLoading(false);
    }
  };

  // Function to regenerate meals
  const regenerateMeals = () => {
    // Clear all cached meals to force fresh generation
    setMealHistory({});

    // Clear localStorage cache for meals to ensure fresh generation
    localStorage.removeItem('currentMeals');
    localStorage.removeItem('mealsLastGenerated');

    // Generate a new seed for variation - ensure it's different each time
    const timestamp = Date.now();
    const randomNum = Math.floor(Math.random() * 1000000);
    const newSeed = `${getDailySeed()}-${timestamp}-${randomNum}`;

    fetchDiet(true, newSeed);
  };

  // Update meal completion status
  const updateMealCompletion = (mealId: string, completed: boolean) => {
    setTodaysMeals(prevMeals =>
      prevMeals.map(meal =>
        meal.id === mealId ? { ...meal, completed } : meal
      )
    );
  };

  const value: MealsContextType = {
    todaysMeals,
    mealsLoading,
    mealsError,
    mealHistory,
    fetchDiet,
    regenerateMeals,
    updateMealCompletion,
  };

  return (
    <MealsContext.Provider value={value}>
      {children}
    </MealsContext.Provider>
  );
};
