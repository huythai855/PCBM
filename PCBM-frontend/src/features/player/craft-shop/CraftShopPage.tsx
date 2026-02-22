import { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Button,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Construction, CheckCircle } from '@mui/icons-material';
import { craftShopApi } from './api/craftShopApi';
import { profileApi } from '../api/profileApi';
import { useCountdown } from '@/shared/hooks/useCountdown';
import { formatNumber } from '@/shared/utils/formatters';
import toast from 'react-hot-toast';

const CountdownTimer = ({ finishesAt }: { finishesAt: string }) => {
  const { hours, minutes, seconds, isExpired } = useCountdown(finishesAt);

  if (isExpired) {
    return <Chip label="Sẵn sàng!" color="success" />;
  }

  return (
    <Typography variant="body2" color="text.secondary">
      {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
    </Typography>
  );
};

export const CraftShopPage = () => {
  const [tab, setTab] = useState(0);
  const [itemGroups, setItemGroups] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [userCoin, setUserCoin] = useState<number>(0);

  useEffect(() => {
    loadCraftShopData();
    
    // Auto-refresh orders every 2 seconds to update progress/countdown
    const interval = setInterval(() => {
      if (tab === 1 && orders.length > 0) {
        // Only reload orders if on "My Orders" tab and have orders
        craftShopApi.getMyOrders().then(data => {
          setOrders(data.orders || []);
        }).catch(err => {
          console.error('Failed to refresh orders:', err);
        });
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [tab, orders.length]);

  const loadCraftShopData = async () => {
    setLoading(true);
    try {
      console.log('🔨 Loading craft shop data from backend...');
      // Load item groups (for crafting options)
      const groupsData = await craftShopApi.getItemGroups();
      console.log('📦 Item groups received:', groupsData);
      setItemGroups(groupsData.itemGroups || []);
      
      // Load user profile to get coin balance
      const profileData = await profileApi.getMyProfile();
      setUserCoin(profileData.coin || 0);
      
      // Load user's active orders
      const ordersData = await craftShopApi.getMyOrders();
      console.log('📋 Orders received:', ordersData);
      setOrders(ordersData.orders || []);
    } catch (error) {
      console.error('❌ Failed to load craft shop:', error);
      toast.error('Không thể tải dữ liệu tiệm thủ công!');
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = (group: any) => {
    setSelectedGroup(group);
    setConfirmDialogOpen(true);
  };

  const confirmOrder = async () => {
    if (!selectedGroup) return;
    
    try {
      console.log('🔨 Creating craft order:', selectedGroup.id);
      const result = await craftShopApi.createOrder({
        itemGroupId: selectedGroup.id,
        quantity: 1,
      });
      console.log('✅ Order created:', result);
      toast.success(`Đã đặt làm ${selectedGroup.name}! Vui lòng chờ...`);
      setConfirmDialogOpen(false);
      setSelectedGroup(null);
      
      // Switch to "My Orders" tab and reload data
      setTab(1);
      await loadCraftShopData();
    } catch (error: any) {
      console.error('❌ Order failed:', error);
      toast.error(error.response?.data?.detail?.message || 'Đặt hàng thất bại!');
    }
  };

  const handleCollect = async (order: any) => {
    try {
      console.log('📦 Collecting order:', order.orderId);
      const result = await craftShopApi.collectOrder(order.orderId);
      console.log('✅ Order collected:', result);
      toast.success(`Đã nhận hàng từ ${order.itemGroupName}!`);
      loadCraftShopData(); // Reload data
    } catch (error: any) {
      console.error('❌ Collect failed:', error);
      toast.error(error.response?.data?.detail || 'Nhận hàng thất bại!');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Tiệm Thủ Công
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, newValue) => setTab(newValue)}>
          <Tab label="Đặt Làm Mới" />
          <Tab label={`Đơn Hàng Của Tôi (${orders.length})`} />
        </Tabs>
      </Paper>

      {/* Tab 1: Order New */}
      {tab === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item Group</TableCell>
                <TableCell align="right">Cost</TableCell>
                <TableCell align="right">Duration</TableCell>
                <TableCell>Drop Rates</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {itemGroups.map((group) => (
                <TableRow key={group.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Construction color="action" />
                      <Typography>{group.name}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight="bold">{formatNumber(group.craftCost || group.cost || 0)}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    {group.craftDuration || group.duration || 0}s
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Chip label="Common 70%" size="small" sx={{ bgcolor: '#9E9E9E', color: 'white' }} />
                      <Chip label="Rare 25%" size="small" sx={{ bgcolor: '#2196F3', color: 'white' }} />
                      <Chip label="Epic 5%" size="small" sx={{ bgcolor: '#9C27B0', color: 'white' }} />
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleOrder(group)}
                    >
                      Đặt Làm
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab 2: My Orders */}
      {tab === 1 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item Group</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Progress</TableCell>
                <TableCell>Time Left</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    Chưa có đơn hàng
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  // Status: 'PROCESSING' = đang làm, 'COLLECTED' = đã nhận
                  // Check if order is done by comparing time
                  const now = new Date();
                  const finish = new Date(order.finishesAt);
                  const isTimeUp = now >= finish;
                  const isDone = isTimeUp && order.status === 'PROCESSING';
                  
                  // Calculate progress based on time
                  const start = new Date(order.startsAt);
                  const totalTime = finish.getTime() - start.getTime();
                  const elapsed = now.getTime() - start.getTime();
                  const progress = (order.status === 'COLLECTED' || isDone) ? 100 : Math.min(100, Math.max(0, (elapsed / totalTime) * 100));

                  return (
                    <TableRow key={order.orderId} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Construction color="action" />
                          <Typography>{order.itemGroupName}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={order.status === 'COLLECTED' ? 'Đã nhận' : (isDone ? 'Sẵn sàng' : 'Đang làm')}
                          color={order.status === 'COLLECTED' ? 'default' : (isDone ? 'success' : 'warning')}
                          size="small"
                          icon={order.status === 'COLLECTED' ? <CheckCircle /> : (isDone ? <CheckCircle /> : <Construction />)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 150 }}>
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{ flexGrow: 1 }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {Math.round(progress)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {(order.status === 'COLLECTED' || isDone) ? (
                          <Chip label="Hoàn thành" color="success" size="small" />
                        ) : (
                          <CountdownTimer finishesAt={order.finishesAt} />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {order.status === 'COLLECTED' ? (
                          <Button variant="outlined" size="small" disabled>
                            Đã nhận
                          </Button>
                        ) : isDone ? (
                          <Button
                            variant="contained"
                            color="success"
                            size="small"
                            onClick={() => handleCollect(order)}
                          >
                            Nhận Hàng
                          </Button>
                        ) : (
                          <Button variant="outlined" size="small" disabled>
                            Chờ...
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Confirm Order Dialog */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Xác nhận đặt làm</DialogTitle>
        <DialogContent>
          {selectedGroup && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                <strong>Sản phẩm:</strong> {selectedGroup.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Thời gian:</strong> {selectedGroup.craftDuration || selectedGroup.duration}s
              </Typography>
              <Box sx={{ my: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Số tiền hiện tại:
                </Typography>
                <Typography variant="h6" color="primary" gutterBottom>
                  {formatNumber(userCoin)} coin
                </Typography>
                
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Tiền cần trả:
                </Typography>
                <Typography variant="h6" color="error" gutterBottom>
                  -{formatNumber(selectedGroup.craftCost || selectedGroup.cost || 0)} coin
                </Typography>
                
                <Box sx={{ borderTop: '2px solid #ddd', pt: 2, mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Số tiền sau khi đặt:
                  </Typography>
                  <Typography 
                    variant="h5" 
                    color={userCoin >= (selectedGroup.craftCost || selectedGroup.cost || 0) ? 'success.main' : 'error.main'}
                    fontWeight="bold"
                  >
                    {formatNumber(userCoin - (selectedGroup.craftCost || selectedGroup.cost || 0))} coin
                  </Typography>
                </Box>
              </Box>
              
              {userCoin < (selectedGroup.craftCost || selectedGroup.cost || 0) && (
                <Typography variant="body2" color="error" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box component="span">⚠️</Box>
                  <Box component="span">Số dư không đủ!</Box>
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>Hủy</Button>
          <Button 
            variant="contained" 
            onClick={confirmOrder}
            disabled={!selectedGroup || userCoin < (selectedGroup?.craftCost || selectedGroup?.cost || 0)}
          >
            Xác nhận đặt làm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

