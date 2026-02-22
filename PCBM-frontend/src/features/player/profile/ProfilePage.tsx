import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
} from '@mui/material';
import { TrendingUp, MonetizationOn, Stars, Inventory } from '@mui/icons-material';
import { profileApi } from '../api/profileApi';
import { formatDate, formatNumber, getRarityColor, getRarityTextColor } from '@/shared/utils/formatters';

export const ProfilePage = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await profileApi.getMyProfile();
      setProfile(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Profile not found</Typography>
      </Box>
    );
  }

  const levelProgress = 65; // Mock progress

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Hồ Sơ Cá Nhân
      </Typography>

      {/* Profile Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item>
            <Box
              sx={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 40,
                color: 'white',
                fontWeight: 'bold',
              }}
            >
              {profile.username.charAt(0).toUpperCase()}
            </Box>
          </Grid>
          <Grid item xs>
            <Typography variant="h5" gutterBottom>
              {profile.username}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {profile.email}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tham gia: {formatDate(profile.createdAt)}
            </Typography>
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2">Level {profile.level}</Typography>
              <Box sx={{ flexGrow: 1, maxWidth: 200 }}>
                <LinearProgress variant="determinate" value={levelProgress} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {levelProgress}%
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Level
                  </Typography>
                  <Typography variant="h4">{profile.level}</Typography>
                </Box>
                <TrendingUp sx={{ color: '#1976d2' }} fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Coin
                  </Typography>
                  <Typography variant="h4">{formatNumber(profile.coin)}</Typography>
                </Box>
                <MonetizationOn sx={{ color: '#ed6c02' }} fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Net Worth
                  </Typography>
                  <Typography variant="h4">{formatNumber(profile.netWorth)}</Typography>
                </Box>
                <Stars sx={{ color: '#2e7d32' }} fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Items
                  </Typography>
                  <Typography variant="h4">
                    {profile.inventory?.reduce((sum: number, item: any) => sum + item.quantity, 0) || 0}
                  </Typography>
                </Box>
                <Inventory sx={{ color: '#9c27b0' }} fontSize="large" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Inventory */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Kho Đồ (Inventory)
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>Rarity</TableCell>
                <TableCell align="right">Quantity</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {profile.inventory?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Chưa có vật phẩm
                  </TableCell>
                </TableRow>
              ) : (
                profile.inventory?.map((item: any) => (
                  <TableRow key={item.itemId}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={item.rarity}
                        size="small"
                        sx={{
                          bgcolor: getRarityColor(item.rarity),
                          color: getRarityTextColor(item.rarity),
                          border: '1px solid rgba(0,0,0,0.08)',
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">{item.quantity}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};


