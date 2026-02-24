import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  Stack,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Collapse,
  LinearProgress,
  Tooltip,
  CircularProgress,
  Divider,
  useTheme,
  useMediaQuery,
  Avatar
} from '@mui/material';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MapIcon from '@mui/icons-material/Map';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import StorefrontIcon from '@mui/icons-material/Storefront';
import LanguageIcon from '@mui/icons-material/Language';
import KitchenIcon from '@mui/icons-material/Kitchen';
import TimerIcon from '@mui/icons-material/Timer';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import StarIcon from '@mui/icons-material/Star';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalDiningIcon from '@mui/icons-material/LocalDining';
import LocalGroceryStoreIcon from '@mui/icons-material/LocalGroceryStore';
import DirectionsIcon from '@mui/icons-material/Directions';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { API_BASE_URL } from '../config';
import { motion } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useProgress } from '../contexts/ProgressContext';
import { useNotification } from '../contexts/NotificationContext';
import { useMeals } from '../contexts/MealsContext';
import { format } from 'date-fns';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  total: number;
  unlocked: boolean;
  shown: boolean;
}

interface DietPlanProps {
  dietPlan: {
    meals: Array<{
      name: string;
      time: string;
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      ingredients: string[];
    }>;
    nutrition: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    shoppingList: string[];
    recommendation?: string;
    explanation?: string;
  } | null;
  onBack: () => void;
}

interface ApiMeal {
  id: number;
  title: string;
  readyInMinutes: number;
  servings: number;
  sourceUrl: string;
  image: string;
  nutrition: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
  extendedIngredients: Array<{
    id: number;
    name: string;
    amount: number;
    unit: string;
  }>;
}

interface Restaurant {
  name: string;
  distance: string;
  rating: number;
  address: string;
  matchingDishes: string[];
  isOpen: boolean;
  priceLevel: string;
  phone: string;
  website: string;
}

interface Store {
  name: string;
  distance: string;
  inStockItems: string[];
  isOpen: boolean;
  rating: number;
  address: string;
  directions?: string;
}

const MotionPaper = motion(Paper);
const MotionCard = motion(Card);
const MotionBox = motion(Box);
const MotionListItem = motion(ListItem);

export default function DietPlanView({ onBack }: { onBack: () => void }) {
  const [shoppingListOpen, setShoppingListOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [nearbyStores, setNearbyStores] = useState<Store[]>([]);
  const [expandedMeal, setExpandedMeal] = useState<number | null>(null);
  // Meals state is now managed by MealsContext
  const { showNotification } = useNotification();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, getUserData } = useUser();
  const {
    mealProgress,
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

  // fetchDiet is now handled by MealsContext

  // regenerateMeals is now provided by MealsContext

  // Meals will only be generated when the regenerate button is clicked

  // Get user's location when component mounts
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);



  const handleMealComplete = async (index: number, meal: any) => {
    const mealId = ['breakfast', 'lunch', 'dinner'][index];
    const newCompleted = !todayProgress.meals[mealId as keyof typeof todayProgress.meals];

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
      showNotification(`Great job! You've completed your ${mealId} meal!`, 'success');
    } else {
      showNotification(`Meal marked as incomplete. You can complete it later.`, 'info');
    }

    // Update meal completion in MealsContext
    updateMealCompletion(mealId, newCompleted);

    // Check for new achievements
    checkAchievements();
  };

  const findNearbyStores = async () => {
    if (!userLocation) {
      setMapError('Location access is required to find nearby stores. Please enable location access in your browser.');
      showNotification('Please enable location access to find nearby stores', 'warning');
      return;
    }
    
    setMapError(null);
    try {
      showNotification('Finding nearby stores...', 'info');
      const response = await fetch(`${API_BASE_URL}/api/stores?lat=${userLocation.lat}&lng=${userLocation.lng}`);
      
      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: 'Invalid response from server' }));
        throw new Error(data.error || 'Failed to fetch stores');
      }
      
      const data = await response.json();
      setNearbyStores(data.stores);
      setShoppingListOpen(true);
      showNotification(`Found ${data.stores.length} stores near you!`, 'success');
    } catch (error) {
      console.error('Error fetching stores:', error);
      setMapError(error instanceof Error ? error.message : 'Failed to fetch stores');
      showNotification('Failed to find nearby stores. Please try again.', 'error');
    }
  };



  const getProgressColor = (percent: number) => {
    if (percent >= 90) return 'success';
    if (percent >= 60) return 'primary';
    if (percent >= 30) return 'warning';
    return 'error';
  };

  // Animation variants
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
    <Box sx={{
      width: '100%',
      flex: 1,
      p: { xs: 2, md: 4 },
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }}>
      <MotionBox
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{ mb: 4 }}
      >
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            background: 'linear-gradient(45deg, #4A90E2 30%, #9B51E0 90%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 'bold'
          }}
        >
          Your Personalized Diet Plan
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Based on your goals and preferences, here's your daily meal plan
        </Typography>
      </MotionBox>

      {/* Progress Overview */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{
              p: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'white',
              borderRadius: 2,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none'
            }}
          >
            <Typography variant="h6" gutterBottom>Today's Progress</Typography>
            <Grid container spacing={2}>
              {[
                {
                  label: 'Calories',
                  value: todayProgress.calories,
                  target: userData?.calorieGoal || 2000,
                  percent: Math.round((todayProgress.calories / (userData?.calorieGoal || 2000)) * 100),
                  color: '#60A5FA'
                },
                {
                  label: 'Protein',
                  value: todayProgress.protein,
                  target: userData?.proteinGoal || 150,
                  percent: Math.round((todayProgress.protein / (userData?.proteinGoal || 150)) * 100),
                  color: '#34D399'
                },
                {
                  label: 'Carbs',
                  value: todayProgress.carbs,
                  target: userData?.carbsGoal || 250,
                  percent: Math.round((todayProgress.carbs / (userData?.carbsGoal || 250)) * 100),
                  color: '#FBBF24'
                }
              ].map((item, index) => (
                <Grid item xs={12} sm={4} key={index}>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {item.label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.value}/{item.target}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percent}
                      color={getProgressColor(item.percent)}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: theme.palette.mode === 'dark'
                          ? `${item.color}20`
                          : `${item.color}40`,
                        '& .MuiLinearProgress-bar': {
                          bgcolor: item.color
                        }
                      }}
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </MotionPaper>

          {/* Meals Header with Regenerate Button */}
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{
              p: 3,
              mb: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'white',
              borderRadius: 2,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none'
            }}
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

                <Button
                  variant="outlined"
                  size="small"
                  onClick={regenerateMeals}
                  disabled={mealsLoading}
                  startIcon={<RestaurantIcon />}
                  sx={{
                    ml: 'auto',
                    color: theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB',
                    borderColor: theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB',
                    '&:hover': {
                      borderColor: theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB',
                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(37, 99, 235, 0.1)',
                    },
                    '&:disabled': {
                      color: theme.palette.mode === 'dark' ? '#6B7280' : '#9CA3AF',
                      borderColor: theme.palette.mode === 'dark' ? '#6B7280' : '#9CA3AF',
                    }
                  }}
                >
                  Regenerate
                </Button>
              </Box>
            </Box>
          </MotionPaper>

          {/* Meals List */}
          <List>
            {mealsLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Loading your personalized meals...</Typography>
              </Box>
            ) : mealsError ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {mealsError}
                <Button onClick={regenerateMeals} sx={{ ml: 2 }}>
                  Retry
                </Button>
              </Alert>
            ) : todaysMeals.length === 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4 }}>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                  No meals generated yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
                  Click the "Regenerate" button above to generate your personalized meal plan based on your preferences and goals.
                </Typography>
              </Box>
            ) : (
              todaysMeals.map((meal, index) => (
                <MotionListItem
                  key={index}
                  variants={itemVariants}
                  sx={{
                    mb: 2,
                    p: 0,
                    borderRadius: 2,
                    overflow: 'hidden',
                    background: theme.palette.mode === 'dark'
                      ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                      : 'white',
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 8px 32px rgba(0,0,0,0.4)'
                      : '0 8px 32px rgba(0,0,0,0.1)',
                    border: theme.palette.mode === 'dark'
                      ? '1px solid rgba(255,255,255,0.1)'
                      : 'none'
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: meal.completed
                              ? theme.palette.success.main
                              : theme.palette.grey[500]
                          }}
                        >
                          <RestaurantIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6">{meal.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {meal.time}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                          label={`${meal.calories} cal`}
                          color={meal.completed ? 'success' : 'default'}
                          sx={{ fontWeight: 'bold' }}
                        />
                        <IconButton
                          onClick={() => handleMealComplete(index, meal)}
                          color={meal.completed ? 'success' : 'default'}
                        >
                          <CheckCircleIcon />
                        </IconButton>
                        <IconButton onClick={() => setExpandedMeal(expandedMeal === index ? null : index)}>
                          {expandedMeal === index ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                    </Box>

                    <Collapse in={expandedMeal === index}>
                      <Box sx={{ pl: 7 }}>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary', mb: 2 }}>
                          Ingredients:
                        </Typography>
                        <List dense>
                          {meal.items.map((ingredient: string, idx: number) => (
                            <ListItem key={idx}>
                              <ListItemIcon>
                                <LocalDiningIcon fontSize="small" />
                              </ListItemIcon>
                              <ListItemText primary={ingredient} />
                            </ListItem>
                          ))}
                        </List>

                        <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary', mt: 2, mb: 2 }}>
                          Nutrition:
                        </Typography>
                        <Grid container spacing={2}>
                          {[
                            { label: 'Protein', value: meal.macros.protein, unit: 'g' },
                            { label: 'Carbs', value: meal.macros.carbs, unit: 'g' },
                            { label: 'Fat', value: meal.macros.fat, unit: 'g' }
                          ].map((nutrient, idx) => (
                            <Grid item xs={4} key={idx}>
                              <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h6">
                                  {nutrient.value}{nutrient.unit}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {nutrient.label}
                                </Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    </Collapse>
                  </CardContent>
                </MotionListItem>
              ))
            )}
          </List>
        </Grid>

        {/* Shopping List Section */}
        <Grid item xs={12} md={4}>
          <MotionPaper
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            sx={{
              p: 3,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(31,41,55,0.95) 0%, rgba(17,24,39,0.95) 100%)'
                : 'white',
              borderRadius: 2,
              boxShadow: theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.4)'
                : '0 8px 32px rgba(0,0,0,0.1)',
              border: theme.palette.mode === 'dark'
                ? '1px solid rgba(255,255,255,0.1)'
                : 'none'
            }}
          >
            <Typography variant="h6" gutterBottom>Shopping List</Typography>
            <List dense>
              {todaysMeals.flatMap(meal => meal.items).filter((item, index, arr) => arr.indexOf(item) === index).map((item, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <LocalDiningIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={item} />
                </ListItem>
              ))}
            </List>
            <Button
              variant="contained"
              fullWidth
              onClick={findNearbyStores}
              startIcon={<LocalGroceryStoreIcon />}
              sx={{ mt: 2 }}
            >
              Find Nearby Stores
            </Button>

            {mapError && (
              <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                {mapError}
              </Typography>
            )}
          </MotionPaper>
        </Grid>
      </Grid>

      {/* Nearby Stores Dialog */}
      <Dialog
        open={shoppingListOpen}
        onClose={() => setShoppingListOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Nearby Grocery Stores</DialogTitle>
        <DialogContent>
          {nearbyStores.length > 0 ? (
            <List>
              {nearbyStores.map((store, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <LocalGroceryStoreIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={store.name}
                    secondary={`${store.distance} km away • ${store.address}`}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<DirectionsIcon />}
                    onClick={() => window.open(store.directions, '_blank')}
                  >
                    Directions
                  </Button>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography>No stores found nearby.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShoppingListOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>

  );
}  