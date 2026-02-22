import { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Card, CardContent, Chip } from '@mui/material';
import { 
  People, 
  TrendingUp, 
  ShoppingCart, 
  Warning,
  CheckCircle,
  PersonAdd 
} from '@mui/icons-material';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { mockActiveUsersData, mockGlobalNetWorthData } from '@/shared/api/mock/analytics.mock';

export const DashboardPage = () => {
  const [activeUsersData, setActiveUsersData] = useState<any>(null);
  const [netWorthData, setNetWorthData] = useState<any>(null);

  useEffect(() => {
    // Load mock data
    setActiveUsersData(mockActiveUsersData());
    setNetWorthData(mockGlobalNetWorthData());
  }, []);

  const stats = [
    {
      title: 'Tổng người dùng',
      value: '1,234',
      change: '+12.5%',
      changeLabel: 'vs tháng trước',
      icon: <People fontSize="large" />,
      color: '#4F46E5',
      bgColor: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
      isPositive: true,
    },
    {
      title: 'Online hiện tại',
      value: activeUsersData?.summary.current || '0',
      change: 'Realtime',
      changeLabel: 'người đang online',
      icon: <TrendingUp fontSize="large" />,
      color: '#059669',
      bgColor: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
      isPositive: true,
    },
    {
      title: 'Giao dịch hôm nay',
      value: '456',
      change: '+8.2%',
      changeLabel: 'vs hôm qua',
      icon: <ShoppingCart fontSize="large" />,
      color: '#F59E0B',
      bgColor: 'linear-gradient(135deg, #FEF3E2 0%, #FED7AA 100%)',
      isPositive: true,
    },
    {
      title: 'Vấn đề chưa xử lý',
      value: '12',
      change: '-3',
      changeLabel: 'vs hôm qua',
      icon: <Warning fontSize="large" />,
      color: '#DC2626',
      bgColor: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)',
      isPositive: false,
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight={700}>
          Admin Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Tổng quan hệ thống Phố Chợ Ba Miền
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              className="card-hover"
              sx={{
                height: '100%',
                background: stat.bgColor,
                border: '2px solid transparent',
                '&:hover': {
                  borderColor: stat.color,
                }
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box 
                    sx={{ 
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: 'rgba(255,255,255,0.7)',
                      display: 'inline-flex'
                    }}
                  >
                    <Box sx={{ color: stat.color }}>
                      {stat.icon}
                    </Box>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary" fontWeight={600} gutterBottom>
                  {stat.title}
                </Typography>
                <Typography variant="h3" component="div" sx={{ mb: 1, fontWeight: 700, color: stat.color }}>
                  {stat.value}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={stat.change}
                    size="small"
                    sx={{
                      bgcolor: stat.isPositive ? 'rgba(5, 150, 105, 0.1)' : 'rgba(220, 38, 38, 0.1)',
                      color: stat.isPositive ? '#059669' : '#DC2626',
                      fontWeight: 600,
                      fontSize: '0.75rem'
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {stat.changeLabel}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Active Users Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }} elevation={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Người dùng Online
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  24 giờ qua
                </Typography>
              </Box>
              <Chip 
                label="Realtime" 
                color="success" 
                size="small"
                sx={{ fontWeight: 600 }}
              />
            </Box>
            {activeUsersData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activeUsersData.series}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="ts" 
                      tickFormatter={(value) => new Date(value).getHours() + ':00'}
                      stroke="#94a3b8"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#94a3b8"
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString('vi-VN')}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#4F46E5" 
                      strokeWidth={3}
                      dot={false}
                      fill="url(#colorUsers)"
                    />
                  </LineChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 3, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Hiện tại
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="#4F46E5">
                      {activeUsersData.summary.current}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Trung bình
                    </Typography>
                    <Typography variant="h6" fontWeight={700}>
                      {activeUsersData.summary.avg}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Cao nhất
                    </Typography>
                    <Typography variant="h6" fontWeight={700}>
                      {activeUsersData.summary.max}
                    </Typography>
                  </Box>
                </Box>
              </>
            )}
          </Paper>
        </Grid>

        {/* Global Net Worth Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }} elevation={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Tổng Tài Sản Toàn Hệ Thống
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  30 ngày qua
                </Typography>
              </Box>
            </Box>
            {netWorthData && (
              <>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={netWorthData.series}>
                    <defs>
                      <linearGradient id="colorNetWorth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="ts" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' })}
                      stroke="#94a3b8"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      tickFormatter={(value) => (value / 1000000).toFixed(1) + 'M'}
                      stroke="#94a3b8"
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString('vi-VN')}
                      formatter={(value: any) => [value.toLocaleString() + ' coin', 'Tổng tài sản']}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="totalNetWorth" 
                      stroke="#059669" 
                      strokeWidth={3}
                      fill="url(#colorNetWorth)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <Box sx={{ mt: 3, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Hiện tại
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="#059669">
                      {netWorthData.summary.latest.toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Thay đổi
                    </Typography>
                    <Typography 
                      variant="h6" 
                      fontWeight={700}
                      color={netWorthData.summary.delta > 0 ? 'success.main' : 'error.main'}
                    >
                      {netWorthData.summary.delta > 0 ? '+' : ''}{netWorthData.summary.deltaPct}%
                    </Typography>
                  </Box>
                </Box>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 2 }}>
        Thao Tác Nhanh
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            className="card-hover cursor-pointer"
            sx={{ 
              p: 3, 
              borderRadius: 3,
              textAlign: 'center',
              border: '2px solid transparent',
              '&:hover': { 
                borderColor: '#4F46E5',
              } 
            }}
            elevation={0}
          >
            <People sx={{ fontSize: 32, color: '#4F46E5', mb: 1 }} />
            <Typography variant="body1" fontWeight={600}>
              Quản lý User
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Xem danh sách người dùng
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            className="card-hover cursor-pointer"
            sx={{ 
              p: 3, 
              borderRadius: 3,
              textAlign: 'center',
              border: '2px solid transparent',
              '&:hover': { 
                borderColor: '#059669',
              } 
            }}
            elevation={0}
          >
            <ShoppingCart sx={{ fontSize: 32, color: '#059669', mb: 1 }} />
            <Typography variant="body1" fontWeight={600}>
              Quản lý Item
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Cấu hình vật phẩm
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            className="card-hover cursor-pointer"
            sx={{ 
              p: 3, 
              borderRadius: 3,
              textAlign: 'center',
              border: '2px solid transparent',
              '&:hover': { 
                borderColor: '#F59E0B',
              } 
            }}
            elevation={0}
          >
            <CheckCircle sx={{ fontSize: 32, color: '#F59E0B', mb: 1 }} />
            <Typography variant="body1" fontWeight={600}>
              Xem Tickets
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Yêu cầu hỗ trợ
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            className="card-hover cursor-pointer"
            sx={{ 
              p: 3, 
              borderRadius: 3,
              textAlign: 'center',
              border: '2px solid transparent',
              '&:hover': { 
                borderColor: '#DC2626',
              } 
            }}
            elevation={0}
          >
            <Warning sx={{ fontSize: 32, color: '#DC2626', mb: 1 }} />
            <Typography variant="body1" fontWeight={600}>
              Xem Logs
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Nhật ký hệ thống
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

