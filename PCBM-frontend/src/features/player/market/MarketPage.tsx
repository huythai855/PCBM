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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Fab,
} from '@mui/material';
import { Add, ShoppingCart, Store } from '@mui/icons-material';
import { marketApi } from './api/marketApi';
import { formatDate, formatNumber, getRarityColor, getRarityTextColor } from '@/shared/utils/formatters';
import toast from 'react-hot-toast';

export const MarketPage = () => {
  const [tab, setTab] = useState(0);
  const [listings, setListings] = useState<any[]>([]);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [soldListings, setSoldListings] = useState<any[]>([]);
  const [rarityFilter, setRarityFilter] = useState('all');
  const [buyDialogOpen, setBuyDialogOpen] = useState(false);
  const [createListingOpen, setCreateListingOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMarketData();
  }, []);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      console.log('📊 Loading market data from backend...');
      const data = await marketApi.getMarketItems();
      console.log('📦 Market data received:', data);
      setListings(data.items || []);
      // TODO: Load my listings and sold listings when backend endpoints are ready
      setMyListings([]);
      setSoldListings([]);
    } catch (error) {
      console.error('❌ Failed to load market:', error);
      toast.error('Không thể tải dữ liệu chợ!');
    } finally {
      setLoading(false);
    }
  };

  const filteredListings = listings.filter((listing) =>
    rarityFilter === 'all' ? true : listing.item.rarity === rarityFilter
  );

  const handleBuy = (listing: any) => {
    setSelectedListing(listing);
    setBuyDialogOpen(true);
  };

  const confirmBuy = async () => {
    try {
      console.log('🛒 Buying item:', selectedListing.id);
      await marketApi.buyItem(selectedListing.id, { quantity: 1 });
      toast.success(`Đã mua ${selectedListing.item?.name || selectedListing.name}!`);
      setBuyDialogOpen(false);
      loadMarketData(); // Reload data
    } catch (error: any) {
      console.error('❌ Buy failed:', error);
      toast.error(error.response?.data?.detail || 'Mua thất bại!');
    }
  };

  const handleCollectMoney = async (listing: any) => {
    try {
      console.log('💰 Collecting payment:', listing.id);
      await marketApi.collectEarnings(listing.id);
      toast.success(`Đã nhận ${formatNumber(listing.net)} coin!`);
      loadMarketData(); // Reload data
    } catch (error: any) {
      console.error('❌ Collect failed:', error);
      toast.error(error.response?.data?.detail || 'Nhận tiền thất bại!');
    }
  };

  const handleCancelListing = async (listing: any) => {
    try {
      console.log('🚫 Canceling listing:', listing.id);
      await marketApi.cancelListing(listing.id);
      toast.success(`Đã hủy rao bán ${listing.item?.name || listing.name}!`);
      loadMarketData(); // Reload data
    } catch (error: any) {
      console.error('❌ Cancel failed:', error);
      toast.error(error.response?.data?.detail || 'Hủy rao bán thất bại!');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Chợ Ba Miền
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Mua bán vật phẩm thủ công truyền thống
        </Typography>
      </Box>

      <Paper sx={{ mb: 3, borderRadius: 3 }} elevation={0}>
        <Tabs 
          value={tab} 
          onChange={(_, newValue) => setTab(newValue)}
          sx={{
            '& .MuiTab-root': {
              fontWeight: 600,
              fontSize: '1rem',
              textTransform: 'none',
            },
            '& .Mui-selected': {
              color: '#059669',
            },
            '& .MuiTabs-indicator': {
              backgroundColor: '#059669',
              height: 3,
            }
          }}
        >
          <Tab label="🛍️ Mua Sắm" />
          <Tab label={`📦 Đang Bán (${myListings.length})`} />
          <Tab label={`✅ Đã Bán (${soldListings.length})`} />
        </Tabs>
      </Paper>

      {/* Tab 1: Browse/Buy */}
      {tab === 0 && (
        <>
          <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }} elevation={0}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="body2" fontWeight={600} color="text.secondary">
                Lọc theo độ hiếm:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {['all', 'common', 'rare', 'epic'].map((rarity) => (
                  <Chip
                    key={rarity}
                    label={rarity === 'all' ? 'Tất cả' : rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                    onClick={() => setRarityFilter(rarity)}
                    sx={{
                      cursor: 'pointer',
                      fontWeight: 600,
                      bgcolor: rarityFilter === rarity ? '#059669' : 'transparent',
                      color: rarityFilter === rarity ? 'white' : 'text.primary',
                      border: '2px solid',
                      borderColor: rarityFilter === rarity ? '#059669' : 'divider',
                      '&:hover': {
                        bgcolor: rarityFilter === rarity ? '#047857' : 'rgba(5, 150, 105, 0.05)',
                        borderColor: '#059669',
                      }
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Paper>

          <TableContainer component={Paper} sx={{ borderRadius: 3 }} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'rgba(194, 65, 12, 0.05)' }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Vật phẩm</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Độ hiếm</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Người bán</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Giá</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Số lượng</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Thời gian</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredListings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                      <Store sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography color="text.secondary" variant="h6">
                        Không có vật phẩm
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredListings.map((listing) => (
                    <TableRow 
                      key={listing.id} 
                      hover
                      sx={{ 
                        '&:hover': { 
                          bgcolor: 'rgba(194, 65, 12, 0.02)',
                          cursor: 'default' 
                        } 
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight={600}>{listing.item.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={listing.item.rarity}
                          size="small"
                          sx={{
                            bgcolor: getRarityColor(listing.item.rarity),
                            color: getRarityTextColor(listing.item.rarity),
                            fontWeight: 600,
                            border: '1px solid rgba(0,0,0,0.08)',
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{listing.sellerUsername}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight={700} color="#0D9488">
                          {formatNumber(listing.price)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">{listing.item.quantity}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(listing.listedAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<ShoppingCart />}
                          onClick={() => handleBuy(listing)}
                          className="cursor-pointer"
                          sx={{
                            background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                            '&:hover': {
                              background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
                            }
                          }}
                        >
                          Mua
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {/* Tab 2: My Listings */}
      {tab === 1 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>Rarity</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell>Listed At</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {myListings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    Bạn chưa rao bán vật phẩm nào
                  </TableCell>
                </TableRow>
              ) : (
                myListings.map((listing) => (
                  <TableRow key={listing.id} hover>
                    <TableCell>{listing.item.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={listing.item.rarity}
                        size="small"
                        sx={{
                          bgcolor: getRarityColor(listing.item.rarity),
                          color: getRarityTextColor(listing.item.rarity),
                          fontWeight: 600,
                          border: '1px solid rgba(0,0,0,0.08)',
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight="bold">{formatNumber(listing.price)}</Typography>
                    </TableCell>
                    <TableCell align="right">{listing.quantity}</TableCell>
                    <TableCell>{formatDate(listing.listedAt)}</TableCell>
                    <TableCell>
                      <Chip label={listing.status} color="primary" size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        onClick={() => handleCancelListing(listing)}
                      >
                        Hủy
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab 3: Sold Listings */}
      {tab === 2 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>Buyer</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="right">Tax (10%)</TableCell>
                <TableCell align="right">Net</TableCell>
                <TableCell>Sold At</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {soldListings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    Chưa có vật phẩm nào được bán
                  </TableCell>
                </TableRow>
              ) : (
                soldListings.map((listing) => (
                  <TableRow key={listing.id} hover>
                    <TableCell>{listing.item.name}</TableCell>
                    <TableCell>{listing.buyerUsername}</TableCell>
                    <TableCell align="right">{formatNumber(listing.gross)}</TableCell>
                    <TableCell align="right" sx={{ color: 'error.main' }}>
                      -{formatNumber(listing.tax)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                      {formatNumber(listing.net)}
                    </TableCell>
                    <TableCell>{formatDate(listing.soldAt)}</TableCell>
                    <TableCell align="center">
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        onClick={() => handleCollectMoney(listing)}
                      >
                        Nhận Tiền
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* FAB - Create Listing */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        onClick={() => setCreateListingOpen(true)}
      >
        <Add />
      </Fab>

      {/* Buy Dialog */}
      <Dialog open={buyDialogOpen} onClose={() => setBuyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Mua vật phẩm</DialogTitle>
        <DialogContent>
          {selectedListing && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" gutterBottom>
                <strong>Item:</strong> {selectedListing.item.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Seller:</strong> {selectedListing.sellerUsername}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Price:</strong> {formatNumber(selectedListing.price)}
              </Typography>
              <TextField
                label="Quantity"
                type="number"
                defaultValue={1}
                fullWidth
                margin="normal"
                InputProps={{ inputProps: { min: 1, max: selectedListing.item.quantity } }}
              />
              <Typography variant="h6" sx={{ mt: 2 }}>
                Total: {formatNumber(selectedListing.price)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBuyDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={confirmBuy}>
            Xác nhận mua
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Listing Dialog */}
      <Dialog open={createListingOpen} onClose={() => setCreateListingOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rao bán vật phẩm</DialogTitle>
        <DialogContent>
          <TextField
            select
            label="Chọn vật phẩm"
            fullWidth
            margin="normal"
            defaultValue=""
          >
            <MenuItem value="item1">Nón Huế (x5)</MenuItem>
            <MenuItem value="item2">Gốm Bát Tràng (x2)</MenuItem>
          </TextField>
          <TextField
            label="Quantity"
            type="number"
            defaultValue={1}
            fullWidth
            margin="normal"
            InputProps={{ inputProps: { min: 1 } }}
          />
          <TextField
            label="Unit Price"
            type="number"
            fullWidth
            margin="normal"
            helperText="Thuế 10% sẽ được trừ khi bán"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateListingOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              toast.success('Đã tạo rao bán!');
              setCreateListingOpen(false);
            }}
          >
            Rao bán
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


