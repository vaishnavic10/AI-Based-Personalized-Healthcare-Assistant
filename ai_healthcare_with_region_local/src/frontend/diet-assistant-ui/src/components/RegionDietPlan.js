import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Chip, List, ListItem, CircularProgress } from '@mui/material';
import axios from 'axios';

const RegionDietPlan = () => {
  const [dietData, setDietData] = useState(null);

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await axios.post('/api/diet', {
          city: 'Delhi',
          region: 'North',
          country: 'India',
          diet_type: 'omnivore',
          target_calories: 2000,
          protein_goal: 150,
          carbs_goal: 250,
          fat_goal: 70
        }, { withCredentials: true });
        setDietData(res.data);
      } catch (error) {
        console.error('Error fetching diet plan:', error);
        // Set fallback data
        setDietData({
          region: 'North',
          region_diet: 'North Indian',
          personalized_plan: [
            { title: 'Breakfast: Paratha with Yogurt', nutrients: { calories: 450 } },
            { title: 'Lunch: Dal Makhani with Rice', nutrients: { calories: 650 } },
            { title: 'Dinner: Vegetable Curry with Roti', nutrients: { calories: 550 } }
          ]
        });
      }
    };
    fetchPlan();
  }, []);

  if (!dietData) return <CircularProgress sx={{ mt: 5 }} />;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
        Personalized Diet Plan
      </Typography>

      <Paper sx={{ p: 3, borderRadius: '16px', mb: 3 }}>
        <Typography variant="h6">Region: {dietData.region}</Typography>
        <Typography variant="body1">
          Region Diet: {dietData.region_diet}
        </Typography>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: '16px' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Recommended Meals:</Typography>
        <List>
          {dietData.personalized_plan && dietData.personalized_plan.length > 0 ? (
            dietData.personalized_plan.map((meal, i) => (
              <ListItem key={i}>
                🍽️ {meal.title} - {meal.nutrients ? `${meal.nutrients.calories} cal` : ''}
              </ListItem>
            ))
          ) : (
            <ListItem>No meals available</ListItem>
          )}
        </List>
      </Paper>
    </Box>
  );
};

export default RegionDietPlan;
