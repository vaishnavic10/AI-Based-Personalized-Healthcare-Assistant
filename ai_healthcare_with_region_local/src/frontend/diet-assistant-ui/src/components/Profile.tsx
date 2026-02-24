import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Tooltip,
  Badge,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Edit as EditIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  FitnessCenter as FitnessIcon,
  Restaurant as RestaurantIcon,
  EmojiEvents as TrophyIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  PhotoCamera as CameraIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  AccountCircle as AccountIcon,
  Settings as SettingsIcon,
  History as HistoryIcon,
  Bookmark as BookmarkIcon,
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { UserProfile, Achievement } from '../types/user';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function Profile() {
  const { user, getUserData, updateUserData } = useUser();
  const [tabValue, setTabValue] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editData, setEditData] = useState({
    displayName: '',
    email: '',
  });

  // Mock profile data - in a real app, this would come from an API
  const [profileData] = useState<UserProfile>({
    id: user?.uid || '1',
    username: user?.email?.split('@')[0] || 'user',
    email: user?.email || '',
    displayName: user?.displayName || 'User',
    avatar: user?.photoURL || undefined,
    preferences: {
      theme: 'light',
      notifications: true,
      emailUpdates: true,
    },
    stats: {
      daysActive: 45,
      plansCreated: 12,
      streakDays: 7,
      achievements: [
        {
          id: '1',
          title: 'First Steps',
          description: 'Completed your first diet plan',
          icon: '🏃',
          unlockedAt: '2024-01-15',
          progress: 1,
          total: 1,
          category: 'milestone',
          rarity: 'common',
        },
        {
          id: '2',
          title: 'Consistency King',
          description: '7 day streak achieved',
          icon: '👑',
          unlockedAt: '2024-01-20',
          progress: 7,
          total: 7,
          category: 'consistency',
          rarity: 'rare',
        },
        {
          id: '3',
          title: 'Nutrition Expert',
          description: 'Tracked nutrition for 30 days',
          icon: '🥗',
          progress: 25,
          total: 30,
          category: 'nutrition',
          rarity: 'epic',
        },
      ],
      totalPoints: 1250,
      level: 5,
    },
    dietHistory: [
      {
        date: '2024-01-22',
        planId: 'plan_001',
        completedMeals: 3,
        caloriesConsumed: 1850,
        proteinConsumed: 95,
        rating: 4,
      },
      {
        date: '2024-01-21',
        planId: 'plan_001',
        completedMeals: 3,
        caloriesConsumed: 1720,
        proteinConsumed: 88,
        rating: 5,
      },
      {
        date: '2024-01-20',
        planId: 'plan_002',
        completedMeals: 2,
        caloriesConsumed: 1450,
        proteinConsumed: 75,
        rating: 3,
      },
    ],
    savedPlans: [
      {
        id: 'plan_001',
        name: 'High Protein Plan',
        createdAt: '2024-01-10',
        lastUsed: '2024-01-22',
        rating: 4.5,
      },
      {
        id: 'plan_002',
        name: 'Weight Loss Focus',
        createdAt: '2024-01-05',
        lastUsed: '2024-01-20',
        rating: 4.0,
      },
    ],
  });

  const userData = getUserData();

  useEffect(() => {
    if (user) {
      setEditData({
        displayName: user.displayName || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleEditProfile = () => {
    setEditDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    // In a real app, this would update the user profile via API
    setEditDialogOpen(false);
  };

  const handleCancelEdit = () => {
    setEditDialogOpen(false);
    setEditData({
      displayName: user?.displayName || '',
      email: user?.email || '',
    });
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'default';
      case 'rare': return 'primary';
      case 'epic': return 'secondary';
      case 'legendary': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4 }}>
      {/* Profile Header */}
      <Paper sx={{ p: 4, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <Tooltip title="Change Profile Picture">
                  <IconButton
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                      width: 32,
                      height: 32,
                    }}
                    size="small"
                  >
                    <CameraIcon sx={{ fontSize: 16, color: 'white' }} />
                  </IconButton>
                </Tooltip>
              }
            >
              <Avatar
                src={user?.photoURL || undefined}
                sx={{
                  width: 120,
                  height: 120,
                  border: '4px solid white',
                  boxShadow: 3,
                }}
              >
                <AccountIcon sx={{ fontSize: 60 }} />
              </Avatar>
            </Badge>
          </Grid>
          <Grid item xs>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              {user?.displayName || 'User'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <EmailIcon />
              <Typography variant="h6">{user?.email}</Typography>
            </Box>
            {userData && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LocationIcon />
                <Typography variant="body1">
                  {userData.city}, {userData.region}, {userData.country}
                </Typography>
              </Box>
            )}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Chip
                label={`Level ${profileData.stats.level}`}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                }}
              />
              <Chip
                label={`${profileData.stats.totalPoints} Points`}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                }}
              />
              <Chip
                label={`${profileData.stats.streakDays} Day Streak`}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600,
                }}
              />
            </Box>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={handleEditProfile}
              sx={{
                bgcolor: 'rgba(255,255,255,0.2)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                border: '1px solid rgba(255,255,255,0.3)',
              }}
            >
              Edit Profile
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <CalendarIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {profileData.stats.daysActive}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Days Active
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <RestaurantIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {profileData.stats.plansCreated}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Plans Created
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrophyIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {profileData.stats.achievements.filter(a => a.unlockedAt).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Achievements
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUpIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {profileData.stats.streakDays}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Current Streak
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Overview" />
          <Tab label="Achievements" />
          <Tab label="Activity History" />
          <Tab label="Saved Plans" />
        </Tabs>

        {/* Overview Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              {userData && (
                <List>
                  <ListItem>
                    <ListItemText primary="Age" secondary={`${userData.age} years`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Gender" secondary={userData.gender} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Weight" secondary={`${userData.weight} kg`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Height" secondary={`${userData.height} cm`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Activity Level" secondary={userData.activity_level} />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Dietary Restrictions"
                      secondary={userData.dietary_restrictions.join(', ') || 'None'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Health Conditions"
                      secondary={userData.health_conditions.join(', ') || 'None'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Preferred Cuisine" secondary={userData.preferred_cuisine} />
                  </ListItem>
                </List>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Nutrition Goals
              </Typography>
              {userData && (
                <List>
                  <ListItem>
                    <ListItemText primary="Daily Calories" secondary={`${userData.calorieGoal} kcal`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Protein Goal" secondary={`${userData.proteinGoal}g`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Carbs Goal" secondary={`${userData.carbsGoal}g`} />
                  </ListItem>
                  <ListItem>
                    <ListItemText primary="Fat Goal" secondary={`${userData.fatGoal}g`} />
                  </ListItem>
                </List>
              )}
            </Grid>
          </Grid>
        </TabPanel>

        {/* Achievements Tab */}
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            Your Achievements
          </Typography>
          <Grid container spacing={2}>
            {profileData.stats.achievements.map((achievement) => (
              <Grid item xs={12} sm={6} md={4} key={achievement.id}>
                <Card
                  sx={{
                    opacity: achievement.unlockedAt ? 1 : 0.6,
                    border: achievement.unlockedAt ? '2px solid' : '1px solid',
                    borderColor: achievement.unlockedAt ? 'primary.main' : 'grey.300',
                  }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography variant="h1" sx={{ mb: 1 }}>
                      {achievement.icon}
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {achievement.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {achievement.description}
                    </Typography>
                    {achievement.unlockedAt ? (
                      <Chip
                        label="Unlocked"
                        color={getRarityColor(achievement.rarity)}
                        size="small"
                      />
                    ) : (
                      <Box sx={{ width: '100%', mt: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(achievement.progress / achievement.total) * 100}
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="caption">
                          {achievement.progress}/{achievement.total}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Activity History Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            Recent Activity
          </Typography>
          <List>
            {profileData.dietHistory.map((entry, index) => (
              <React.Fragment key={entry.date}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <HistoryIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${entry.date} - Plan ${entry.planId}`}
                    secondary={
                      <Box>
                        <Typography variant="body2">
                          Completed {entry.completedMeals}/3 meals • {entry.caloriesConsumed} kcal • {entry.proteinConsumed}g protein
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          {[...Array(5)].map((_, i) => (
                            <StarIcon
                              key={i}
                              sx={{
                                fontSize: 16,
                                color: i < entry.rating ? 'warning.main' : 'grey.300'
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
                {index < profileData.dietHistory.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </TabPanel>

        {/* Saved Plans Tab */}
        <TabPanel value={tabValue} index={3}>
          <Typography variant="h6" gutterBottom>
            Saved Diet Plans
          </Typography>
          <List>
            {profileData.savedPlans.map((plan, index) => (
              <React.Fragment key={plan.id}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'secondary.main' }}>
                      <BookmarkIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={plan.name}
                    secondary={
                      <Box>
                        <Typography variant="body2">
                          Created: {plan.createdAt} • Last used: {plan.lastUsed}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          {[...Array(5)].map((_, i) => (
                            <StarIcon
                              key={i}
                              sx={{
                                fontSize: 16,
                                color: i < Math.floor(plan.rating) ? 'warning.main' : 'grey.300'
                              }}
                            />
                          ))}
                          <Typography variant="caption" sx={{ ml: 1 }}>
                            {plan.rating}/5
                          </Typography>
                        </Box>
                      </Box>
                    }
                  />
                  <Button variant="outlined" size="small">
                    View Plan
                  </Button>
                </ListItem>
                {index < profileData.savedPlans.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </TabPanel>
      </Paper>

      {/* Edit Profile Dialog */}
      <Dialog open={editDialogOpen} onClose={handleCancelEdit} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Display Name"
            fullWidth
            variant="outlined"
            value={editData.displayName}
            onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            margin="dense"
            label="Email"
            fullWidth
            variant="outlined"
            value={editData.email}
            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelEdit} startIcon={<CancelIcon />}>
            Cancel
          </Button>
          <Button onClick={handleSaveProfile} variant="contained" startIcon={<SaveIcon />}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Profile;
