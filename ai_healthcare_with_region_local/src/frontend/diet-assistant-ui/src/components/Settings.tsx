import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  MenuItem,
  Chip,
  OutlinedInput,
  FormHelperText,
  Typography,
  Paper,
  Grid,
  Alert,
  Snackbar,
} from '@mui/material';
import { useUser } from '../contexts/UserContext';

const ACTIVITY_LEVELS = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'];
const DIETARY_RESTRICTIONS = ['Vegan', 'Vegetarian', 'Gluten-Free', 'Lactose-Free'];
const HEALTH_CONDITIONS = ['Diabetes', 'High Cholesterol', 'None'];
const REGIONS = ['North', 'South', 'East', 'West', 'Central', 'Other'];
const COUNTRIES = ['India', 'USA', 'UK', 'Other'];

const CUISINE_MAPPING: Record<string, Record<string, string[]>> = {
  India: {
    North: ['Punjabi', 'Kashmiri', 'Rajasthani', 'Uttar Pradesh'],
    South: ['Kerala', 'Tamil', 'Karnataka', 'Andhra Pradesh'],
    East: ['Bengali', 'Assamese', 'Odia', 'Bihari'],
    West: ['Maharashtrian', 'Gujarati', 'Goan', 'Rajasthani'],
    Central: ['Madhya Pradesh', 'Chhattisgarh', 'Uttar Pradesh'],
    Other: ['Indian']
  },
  USA: {
    North: ['American', 'Canadian', 'New England'],
    South: ['Southern American', 'Tex-Mex', 'Cajun'],
    East: ['Northeastern American', 'Mid-Atlantic'],
    West: ['California', 'Southwestern', 'Pacific Northwest'],
    Central: ['Midwestern', 'Heartland'],
    Other: ['American']
  },
  UK: {
    North: ['Northern English', 'Scottish', 'Welsh'],
    South: ['Southern English', 'Cornish'],
    East: ['East Anglian'],
    West: ['West Country', 'Welsh'],
    Central: ['Midlands'],
    Other: ['British']
  },
  Other: {
    North: ['European', 'Scandinavian'],
    South: ['Mediterranean', 'African'],
    East: ['Asian', 'Middle Eastern'],
    West: ['American', 'Latin American'],
    Central: ['European', 'International'],
    Other: ['International']
  }
};

function Settings() {
  const { user, updateUserData, getUserData } = useUser();
  const [formData, setFormData] = useState<{
    age: string;
    gender: string;
    weight: string;
    height: string;
    activity_level: string;
    dietary_restrictions: string[];
    health_conditions: string[];
    city: string;
    pincode: string;
    region: string;
    country: string;
    preferred_cuisine: string;
    current_mood: string;
    calorieGoal: string;
    proteinGoal: string;
    carbsGoal: string;
    fatGoal: string;
  }>({
    age: '',
    gender: '',
    weight: '',
    height: '',
    activity_level: '',
    dietary_restrictions: [],
    health_conditions: [],
    city: '',
    pincode: '',
    region: '',
    country: '',
    preferred_cuisine: '',
    current_mood: '',
    calorieGoal: '',
    proteinGoal: '',
    carbsGoal: '',
    fatGoal: '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    const userData = getUserData();
    if (userData) {
      setFormData({
        age: userData.age?.toString() || '',
        gender: userData.gender || '',
        weight: userData.weight?.toString() || '',
        height: userData.height?.toString() || '',
        activity_level: userData.activity_level || '',
        dietary_restrictions: userData.dietary_restrictions || [],
        health_conditions: userData.health_conditions || [],
        city: userData.city || '',
        pincode: userData.pincode || '',
        region: userData.region || '',
        country: userData.country || '',
        preferred_cuisine: userData.preferred_cuisine || '',
        current_mood: userData.current_mood || '',
        calorieGoal: userData.calorieGoal?.toString() || '',
        proteinGoal: userData.proteinGoal?.toString() || '',
        carbsGoal: userData.carbsGoal?.toString() || '',
        fatGoal: userData.fatGoal?.toString() || '',
      });
    }
  }, [user, getUserData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement> | { target: { name: string; value: string } }) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };

      // Reset preferred_cuisine if country or region changes
      if (name === 'country' || name === 'region') {
        newData.preferred_cuisine = '';
      }

      return newData;
    });
  };

  const handleMultiSelect = (e: SelectChangeEvent<string[]>, field: string) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      [field]: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateUserData({
        ...formData,
        age: parseInt(formData.age),
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        pincode: formData.pincode || '',
        calorieGoal: parseFloat(formData.calorieGoal),
        proteinGoal: parseFloat(formData.proteinGoal),
        carbsGoal: parseFloat(formData.carbsGoal),
        fatGoal: parseFloat(formData.fatGoal),
      });
      setSnackbar({ open: true, message: 'Settings updated successfully!', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'Failed to update settings.', severity: 'error' });
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setSnackbar({ open: true, message: 'New passwords do not match.', severity: 'error' });
      return;
    }
    // Mock password change - in real app, call API
    setSnackbar({ open: true, message: 'Password changed successfully!', severity: 'success' });
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Personal Information
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Age" name="age" type="number"
                value={formData.age} onChange={handleChange}
                inputProps={{ min: 0, max: 120 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select name="gender" value={formData.gender} onChange={handleChange} label="Gender">
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Weight (kg)" name="weight" type="number"
                value={formData.weight} onChange={handleChange}
                inputProps={{ min: 0, step: 0.1 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Height (cm)" name="height" type="number"
                value={formData.height} onChange={handleChange}
                inputProps={{ min: 0, step: 0.1 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Country</InputLabel>
                <Select name="country" value={formData.country} onChange={handleChange} label="Country">
                  {COUNTRIES.map(country => (
                    <MenuItem key={country} value={country}>{country}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="City" name="city" type="text"
                value={formData.city} onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Pincode" name="pincode" type="text"
                value={formData.pincode} onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Region</InputLabel>
                <Select name="region" value={formData.region} onChange={handleChange} label="Region">
                  {REGIONS.map(region => (
                    <MenuItem key={region} value={region}>{region}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Activity Level</InputLabel>
                <Select
                  name="activity_level"
                  value={formData.activity_level}
                  onChange={handleChange}
                  label="Activity Level"
                >
                  {ACTIVITY_LEVELS.map(level => (
                    <MenuItem key={level} value={level}>{level}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Dietary Restrictions</InputLabel>
                <Select
                  multiple
                  name="dietary_restrictions"
                  value={formData.dietary_restrictions}
                  onChange={(e) => handleMultiSelect(e, 'dietary_restrictions')}
                  input={<OutlinedInput label="Dietary Restrictions" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => <Chip key={value} label={value} />)}
                    </Box>
                  )}
                >
                  {DIETARY_RESTRICTIONS.map(restriction => (
                    <MenuItem key={restriction} value={restriction}>{restriction}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Health Conditions</InputLabel>
                <Select
                  multiple
                  name="health_conditions"
                  value={formData.health_conditions}
                  onChange={(e) => handleMultiSelect(e, 'health_conditions')}
                  input={<OutlinedInput label="Health Conditions" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => <Chip key={value} label={value} />)}
                    </Box>
                  )}
                >
                  {HEALTH_CONDITIONS.map(condition => (
                    <MenuItem key={condition} value={condition}>{condition}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Preferred Cuisine</InputLabel>
                <Select
                  name="preferred_cuisine"
                  value={formData.preferred_cuisine}
                  onChange={handleChange}
                  label="Preferred Cuisine"
                >
                  {formData.country && formData.region && CUISINE_MAPPING[formData.country]?.[formData.region] ? (
                    CUISINE_MAPPING[formData.country][formData.region].map(cuisine => (
                      <MenuItem key={cuisine} value={cuisine}>{cuisine}</MenuItem>
                    ))
                  ) : (
                    <MenuItem value="">
                      <em>Please select country and region first</em>
                    </MenuItem>
                  )}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Current Mood" name="current_mood" type="text"
                value={formData.current_mood} onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Calorie Goal" name="calorieGoal" type="number"
                value={formData.calorieGoal} onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Protein Goal (g)" name="proteinGoal" type="number"
                value={formData.proteinGoal} onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Carbs Goal (g)" name="carbsGoal" type="number"
                value={formData.carbsGoal} onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth label="Fat Goal (g)" name="fatGoal" type="number"
                value={formData.fatGoal} onChange={handleChange}
                inputProps={{ min: 0 }}
              />
            </Grid>
          </Grid>
          <Button type="submit" variant="contained" color="primary" sx={{ mt: 3 }}>
            Save Changes
          </Button>
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Change Password
        </Typography>
        <Box component="form" onSubmit={handlePasswordSubmit}>
          <TextField
            fullWidth label="Current Password" name="currentPassword" type="password"
            value={passwordData.currentPassword} onChange={handlePasswordChange} sx={{ mb: 2 }}
          />
          <TextField
            fullWidth label="New Password" name="newPassword" type="password"
            value={passwordData.newPassword} onChange={handlePasswordChange} sx={{ mb: 2 }}
          />
          <TextField
            fullWidth label="Confirm New Password" name="confirmPassword" type="password"
            value={passwordData.confirmPassword} onChange={handlePasswordChange} sx={{ mb: 2 }}
          />
          <Button type="submit" variant="contained" color="secondary">
            Change Password
          </Button>
        </Box>
      </Paper>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Settings;
