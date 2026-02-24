import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert,
  useTheme,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  HealthAndSafety as HealthIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
  Favorite as HeartIcon,
  LocalHospital as HospitalIcon,
  MonitorHeart as MonitorIcon,
} from '@mui/icons-material';
import { useUser } from '../contexts/UserContext';
import { API_BASE_URL } from '../config';
import { motion } from 'framer-motion';

const MotionPaper = motion(Paper);
const MotionBox = motion(Box);

interface HealthRiskData {
  overall_score: number;
  overall_risk_level: 'low' | 'moderate' | 'high';
  bmi: number;
  bmi_category: string;
  potential_conditions: string[];
  condition_details: {
    diabetes: { risk_score: number; risk_level: string; factors: string[] };
    hypertension: { risk_score: number; risk_level: string; factors: string[] };
    heart_disease: { risk_score: number; risk_level: string; factors: string[] };
  };
  recommendations: string[];
  last_updated: string;
}

export default function HealthRiskMeter() {
  const theme = useTheme();
  const { getUserData } = useUser();
  const [riskData, setRiskData] = useState<HealthRiskData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHealthRisk = async () => {
      try {
        const userData = getUserData();
        if (!userData) {
          setError('No user data available');
          return;
        }

        const response = await fetch(`${API_BASE_URL}/health-risk`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch health risk data');
        }

        const data = await response.json();
        setRiskData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchHealthRisk();
  }, [getUserData]);

  const getRiskColor = (score: number) => {
    if (score < 30) return '#4CAF50'; // Green
    if (score < 60) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low':
        return <CheckCircleIcon sx={{ color: '#4CAF50' }} />;
      case 'moderate':
        return <WarningIcon sx={{ color: '#FF9800' }} />;
      case 'high':
        return <HealthIcon sx={{ color: '#F44336' }} />;
      default:
        return <InfoIcon />;
    }
  };

  const getConditionIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'diabetes':
        return <MonitorIcon sx={{ color: '#FF9800' }} />;
      case 'hypertension':
        return <HeartIcon sx={{ color: '#F44336' }} />;
      case 'heart disease':
        return <HospitalIcon sx={{ color: '#E91E63' }} />;
      default:
        return <HealthIcon sx={{ color: '#2196F3' }} />;
    }
  };

  if (loading) {
    return (
      <MotionPaper
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 200,
        }}
      >
        <CircularProgress sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Calculating your health risk...
        </Typography>
      </MotionPaper>
    );
  }

  if (error) {
    return (
      <MotionPaper
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{ p: 3 }}
      >
        <Alert severity="error">
          Unable to load health risk data: {error}
        </Alert>
      </MotionPaper>
    );
  }

  if (!riskData) return null;

  return (
    <MotionPaper
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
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
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <HealthIcon sx={{ mr: 2, color: getRiskColor(riskData.overall_score) }} />
        <Typography
          variant="h6"
          sx={{
            color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
            fontSize: '1.25rem',
            fontWeight: 600,
          }}
        >
          Health Risk Assessment
        </Typography>
      </Box>

      {/* Overall Risk Score */}
      <Card sx={{ mb: 3, bgcolor: 'transparent', boxShadow: 'none' }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: getRiskColor(riskData.overall_score) }}>
              {riskData.overall_score}/100
            </Typography>
            <Chip
              icon={getRiskIcon(riskData.overall_risk_level)}
              label={riskData.overall_risk_level.toUpperCase()}
              sx={{
                bgcolor: getRiskColor(riskData.overall_score) + '20',
                color: getRiskColor(riskData.overall_score),
                fontWeight: 'bold',
              }}
            />
          </Box>
          <LinearProgress
            variant="determinate"
            value={riskData.overall_score}
            sx={{
              height: 12,
              borderRadius: 6,
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
              '& .MuiLinearProgress-bar': {
                bgcolor: getRiskColor(riskData.overall_score),
                borderRadius: 6,
              },
            }}
          />
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
            BMI: {riskData.bmi} ({riskData.bmi_category})
          </Typography>
        </CardContent>
      </Card>

      {/* Potential Conditions */}
      {riskData.potential_conditions.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
            Conditions to Monitor
          </Typography>
          <List dense>
            {riskData.potential_conditions.map((condition, index) => (
              <ListItem key={index} sx={{ px: 0 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {getConditionIcon(condition)}
                </ListItemIcon>
                <ListItemText
                  primary={condition}
                  sx={{
                    '& .MuiListItemText-primary': {
                      fontWeight: 500,
                      color: theme.palette.mode === 'dark' ? '#FFFFFF' : '#2D3748',
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {/* Recommendations */}
      {riskData.recommendations.length > 0 && (
        <Box>
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
            Health Recommendations
          </Typography>
          <List dense>
            {riskData.recommendations.map((recommendation, index) => (
              <ListItem key={index} sx={{ px: 0 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <CheckCircleIcon sx={{ color: '#4CAF50' }} />
                </ListItemIcon>
                <ListItemText
                  primary={recommendation}
                  sx={{
                    '& .MuiListItemText-primary': {
                      color: theme.palette.mode === 'dark' ? '#D1D5DB' : '#718096',
                      fontSize: '0.875rem',
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      <Divider sx={{ my: 2 }} />

      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', textAlign: 'center' }}>
        Last updated: {new Date(riskData.last_updated).toLocaleDateString()}
      </Typography>
    </MotionPaper>
  );
}
