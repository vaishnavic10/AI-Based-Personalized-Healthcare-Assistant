import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  LinearProgress,
  Divider,
  Button,
  Avatar,
  IconButton,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Fade,
  Zoom,
  Slide,
  Grow,
  useTheme,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Restaurant as RestaurantIcon,
  LocalDining as LocalDiningIcon,
  EmojiEvents as EmojiEventsIcon,
  Timer as TimerIcon,
  Whatshot as WhatshotIcon,
  DirectionsRun as DirectionsRunIcon,
  Favorite as FavoriteIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationOnIcon,
} from '@mui/icons-material';
import HealthRiskMeter from './HealthRiskMeter';
import { useUser } from '../contexts/UserContext';
import { useProgress, Achievement } from '../contexts/ProgressContext';
import { useMeals } from '../contexts/MealsContext';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { API_BASE_URL } from '../config';
const MotionListItem = motion(ListItem);
const MotionPaper = motion(Paper);
const MotionBox = motion(Box);

// Define getRarityColor function outside the component
const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'legendary':
      return 'error';
    case 'epic':
      return 'secondary';
    case 'rare':
      return 'primary';
    default:
      return 'default';
  }
};

export default function Dashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, getUserData } = useUser();
  const {
    mealProgress,
    weeklyProgress,
    achievements,
    updateMealProgress,
    updateNutritionProgress,
    checkAchievements,
    toggleMealCompletion
  } = useProgress();
  const {
    todaysMeals,
    mealsLoading,
    mealsError,
    regenerateMeals,
    updateMealCompletion
  } = useMeals();
  const userData = getUserData();
  const [currentTime, setCurrentTime] = useState(new Date());
  // Removed local state for location - now using user settings
  // Meals state is now managed by MealsContext
  
  // Get today's date in ISO format for consistency
  const today = new Date().toISOString().split('T')[0];
  
  // Get today's progress from mealProgress
  const todayProgress = mealProgress.find(p => p.date === today) || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    water: 0,
    meals: {
      breakfast: false,
      lunch: false,
      dinner: false
    }
  };

  // Meals are now managed by MealsContext

  // Function to generate daily seed for meal variation
  const getDailySeed = () => {
    const today = new Date().toISOString().split('T')[0];
    const userData = getUserData();
    const seed = `${today}-${userData?.age || 25}-${userData?.weight || 70}-${userData?.country || 'India'}-${userData?.city || 'Delhi'}-${userData?.region || 'North'}`;
    return seed;
  };

  // Function to get fallback meals when API fails
  const getFallbackMeals = (userData: any) => {
    const todayProgress = JSON.parse(localStorage.getItem('mealProgress') || '{}');
    const dietType = userData?.dietary_restrictions?.includes('vegetarian') ? 'vegetarian' : 'omnivore';
    const region = userData?.region || 'North';
    const country = userData?.country || 'India';

    const fallbackMeals = [
      {
        id: 'breakfast',
        time: '8:00 AM',
        name: 'Breakfast',
        calories: 450,
        completed: todayProgress.meals?.breakfast || false,
        items: dietType === 'vegetarian'
          ? ['Oatmeal with fruits', 'Greek yogurt', 'Whole grain toast']
          : ['Scrambled eggs', 'Whole grain toast', 'Fresh fruit'],
        macros: { protein: 20, carbs: 45, fat: 15 }
      },
      {
        id: 'lunch',
        time: '1:00 PM',
        name: 'Lunch',
        calories: 650,
        completed: todayProgress.meals?.lunch || false,
        items: dietType === 'vegetarian'
          ? ['Quinoa salad', 'Mixed vegetables', 'Lentil soup']
          : ['Grilled chicken', 'Brown rice', 'Steamed vegetables'],
        macros: { protein: 40, carbs: 50, fat: 25 }
      },
      {
        id: 'dinner',
        time: '7:00 PM',
        name: 'Dinner',
        calories: 550,
        completed: todayProgress.meals?.dinner || false,
        items: dietType === 'vegetarian'
          ? ['Vegetable stir-fry', 'Tofu', 'Brown rice']
          : ['Baked salmon', 'Sweet potato', 'Green salad'],
        macros: { protein: 35, carbs: 45, fat: 20 }
      }
    ];

    return fallbackMeals;
  };

  // Meals fetching is now handled by MealsContext



  // Removed location change handlers - now using user settings

  // Handle meal completion toggle
  const handleMealToggle = async (mealId: string, meal: any) => {
    const newCompleted = !meal.completed;

    // Update meal completion status
    await toggleMealCompletion(today, mealId as 'breakfast' | 'lunch' | 'dinner', newCompleted);

    // Update nutrition progress if meal is completed
    if (newCompleted) {
      await updateNutritionProgress(today, {
        calories: meal.calories,
        protein: meal.macros.protein,
        carbs: meal.macros.carbs,
        fat: meal.macros.fat,
        water: 500 // Default water intake per meal
      });
    }

    // Update meal completion in MealsContext
    updateMealCompletion(mealId, newCompleted);

    // Check for new achievements
    checkAchievements();
  };

  // Meals are now initialized by MealsContext

  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Check every minute

    return () => clearInterval(timer);
  }, []);

  // Calculate real-time calories left
  const calculateCaloriesLeft = () => {
    const dailyGoal = getUserData()?.calorieGoal || 2000;
    return dailyGoal - (todayProgress?.calories || 0);
  };

  // Calculate real-time progress percentages
  const calculateProgress = (nutrient: 'calories' | 'protein' | 'carbs' | 'fat') => {
    const userData = getUserData();
    const goals = {
      calories: userData?.calorieGoal || 2000,
      protein: userData?.proteinGoal || 150,
      carbs: userData?.carbsGoal || 250,
      fat: userData?.fatGoal || 70
    };

    const currentValue = todayProgress[nutrient];
    const goalValue = goals[nutrient];

    if (typeof currentValue !== 'number' || typeof goalValue !== 'number') {
      return 0;
    }

    return Math.round((currentValue / goalValue) * 100);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* Welcome Section with Current Time */}
      <MotionBox
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{ 
          mb: 4, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          p: 3,
          borderRadius: 2,
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(167, 139, 250, 0.1) 100%)'
            : 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
        }}
      >
        <Avatar
          src={user?.photoURL || undefined}
          sx={{ 
            width: 64, 
            height: 64, 
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'primary.main',
            color: theme.palette.mode === 'dark' ? '#60A5FA' : 'white',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }}
        >
          {user?.displayName?.[0]}
        </Avatar>
        <Box>
          <Typography 
            variant="h4" 
            gutterBottom 
            sx={{ 
              color: theme.palette.mode === 'dark' ? '#F3F4F6' : 'white',
              fontWeight: 'bold',
              textShadow: theme.palette.mode === 'dark' ? 'none' : '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            Welcome back, {user?.displayName}!
          </Typography>
          <Typography 
            variant="subtitle1" 
            sx={{ 
              color: theme.palette.mode === 'dark' ? '#D1D5DB' : 'rgba(255,255,255,0.9)'
            }}
          >
            {format(currentTime, 'EEEE, MMMM d • h:mm a')}
          </Typography>
        </Box>
      </MotionBox>
      
      <Grid container spacing={3}>
        {/* Today's Overview */}
        <Grid item xs={12} lg={8}>
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{ 
              p: 3, 
              mb: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                Today's Overview
              </Typography>
            </Box>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {[
                {
                  icon: <LocalDiningIcon />,
                  value: calculateCaloriesLeft(),
                  label: 'Calories Left',
                  color: '#60A5FA',
                  bgColor: 'rgba(96, 165, 250, 0.15)'
                },
                {
                  icon: <DirectionsRunIcon />,
                  value: `${todaysMeals.filter(meal => meal.completed).length}/${todaysMeals.length}`,
                  label: 'Meals Completed',
                  color: '#34D399',
                  bgColor: 'rgba(52, 211, 153, 0.15)'
                },
                {
                  icon: <WhatshotIcon />,
                  value: `${Math.round((todaysMeals.filter(meal => meal.completed).length / todaysMeals.length) * 100)}%`,
                  label: 'Daily Goal',
                  color: '#FBBF24',
                  bgColor: 'rgba(251, 191, 36, 0.15)'
                },
                {
                  icon: <FavoriteIcon />,
                  value: weeklyProgress.streak || 0,
                  label: 'Day Streak',
                  color: '#F87171',
                  bgColor: 'rgba(248, 113, 113, 0.15)'
                }
              ].map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Paper
                    sx={{
                      p: 3,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: theme.palette.mode === 'dark' ? stat.bgColor : 'white',
                      border: theme.palette.mode === 'dark' ? `1px solid ${stat.color}40` : 'none',
                      borderRadius: '16px',
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 4px 20px rgba(0,0,0,0.4)'
                        : '0 4px 20px rgba(0,0,0,0.1)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: theme.palette.mode === 'dark'
                          ? '0 8px 25px rgba(0,0,0,0.5)'
                          : '0 8px 25px rgba(0,0,0,0.2)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <Box
                      sx={{
                        width: 78,
                        height: 48,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2,
                        background: theme.palette.mode === 'dark' ? `${stat.color}40` : stat.bgColor,
                        color: stat.color
                      }}
                    >
                      {stat.icon}
                    </Box>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        mb: 1,
                        color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                        fontWeight: 600,
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
                        textAlign: 'center',
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Paper>
                  
                </Grid>
              ))}
  
            </Grid>
          </MotionPaper>
<Grid item xs={12} lg={4}>
  <MotionPaper
    variants={containerVariants}
    initial="hidden"
    animate="visible"
    sx={{
      p: 3,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
        : 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
      boxShadow: theme.palette.mode === 'dark'
        ? '0 8px 32px rgba(0,0,0,0.4)'
        : '0 8px 32px rgba(0,0,0,0.1)',
      borderRadius: '16px',
      backdropFilter: 'blur(10px)',
      border: theme.palette.mode === 'dark'
        ? '1px solid rgba(255,255,255,0.1)'
        : 'none',
      cursor: 'pointer',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 8px 25px rgba(0,0,0,0.5)'
          : '0 8px 25px rgba(0,0,0,0.2)',
      },
      transition: 'all 0.3s ease',
    }}
    onClick={() => (window.location.href = '/region-diet')}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Typography
        variant="h6"
        sx={{
          color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
          fontSize: '1.25rem',
          fontWeight: 600,
        }}
      >
        Explore Region Diet
      </Typography>
      <Button
        variant="outlined"
        size="small"
        sx={{
          minWidth: 'auto',
          px: 2,
          py: 0.5,
          fontSize: '0.75rem',
          borderColor: theme.palette.mode === 'dark' ? 'rgba(96,165,250,0.5)' : '#60A5FA',
          color: theme.palette.mode === 'dark' ? '#60A5FA' : '#60A5FA',
          '&:hover': {
            borderColor: '#60A5FA',
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(96,165,250,0.1)' : 'rgba(96,165,250,0.1)',
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          window.location.href = '/region-diet';
        }}
      >
        View More
      </Button>
    </Box>

    {/* Regional Foods Preview */}
    <Box sx={{ mb: 2 }}>
      <Typography
        variant="body2"
        sx={{
          color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
          mb: 1,
          fontWeight: 500,
        }}
      >
        Popular in your region:
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {(() => {
          const userData = getUserData();
          const country = userData?.country?.toLowerCase() || 'india';
          const region = userData?.region?.toLowerCase() || 'north';

          // Sample regional foods based on user data
          const regionalFoods: Record<string, Record<string, string[]>> = {
            'india': {
              'north': ['Paratha', 'Dal Makhani', 'Roti'],
              'south': ['Idli', 'Dosa', 'Sambar'],
              'west': ['Poha', 'Dhokla', 'Sabzi'],
              'east': ['Rice', 'Fish Curry', 'Vegetable Curry']
            },
            'usa': {
              'north america': ['Pancakes', 'Sandwiches', 'Burgers'],
              'south america': ['Tacos', 'Chili', 'Burritos']
            },
            'uk': {
              'europe': ['Fish and Chips', 'Shepherd\'s Pie', 'Roast Dinner']
            }
          };

          const foods = regionalFoods[country]?.[region] || regionalFoods['india']['north'];
          return foods.slice(0, 3).map((food: string, index: number) => (
            <MotionBox
              key={food}
              variants={itemVariants}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                backgroundColor: theme.palette.mode === 'dark'
                  ? 'rgba(96,165,250,0.1)'
                  : 'rgba(96,165,250,0.1)',
                borderRadius: '8px',
                px: 1,
                py: 0.5,
                border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(96,165,250,0.3)' : 'rgba(96,165,250,0.3)'}`,
              }}
            >
              <RestaurantIcon sx={{ fontSize: 14, color: '#60A5FA' }} />
              <Typography
                variant="caption"
                sx={{
                  color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                  fontWeight: 500,
                }}
              >
                {food}
              </Typography>
            </MotionBox>
          ));
        })()}
      </Box>
    </Box>

    <Box
      sx={{
        width: 78,
        height: 48,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2,
        background:
          theme.palette.mode === 'dark'
            ? 'rgba(96,165,250,0.25)'
            : 'rgba(96,165,250,0.1)',
        color: '#60A5FA',
      }}
    >
      <LocalDiningIcon sx={{ fontSize: 32 }} />
    </Box>
    <Typography
      variant="body2"
      sx={{
        color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
        textAlign: 'center',
        fontSize: '0.875rem',
      }}
    >
      Discover authentic regional cuisine tailored to your location
    </Typography>
  </MotionPaper>
</Grid>
<Grid item xs={12} lg={4}> . </Grid>

          {/* Today's Meals */}
        

          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{ 
              p: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                Today's Meals
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {mealsLoading && (
                  <>
                    <CircularProgress size={20} sx={{ color: theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB' }} />
                    <Typography variant="body2" sx={{ color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096' }}>
                      Loading meals...
                    </Typography>
                  </>
                )}
              </Box>
            </Box>

            {mealsError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {mealsError}
              </Alert>
            )}

            <List>
              {todaysMeals.map((meal, index) => (
                <React.Fragment key={meal.id}>
                  <MotionListItem
                    onClick={() => handleMealToggle(meal.id, meal)}
                    sx={{
                      cursor: 'pointer',
                      borderRadius: '12px',
                      mb: 2,
                      background: theme.palette.mode === 'dark'
                        ? meal.completed 
                          ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.2) 0%, rgba(52, 211, 153, 0.1) 100%)'
                          : 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                        : meal.completed
                          ? 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)'
                          : 'rgba(255,255,255,0.8)',
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 4px 20px rgba(0,0,0,0.4)'
                        : '0 4px 12px rgba(0,0,0,0.05)',
                      border: theme.palette.mode === 'dark'
                        ? '1px solid rgba(255,255,255,0.1)'
                        : 'none',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateX(5px)',
                        boxShadow: theme.palette.mode === 'dark'
                          ? '0 8px 25px rgba(0,0,0,0.5)'
                          : '0 6px 16px rgba(0,0,0,0.1)'
                      }
                    }}
                  >
                    <ListItemIcon>
                      <Avatar 
                        sx={{ 
                          bgcolor: theme.palette.mode === 'dark'
                            ? meal.completed 
                              ? 'rgba(52, 211, 153, 0.2)'
                              : 'rgba(255,255,255,0.1)'
                            : meal.completed 
                              ? 'white' 
                              : 'grey.400',
                          color: theme.palette.mode === 'dark'
                            ? meal.completed
                              ? '#34D399'
                              : '#D1D5DB'
                            : meal.completed
                              ? 'success.main'
                              : 'white',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                      >
                        {meal.completed ? <CheckCircleIcon /> : <RestaurantIcon />}
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography 
                            variant="subtitle1" 
                            sx={{ 
                              color: theme.palette.mode === 'dark'
                                ? meal.completed
                                  ? '#34D399'
                                  : '#F3F4F6'
                                : meal.completed
                                  ? 'white'
                                  : 'text.primary',
                              fontWeight: 'bold'
                            }}
                          >
                            {meal.name}
                          </Typography>
                          <Chip
                            size="small"
                            label={`${meal.calories} cal`}
                            sx={{ 
                              bgcolor: theme.palette.mode === 'dark'
                                ? meal.completed
                                  ? 'rgba(52, 211, 153, 0.2)'
                                  : 'rgba(255,255,255,0.1)'
                                : meal.completed
                                  ? 'white'
                                  : 'grey.200',
                              color: theme.palette.mode === 'dark'
                                ? meal.completed
                                  ? '#34D399'
                                  : '#D1D5DB'
                                : meal.completed
                                  ? 'success.main'
                                  : 'text.primary',
                              fontWeight: 'bold',
                              border: theme.palette.mode === 'dark'
                                ? `1px solid ${meal.completed ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255,255,255,0.1)'}`
                                : 'none',
                            }}
                          />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: theme.palette.mode === 'dark'
                                ? meal.completed
                                  ? 'rgba(52, 211, 153, 0.8)'
                                  : '#D1D5DB'
                                : meal.completed
                                  ? 'rgba(255,255,255,0.8)'
                                  : 'text.secondary'
                            }}
                          >
                            {meal.time}
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: theme.palette.mode === 'dark'
                                ? meal.completed
                                  ? 'rgba(52, 211, 153, 0.8)'
                                  : '#D1D5DB'
                                : meal.completed
                                  ? 'rgba(255,255,255,0.8)'
                                  : 'text.secondary'
                            }}
                          >
                            {meal.items.join(', ')}
                          </Typography>
                        </>
                      }
                    />
                  </MotionListItem>
                  {index < todaysMeals.length - 1 && (
                    <Divider 
                      sx={{ 
                        my: 2,
                        borderColor: theme.palette.mode === 'dark'
                          ? 'rgba(255,255,255,0.1)'
                          : 'rgba(0,0,0,0.1)'
                      }} 
                    />
                  )}
                </React.Fragment>
              ))}
            </List>
          </MotionPaper>
        </Grid>
        
        {/* Weekly Progress */}
        <Grid item xs={12} lg={4}>
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{ 
              p: 3, 
              mb: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none',
            }}
          >
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 3,
                color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                fontSize: '1.25rem',
                fontWeight: 600,
              }}
            >
              Weekly Progress
            </Typography>
            {[
              { label: 'Calories', value: calculateProgress('calories'), color: '#60A5FA' },
              { label: 'Protein', value: calculateProgress('protein'), color: '#34D399' },
              { label: 'Carbs', value: calculateProgress('carbs'), color: '#FBBF24' },
              { label: 'Fat', value: calculateProgress('fat'), color: '#F87171' }
            ].map((item, index) => (
              <MotionBox
                key={item.label}
                variants={itemVariants}
                sx={{ mb: 3 }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
                      fontWeight: 500
                    }}
                  >
                    {item.label}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
                      fontWeight: 500
                    }}
                  >
                    {item.value}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={item.value} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    bgcolor: theme.palette.mode === 'dark' 
                      ? `${item.color}20`
                      : `${item.color}40`,
                    '& .MuiLinearProgress-bar': {
                      bgcolor: item.color,
                      transition: 'width 1s ease-in-out'
                    }
                  }}
                />
              </MotionBox>
            ))}
          </MotionPaper>

          {/* Recent Achievements */}
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{ 
              p: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none',
            }}
          >
            <Typography 
              variant="h6" 
              sx={{ 
                mb: 3,
                color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                fontSize: '1.25rem',
                fontWeight: 600,
              }}
            >
              Recent Achievements
            </Typography>
            <List>
              {achievements
                .filter((a: Achievement) => a.unlocked)
                .sort((a: Achievement, b: Achievement) => 
                  new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime()
                )
                .slice(0, 3)
                .map((achievement: Achievement, index: number) => (
                  <MotionListItem
                    key={achievement.id}
                    variants={itemVariants}
                    sx={{
                      borderRadius: '12px',
                      mb: 2,
                      background: theme.palette.mode === 'dark'
                        ? 'rgba(255,255,255,0.05)'
                        : 'rgba(255,255,255,0.8)',
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 4px 20px rgba(0,0,0,0.4)'
                        : '0 4px 12px rgba(0,0,0,0.05)',
                      border: theme.palette.mode === 'dark'
                        ? '1px solid rgba(255,255,255,0.1)'
                        : 'none',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateX(5px)',
                        boxShadow: theme.palette.mode === 'dark'
                          ? '0 8px 25px rgba(0,0,0,0.5)'
                          : '0 6px 16px rgba(0,0,0,0.1)'
                      }
                    }}
                  >
                    <ListItemIcon>
                      <Avatar 
                        sx={{ 
                          bgcolor: theme.palette.mode === 'dark'
                            ? 'rgba(96, 165, 250, 0.2)'
                            : 'primary.light',
                          color: theme.palette.mode === 'dark'
                            ? '#60A5FA'
                            : 'primary.main',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                      >
                        <EmojiEventsIcon />
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="subtitle1" 
                            sx={{ 
                              color: theme.palette.mode === 'dark' ? '#F3F4F6' : '#2D3748',
                              fontWeight: 'bold'
                            }}
                          >
                            {achievement.title}
                          </Typography>
                          <Chip
                            size="small"
                            label={achievement.rarity}
                            sx={{
                              bgcolor: theme.palette.mode === 'dark'
                                ? 'rgba(96, 165, 250, 0.2)'
                                : 'primary.light',
                              color: theme.palette.mode === 'dark'
                                ? '#60A5FA'
                                : 'primary.main',
                              textTransform: 'capitalize',
                              fontWeight: 'bold',
                              border: theme.palette.mode === 'dark'
                                ? '1px solid rgba(96, 165, 250, 0.3)'
                                : '1px solid rgba(96, 165, 250, 0.3)',
                            }}
                          />
                        </Box>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          sx={{
                            color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
                          }}
                        >
                          {achievement.description}
                        </Typography>
                      }
                    />
                  </MotionListItem>
                ))}
              </List>
            </MotionPaper>
          </Grid>
      </Grid>
    </Box>
  );
}
