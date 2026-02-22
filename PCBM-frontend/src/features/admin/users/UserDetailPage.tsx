import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import { ArrowBack, Block, CheckCircle } from '@mui/icons-material';
import { usersApi } from './api/usersApi';
import { formatDate, formatNumber, getRarityColor, getRarityTextColor } from '@/shared/utils/formatters';
import toast from 'react-hot-toast';

export const UserDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banData, setBanData] = useState({ expiresAt: '', note: '' });

  useEffect(() => {
    if (id) {
      loadUser(id);
    }
  }, [id]);

  const loadUser = async (userId: string) => {
    setLoading(true);
    try {
      const data = await usersApi.getUserById(userId);
      setUser(data);
    } catch (error) {
      console.error('Failed to load user:', error);
      toast.error('Không thể tải thông tin user');
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async () => {
    if (!id) return;
    try {
      await usersApi.banUser(id, banData);
      toast.success('Cấm người chơi thành công!');
      setBanDialogOpen(false);
      loadUser(id);
    } catch (error) {
      toast.error('Có lỗi xảy ra!');
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>User not found</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/admin/users')} sx={{ mr: 2 }}>
          Back
        </Button>
        <Typography variant="h4">Chi tiết người chơi</Typography>
      </Box>

      {/* User Info */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Thông tin cơ bản
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Username
                </Typography>
                <Typography variant="body1">{user.username}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1">{user.email}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={user.status === 'active' ? 'Active' : 'Banned'}
                  color={user.status === 'active' ? 'success' : 'error'}
                  size="small"
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Registered At
                </Typography>
                <Typography variant="body1">{formatDate(user.registeredAt)}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Last Login
                </Typography>
                <Typography variant="body1">{formatDate(user.lastLoginAt)}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Game Stats
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Level
                </Typography>
                <Typography variant="h5">{user.level}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Coin
                </Typography>
                <Typography variant="h5">{formatNumber(user.coin)}</Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Net Worth
                </Typography>
                <Typography variant="h5">{formatNumber(user.netWorth)}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Last Login IPs */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Last Login IPs
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
              {user.lastLoginIps?.map((ip: string, index: number) => (
                <Chip key={index} label={ip} variant="outlined" size="small" />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Inventory */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Inventory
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
                  {user.inventory?.map((item: any) => (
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Actions
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              {user.status === 'active' ? (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<Block />}
                  onClick={() => setBanDialogOpen(true)}
                >
                  Ban User
                </Button>
              ) : (
                <Button variant="contained" color="success" startIcon={<CheckCircle />}>
                  Unban User
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Ban Dialog */}
      <Dialog open={banDialogOpen} onClose={() => setBanDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Ban User</DialogTitle>
        <DialogContent>
          <TextField
            label="Expires At"
            type="datetime-local"
            fullWidth
            margin="normal"
            value={banData.expiresAt}
            onChange={(e) => setBanData({ ...banData, expiresAt: e.target.value })}
            InputLabelProps={{ shrink: true }}
            helperText="Để trống nếu muốn ban vĩnh viễn"
          />
          <TextField
            label="Note"
            multiline
            rows={3}
            fullWidth
            margin="normal"
            value={banData.note}
            onChange={(e) => setBanData({ ...banData, note: e.target.value })}
            placeholder="Lý do ban user..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBanDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleBanUser}>
            Ban
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


