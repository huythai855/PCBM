import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Grid, Card, CardContent, Typography, Paper, Button, LinearProgress, Avatar, Chip } from '@mui/material';
import { 
  TrendingUp, 
  MonetizationOn, 
  Stars, 
  Construction, 
  Store, 
  Leaderboard,
  Handshake,
  LocalFireDepartment,
  EmojiEvents,
  Inventory
} from '@mui/icons-material';
import { profileApi } from '../api/profileApi';
import { mockCraftOrders } from '@/shared/api/mock/craftshop.mock';
import { formatNumber } from '@/shared/utils/formatters';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await profileApi.getMyProfile();
      setProfile(data);
      setRecentOrders(mockCraftOrders.slice(0, 3));
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  };

  if (!profile) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Đang tải...</Typography>
      </Box>
    );
  }

  const levelProgress = 65;

  return (
    <Box>
      {/* Welcome Banner */}
      <Paper 
        elevation={0}
        sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
        }}
        className="vietnamese-pattern"
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Avatar 
              sx={{ 
                width: 64, 
                height: 64, 
                bgcolor: 'rgba(255,255,255,0.2)',
                fontSize: '1.75rem',
                fontWeight: 700,
                border: '3px solid rgba(255,255,255,0.3)'
              }}
            >
              {profile.username[0].toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ color: 'white', fontWeight: 700, mb: 0.5 }}>
                Xin chào, {profile.username}!
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Chip 
                  icon={<LocalFireDepartment sx={{ fontSize: '1rem' }} />}
                  label={`Level ${profile.level}`}
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.25)',
                    color: 'white',
                    fontWeight: 600,
                    backdropFilter: 'blur(10px)'
                  }}
                />
                <Chip 
                  icon={<EmojiEvents sx={{ fontSize: '1rem' }} />}
                  label="Thương nhân"
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.25)',
                    color: 'white',
                    fontWeight: 600,
                    backdropFilter: 'blur(10px)'
                  }}
                />
              </Box>
            </Box>
          </Box>
          <Box sx={{ maxWidth: 500 }}>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.95)', mb: 1, fontWeight: 500 }}>
              Tiến độ lên cấp
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={levelProgress}
              sx={{
                height: 10,
                borderRadius: 5,
                bgcolor: 'rgba(255,255,255,0.2)',
                  '& .MuiLinearProgress-bar': {
                  bgcolor: '#0D9488',
                  borderRadius: 5,
                }
              }}
            />
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', mt: 0.5, display: 'block' }}>
              {levelProgress}% đến cấp tiếp theo
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            className="card-hover cursor-pointer"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #FEF3E2 0%, #FAF5EE 100%)',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <MonetizationOn sx={{ color: '#0D9488', fontSize: '1.5rem' }} />
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      Số dư
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: '#0D9488' }}>
                    {formatNumber(profile.coin)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Coin khả dụng
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            className="card-hover cursor-pointer"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <TrendingUp sx={{ color: '#059669', fontSize: '1.5rem' }} />
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      Tổng tài sản
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: '#059669' }}>
                    {formatNumber(profile.netWorth)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Net Worth
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            className="card-hover cursor-pointer"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Inventory sx={{ color: '#4F46E5', fontSize: '1.5rem' }} />
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      Kho đồ
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: '#4F46E5' }}>
                    {profile.inventory?.reduce((sum: number, item: any) => sum + item.quantity, 0) || 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Vật phẩm sở hữu
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            className="card-hover cursor-pointer"
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <LocalFireDepartment sx={{ color: '#059669', fontSize: '1.5rem' }} />
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      Cấp độ
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: '#059669' }}>
                    {profile.level}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Thương nhân
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Orders */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }} elevation={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" fontWeight={700}>
            Đơn Hàng Gần Đây
          </Typography>
          <Button 
            variant="outlined"
            size="small" 
            onClick={() => navigate('/player/craft-shop')}
            sx={{ borderRadius: 2 }}
          >
            Xem tất cả
          </Button>
        </Box>
        {recentOrders.length === 0 ? (
          <Box 
            sx={{ 
              py: 6, 
              textAlign: 'center',
              bgcolor: 'rgba(0,0,0,0.02)',
              borderRadius: 2
            }}
          >
            <Construction sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary">Chưa có đơn hàng</Typography>
            <Button 
              variant="contained" 
              startIcon={<Construction />}
              sx={{ mt: 2 }}
              onClick={() => navigate('/player/craft-shop')}
            >
              Đặt hàng ngay
            </Button>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {recentOrders.map((order) => (
              <Grid item xs={12} sm={6} md={4} key={order.orderId}>
                <Card 
                  variant="outlined" 
                  className="card-hover cursor-pointer"
                  sx={{ 
                    borderRadius: 2,
                    borderWidth: 2,
                    borderColor: order.status === 'DONE' ? 'success.main' : 'warning.main'
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      {order.itemGroupName}
                    </Typography>
                    <Chip 
                      label={order.status === 'DONE' ? 'Sẵn sàng' : 'Đang làm'}
                      color={order.status === 'DONE' ? 'success' : 'warning'}
                      size="small"
                      sx={{ mb: 2, fontWeight: 600 }}
                    />
                    {order.status === 'PROCESSING' && (
                      <LinearProgress 
                        variant="determinate" 
                        value={50}
                        sx={{ 
                          height: 8,
                          borderRadius: 4,
                          bgcolor: 'rgba(245, 158, 11, 0.2)',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: '#0D9488',
                            borderRadius: 4,
                          }
                        }}
                      />
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      {/* Quick Actions */}
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 2 }}>
        Hành Động Nhanh
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            className="card-hover cursor-pointer"
            onClick={() => navigate('/player/craft-shop')}
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
              border: '2px solid',
              borderColor: 'transparent',
              '&:hover': {
              borderColor: '#059669',
            }
          }}
        >
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Box 
              sx={{ 
                display: 'inline-flex',
                p: 2,
                borderRadius: '50%',
                bgcolor: 'rgba(5, 150, 105, 0.1)',
                mb: 2
              }}
            >
              <Construction sx={{ fontSize: 40, color: '#059669' }} />
              </Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Tiệm Thủ Công
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Đặt làm vật phẩm
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            className="card-hover cursor-pointer"
            onClick={() => navigate('/player/market')}
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
              border: '2px solid',
              borderColor: 'transparent',
              '&:hover': {
                borderColor: '#059669',
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Box 
                sx={{ 
                  display: 'inline-flex',
                  p: 2,
                  borderRadius: '50%',
                  bgcolor: 'rgba(5, 150, 105, 0.1)',
                  mb: 2
                }}
              >
                <Store sx={{ fontSize: 40, color: '#059669' }} />
              </Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Chợ
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Mua bán vật phẩm
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            className="card-hover cursor-pointer"
            onClick={() => navigate('/player/merchant')}
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
              border: '2px solid',
              borderColor: 'transparent',
              '&:hover': {
                borderColor: '#4F46E5',
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Box 
                sx={{ 
                  display: 'inline-flex',
                  p: 2,
                  borderRadius: '50%',
                  bgcolor: 'rgba(79, 70, 229, 0.1)',
                  mb: 2
                }}
              >
                <Handshake sx={{ fontSize: 40, color: '#4F46E5' }} />
              </Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Thương Nhân
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Trao đổi với NPC
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            className="card-hover cursor-pointer"
            onClick={() => navigate('/player/leaderboard')}
            sx={{ 
              height: '100%',
              background: 'linear-gradient(135deg, #FEF3E2 0%, #FDE68A 100%)',
              border: '2px solid',
              borderColor: 'transparent',
              '&:hover': {
              borderColor: '#0D9488',
            }
          }}
        >
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Box 
              sx={{ 
                display: 'inline-flex',
                p: 2,
                borderRadius: '50%',
                bgcolor: 'rgba(13, 148, 136, 0.1)',
                mb: 2
              }}
            >
              <Leaderboard sx={{ fontSize: 40, color: '#0D9488' }} />
              </Box>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Bảng Xếp Hạng
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Xem thứ hạng
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

