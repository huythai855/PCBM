import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Handshake, CompareArrows, EmojiEvents } from '@mui/icons-material';
import { getRarityColor, getRarityTextColor } from '@/shared/utils/formatters';
import { merchantApi } from './api/merchantApi';
import { profileApi } from '../api/profileApi';
import toast from 'react-hot-toast';

export const MerchantPage = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [tradeDialogOpen, setTradeDialogOpen] = useState(false);
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [tradeResult, setTradeResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Mock possible rewards for display
  const possibleRewards = [
    { name: 'Nón Huế', rarity: 'common', probability: 40 },
    { name: 'Áo Dài Huế', rarity: 'rare', probability: 25 },
    { name: 'Gốm Bát Tràng', rarity: 'rare', probability: 20 },
    { name: 'Tranh Đông Hồ', rarity: 'epic', probability: 10 },
    { name: 'Coin', rarity: 'common', probability: 5, amount: '5000-10000' },
  ];

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    setLoading(true);
    try {
      console.log('🎒 Loading inventory from backend...');
      const profile = await profileApi.getMyProfile();
      console.log('📦 Inventory received:', profile.inventory);
      setInventory(profile.inventory || []);
    } catch (error) {
      console.error('❌ Failed to load inventory:', error);
      toast.error('Không thể tải inventory!');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectItem = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, itemId]);
    } else {
      setSelectedItems(selectedItems.filter((id) => id !== itemId));
    }
  };

  const handleTrade = () => {
    if (selectedItems.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 vật phẩm!');
      return;
    }
    setTradeDialogOpen(true);
  };

  const confirmTrade = async () => {
    try {
      console.log('🔄 Trading items:', selectedItems);
      const result = await merchantApi.createTrade({
        itemsGive: selectedItems.map(id => ({ itemId: id, quantity: 1 })),
      });
      console.log('✅ Trade result:', result);
      
      const itemsGiven = inventory.filter((item) => selectedItems.includes(item.itemId || item.id));
      
      setTradeResult({
        itemsGiven,
        itemsReceived: result.itemsReceived || [
          {
            name: result.itemReceived?.name || 'Mystery Item',
            rarity: result.itemReceived?.rarity || 'common',
            quantity: result.itemReceived?.quantity || 1,
          },
        ],
      });

      setTradeDialogOpen(false);
      setResultDialogOpen(true);
      setSelectedItems([]);
      loadInventory(); // Reload inventory
    } catch (error: any) {
      console.error('❌ Trade failed:', error);
      toast.error(error.response?.data?.detail || 'Trao đổi thất bại!');
      setTradeDialogOpen(false);
    }
  };

  const getSelectedItemsInfo = () => {
    return inventory.filter((item) => selectedItems.includes(item.itemId || item.id));
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Đang tải inventory...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Handshake fontSize="large" color="primary" />
        <Box>
          <Typography variant="h4">
            Thương Nhân Lạ
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Trao đổi vật phẩm của bạn để nhận vật phẩm ngẫu nhiên
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Left Panel: Your Items */}
        <Grid item xs={12} md={6}>
          <Paper 
            sx={{ 
              p: 3,
              bgcolor: '#F0FDF4',
              border: '2px solid #D1FAE5',
            }}
          >
            <Typography variant="h6" sx={{ color: '#047857', fontWeight: 700 }} gutterBottom>
              Đồ của bạn
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Chọn các vật phẩm bạn muốn trao đổi
            </Typography>

            {inventory.length === 0 ? (
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                Bạn chưa có vật phẩm nào
              </Typography>
            ) : (
              <Grid container spacing={2}>
                {inventory.map((item) => {
                  const itemId = item.itemId || item.id;
                  const itemName = item.name || item.itemName || 'Unknown';
                  const itemRarity = item.rarity || 'common';
                  const itemQuantity = item.quantity || 1;
                  
                  return (
                    <Grid item xs={12} sm={6} key={itemId}>
                      <Card
                        variant="outlined"
                        sx={{
                          border: selectedItems.includes(itemId) ? 2 : 1,
                          borderColor: selectedItems.includes(itemId)
                            ? 'primary.main'
                            : 'divider',
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Checkbox
                              checked={selectedItems.includes(itemId)}
                              onChange={(e) => handleSelectItem(itemId, e.target.checked)}
                            />
                            <Typography variant="body1" sx={{ flexGrow: 1 }}>
                              {itemName}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1 }}>
                            <Chip
                              label={itemRarity}
                              size="small"
                              sx={{
                                bgcolor: getRarityColor(itemRarity),
                                color: getRarityTextColor(itemRarity),
                                border: '1px solid rgba(0,0,0,0.08)',
                              }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              x{itemQuantity}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}

            {/* Selected Items Summary */}
            {selectedItems.length > 0 && (
              <Paper 
                sx={{ 
                  p: 2, 
                  mt: 3, 
                  bgcolor: '#10B981',
                  border: '2px solid #059669',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
                }}
              >
                <Typography variant="subtitle2" sx={{ color: 'white', fontWeight: 700 }} gutterBottom>
                  Đã chọn: {selectedItems.length} vật phẩm
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {getSelectedItemsInfo().map((item) => {
                    const itemId = item.itemId || item.id;
                    const itemName = item.name || item.itemName || 'Unknown';
                    return (
                      <Chip
                        key={itemId}
                        label={itemName}
                        size="small"
                        onDelete={() => handleSelectItem(itemId, false)}
                        sx={{
                          bgcolor: 'rgba(255,255,255,0.2)',
                          color: 'white',
                          fontWeight: 600,
                          '& .MuiChip-deleteIcon': {
                            color: 'rgba(255,255,255,0.7)',
                            '&:hover': {
                              color: 'white',
                            }
                          }
                        }}
                      />
                    );
                  })}
                </Box>
              </Paper>
            )}
          </Paper>
        </Grid>

        {/* Right Panel: Possible Rewards */}
        <Grid item xs={12} md={6}>
          <Paper 
            sx={{ 
              p: 3,
              bgcolor: '#FFFFFF',
              border: '2px solid #E5E7EB',
            }}
          >
            <Typography variant="h6" sx={{ color: '#1F2937', fontWeight: 700 }} gutterBottom>
              Đồ có thể nhận được
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Bạn sẽ nhận được 1 trong các vật phẩm sau (ngẫu nhiên)
            </Typography>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Item</TableCell>
                    <TableCell>Rarity</TableCell>
                    <TableCell align="right">Probability</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {possibleRewards.map((reward, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {reward.name}
                        {reward.amount && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            ({reward.amount})
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={reward.rarity}
                          size="small"
                          sx={{
                            bgcolor: getRarityColor(reward.rarity),
                            color: getRarityTextColor(reward.rarity),
                            border: '1px solid rgba(0,0,0,0.08)',
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          fontWeight="bold"
                          sx={{
                            color: reward.probability >= 30 ? '#059669' : reward.probability >= 15 ? '#10B981' : '#6EE7B7',
                          }}
                        >
                          {reward.probability}%
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Paper 
              sx={{ 
                p: 2, 
                mt: 3, 
                bgcolor: '#E0E7FF',
                border: '1px solid #C7D2FE',
              }}
            >
              <Typography variant="body2" sx={{ color: '#4338CA', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ fontSize: '1.2rem' }}>💡</Box>
                <Box component="span">
                  <strong>Tip:</strong> Càng trade nhiều vật phẩm hiếm, xác suất nhận được vật phẩm tốt càng cao!
                </Box>
              </Typography>
            </Paper>
          </Paper>
        </Grid>
      </Grid>

      {/* Trade Button */}
      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<CompareArrows />}
          onClick={handleTrade}
          disabled={selectedItems.length === 0}
          sx={{ minWidth: 200, py: 1.5 }}
        >
          Trao Đổi
        </Button>
      </Box>

      {/* Confirm Trade Dialog */}
      <Dialog open={tradeDialogOpen} onClose={() => setTradeDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Xác nhận trao đổi</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Bạn đang trao đổi các vật phẩm sau:
          </Typography>
          <Box sx={{ my: 2 }}>
            {getSelectedItemsInfo().map((item) => {
              const itemId = item.itemId || item.id;
              const itemName = item.name || item.itemName || 'Unknown';
              const itemRarity = item.rarity || 'common';
              return (
                <Box key={itemId} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" sx={{ flexGrow: 1 }}>
                    • {itemName}
                  </Typography>
                  <Chip
                    label={itemRarity}
                    size="small"
                    sx={{
                      bgcolor: getRarityColor(itemRarity),
                      color: getRarityTextColor(itemRarity),
                      border: '1px solid rgba(0,0,0,0.08)',
                      fontWeight: 600,
                    }}
                  />
                </Box>
              );
            })}
          </Box>
          <Typography variant="body2" sx={{ color: '#D97706', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box component="span" sx={{ fontSize: '1.1rem' }}>⚠️</Box>
            <Box component="span">Hành động này không thể hoàn tác!</Box>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTradeDialogOpen(false)}>Hủy</Button>
          <Button variant="contained" onClick={confirmTrade}>
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>

      {/* Trade Result Dialog */}
      <Dialog
        open={resultDialogOpen}
        onClose={() => setResultDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle 
          sx={{ 
            textAlign: 'center', 
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            color: 'white',
            py: 3,
          }}
        >
          <EmojiEvents sx={{ fontSize: 60, mb: 1 }} />
          <Typography variant="h5" fontWeight={700}>Trao đổi thành công!</Typography>
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          {tradeResult && (
            <>
              {/* Items Given */}
              <Paper 
                sx={{ 
                  p: 2, 
                  mb: 2, 
                  bgcolor: '#FEE2E2',
                  border: '1px solid #FECACA',
                }}
              >
                <Typography variant="subtitle2" sx={{ color: '#991B1B', fontWeight: 700 }} gutterBottom>
                  Bạn đã trao:
                </Typography>
                {tradeResult.itemsGiven.map((item: any) => (
                  <Typography key={item.itemId} variant="body2" sx={{ color: '#7F1D1D' }}>
                    • {item.name} ({item.rarity})
                  </Typography>
                ))}
              </Paper>

              {/* Items Received */}
              <Paper 
                sx={{ 
                  p: 3, 
                  bgcolor: '#D1FAE5',
                  border: '2px solid #10B981',
                  textAlign: 'center',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)',
                }}
              >
                <Typography variant="h6" sx={{ color: '#065F46', fontWeight: 700 }} gutterBottom>
                  Bạn nhận được:
                </Typography>
                {tradeResult.itemsReceived.map((item: any, index: number) => (
                  <Box key={index} sx={{ my: 2 }}>
                    <Typography variant="h5" fontWeight="bold" sx={{ mb: 1, color: '#047857' }}>
                      {item.name === 'Coin' ? `${item.quantity} Coin` : item.name}
                    </Typography>
                    <Chip
                      label={item.rarity}
                      sx={{
                        bgcolor: getRarityColor(item.rarity),
                        color: getRarityTextColor(item.rarity),
                        fontSize: 16,
                        px: 2,
                        fontWeight: 700,
                        border: '1px solid rgba(0,0,0,0.08)',
                      }}
                    />
                  </Box>
                ))}
              </Paper>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setResultDialogOpen(false);
              toast.success('Vật phẩm đã được thêm vào inventory!');
            }}
          >
            Tuyệt vời!
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


