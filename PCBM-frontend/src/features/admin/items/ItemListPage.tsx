import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Chip,
  IconButton,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  InputAdornment,
} from '@mui/material';
import { Edit, Delete, Add, Upload, Close } from '@mui/icons-material';
import { itemsApi } from './api/itemsApi';
import { getRarityColor, getRarityTextColor } from '@/shared/utils/formatters';
import toast from 'react-hot-toast';

export const ItemListPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<any[]>([]);
  const [rarityFilter, setRarityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  
  // Create Item Dialog State
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    rarity: 'common',
    defaultPrice: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await itemsApi.getItems();
      setItems(response.items);
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter((item) =>
    rarityFilter === 'all' ? true : item.rarity === rarityFilter
  );

  const handleOpenCreateDialog = () => {
    setCreateDialogOpen(true);
  };

  const handleCloseCreateDialog = () => {
    setCreateDialogOpen(false);
    setFormData({
      name: '',
      description: '',
      rarity: 'common',
      defaultPrice: '',
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitCreate = async () => {
    if (!formData.name.trim()) {
      toast.error('Vui lòng nhập tên vật phẩm!');
      return;
    }

    setSubmitting(true);
    try {
      // TODO: Implement API call with image upload
      // For now, just simulate success
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Tạo vật phẩm thành công!');
      handleCloseCreateDialog();
      loadItems(); // Reload items
    } catch (error) {
      console.error('Failed to create item:', error);
      toast.error('Tạo vật phẩm thất bại!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Quản lý vật phẩm</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreateDialog}
          sx={{
            background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
            }
          }}
        >
          Tạo vật phẩm mới
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Lọc theo Rarity</InputLabel>
          <Select
            value={rarityFilter}
            label="Lọc theo Rarity"
            onChange={(e) => setRarityFilter(e.target.value)}
          >
            <MenuItem value="all">Tất cả</MenuItem>
            <MenuItem value="common">Common</MenuItem>
            <MenuItem value="rare">Rare</MenuItem>
            <MenuItem value="epic">Epic</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Items Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Rarity</TableCell>
              <TableCell>Item Group</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Không có vật phẩm
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                        />
                      )}
                      {item.name}
                    </Box>
                  </TableCell>
                  <TableCell>{item.description || '-'}</TableCell>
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
                  <TableCell>{item.itemGroupId || '-'}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/admin/items/${item.id}/edit`)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create Item Dialog */}
      <Dialog 
        open={createDialogOpen} 
        onClose={handleCloseCreateDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle 
          sx={{ 
            background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Tạo vật phẩm mới
          </Typography>
          <IconButton 
            onClick={handleCloseCreateDialog}
            sx={{ color: 'white' }}
            size="small"
          >
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ mt: 3 }}>
          <Grid container spacing={3}>
            {/* Image Upload */}
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                  Ảnh vật phẩm
                </Typography>
                
                <Box
                  sx={{
                    width: '100%',
                    height: 200,
                    border: '2px dashed',
                    borderColor: imagePreview ? '#10B981' : '#D1D5DB',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: imagePreview ? '#F0FDF4' : '#F9FAFB',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    transition: 'all 200ms',
                    '&:hover': {
                      borderColor: '#10B981',
                      bgcolor: '#F0FDF4',
                    }
                  }}
                  onClick={() => document.getElementById('image-upload')?.click()}
                >
                  {imagePreview ? (
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} 
                    />
                  ) : (
                    <Box sx={{ textAlign: 'center' }}>
                      <Upload sx={{ fontSize: 48, color: '#9CA3AF', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        Click để upload ảnh
                      </Typography>
                    </Box>
                  )}
                </Box>
                
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageChange}
                />
                
                {imagePreview && (
                  <Button
                    size="small"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    sx={{ mt: 1, color: '#DC2626' }}
                  >
                    Xóa ảnh
                  </Button>
                )}
              </Box>
            </Grid>

            {/* Form Fields */}
            <Grid item xs={12} md={8}>
              <Grid container spacing={2}>
                {/* Name */}
                <Grid item xs={12}>
                  <TextField
                    label="Tên vật phẩm"
                    fullWidth
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="VD: Nón Lá Huế"
                  />
                </Grid>

                {/* Description */}
                <Grid item xs={12}>
                  <TextField
                    label="Mô tả"
                    fullWidth
                    multiline
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Mô tả chi tiết về vật phẩm..."
                  />
                </Grid>

                {/* Rarity */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Độ hiếm (Rarity)</InputLabel>
                    <Select
                      value={formData.rarity}
                      label="Độ hiếm (Rarity)"
                      onChange={(e) => setFormData({ ...formData, rarity: e.target.value })}
                    >
                      <MenuItem value="common">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label="Common" 
                            size="small"
                            sx={{
                              bgcolor: getRarityColor('common'),
                              color: getRarityTextColor('common'),
                              fontWeight: 600,
                            }}
                          />
                        </Box>
                      </MenuItem>
                      <MenuItem value="rare">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label="Rare" 
                            size="small"
                            sx={{
                              bgcolor: getRarityColor('rare'),
                              color: getRarityTextColor('rare'),
                              fontWeight: 600,
                            }}
                          />
                        </Box>
                      </MenuItem>
                      <MenuItem value="epic">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label="Epic" 
                            size="small"
                            sx={{
                              bgcolor: getRarityColor('epic'),
                              color: getRarityTextColor('epic'),
                              fontWeight: 600,
                            }}
                          />
                        </Box>
                      </MenuItem>
                      <MenuItem value="legendary">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip 
                            label="Legendary" 
                            size="small"
                            sx={{
                              bgcolor: getRarityColor('legendary'),
                              color: getRarityTextColor('legendary'),
                              fontWeight: 600,
                            }}
                          />
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Default Price */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Giá mặc định"
                    fullWidth
                    type="number"
                    value={formData.defaultPrice}
                    onChange={(e) => setFormData({ ...formData, defaultPrice: e.target.value })}
                    placeholder="VD: 10000"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography variant="body2" sx={{ color: '#059669', fontWeight: 600 }}>
                            Coin
                          </Typography>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>

                {/* Info Note */}
                <Grid item xs={12}>
                  <Paper 
                    sx={{ 
                      p: 2, 
                      bgcolor: '#D1FAE5',
                      border: '1px solid #A7F3D0',
                    }}
                  >
                    <Typography variant="body2" sx={{ color: '#065F46', display: 'flex', gap: 1 }}>
                      <Box component="span" sx={{ fontSize: '1.1rem' }}>💡</Box>
                      <Box component="span">
                        Vật phẩm sau khi tạo sẽ có thể được sử dụng trong game. Hãy đảm bảo thông tin chính xác!
                      </Box>
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 3, bgcolor: '#F9FAFB' }}>
          <Button 
            onClick={handleCloseCreateDialog}
            disabled={submitting}
          >
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitCreate}
            disabled={submitting}
            sx={{
              minWidth: 120,
              background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
              }
            }}
          >
            {submitting ? 'Đang tạo...' : 'Tạo vật phẩm'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


