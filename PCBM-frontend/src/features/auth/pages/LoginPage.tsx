import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Container,
  Alert,
  Tabs,
  Tab,
} from '@mui/material';
import { Store, PersonOutline, AdminPanelSettings } from '@mui/icons-material';
import { useAuth } from '@/shared/hooks/useAuth';
import { authApi } from '../api/authApi';

const loginSchema = z.object({
  username: z.string().min(1, 'Username/Email là bắt buộc'),
  password: z.string().min(1, 'Password là bắt buộc'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState<'player' | 'admin'>('player');

  // Check for success message from registration
  useEffect(() => {
    const state = location.state as { message?: string };
    if (state?.message) {
      setSuccessMessage(state.message);
      // Clear the message from location state
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    console.log(`🔐 ${loginType.toUpperCase()} login attempt:`, { 
      username: data.username,
      usernameLength: data.username.length,
      passwordLength: data.password.length,
      usernameRepr: JSON.stringify(data.username),
      passwordRepr: JSON.stringify(data.password)
    });
    setLoading(true);
    setError('');

    try {
      let response;
      
      if (loginType === 'admin') {
        console.log('👑 Calling admin login API...');
        response = await authApi.adminLogin(data);
        console.log('✅ Admin login success:', response);
      } else {
        console.log('🎮 Calling player login API...');
        response = await authApi.login(data);
        console.log('✅ Player login success:', response);
      }

      if (!response) {
        throw new Error('No response from login');
      }

      // Backend returns access_token, our authApi maps it to token
      const token = response.token || response.access_token || '';
      console.log('🔑 Token received:', token ? 'YES' : 'NO');
      
      if (!token) {
        throw new Error('No token received from server');
      }

      login(response.user, token);
      console.log('💾 Token saved to localStorage');

      // Redirect based on role (backend returns "roles" as string)
      const userRole = response.user.roles || response.user.role;
      console.log('👤 User role:', userRole);
      
      if (userRole === 'admin') {
        console.log('🚀 Redirecting to admin dashboard...');
        navigate('/admin/dashboard');
      } else {
        console.log('🚀 Redirecting to player dashboard...');
        navigate('/player/dashboard');
      }
    } catch (err: any) {
      console.error('❌ Login error:', err);
      
      let errorMessage = 'Đăng nhập thất bại!';
      
      // Extract error message from response
      if (err.response?.data?.detail?.message) {
        errorMessage = err.response.data.detail.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      console.error('🔴 Error message:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
      console.log('✅ Login attempt finished');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #FEF3E2 0%, #FAF5EE 50%, #ECFDF5 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="vietnamese-pattern"
    >
      {/* Decorative Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.1), rgba(16, 185, 129, 0.05))',
          filter: 'blur(60px)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -100,
          left: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(5, 150, 105, 0.1), rgba(16, 185, 129, 0.05))',
          filter: 'blur(60px)',
        }}
      />

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 4,
          }}
        >
          <Paper 
            elevation={0}
            sx={{ 
              p: 5, 
              width: '100%',
              borderRadius: 4,
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(5, 150, 105, 0.1)',
            }}
          >
            {/* Logo/Title */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  mb: 2,
                  boxShadow: '0 8px 24px rgba(5, 150, 105, 0.3)',
                }}
              >
                <Store sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography variant="h3" fontWeight={700} gutterBottom sx={{ color: '#059669' }}>
                Phố Chợ Ba Miền
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Khám phá văn hóa thủ công truyền thống Việt Nam
              </Typography>
            </Box>

            {/* Login Type Tabs */}
            <Tabs 
              value={loginType} 
              onChange={(_, value) => {
                setLoginType(value);
                setError('');
              }}
              variant="fullWidth"
              sx={{ 
                mb: 3,
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                },
                '& .Mui-selected': {
                  color: '#059669 !important',
                },
                '& .MuiTabs-indicator': {
                  backgroundColor: '#059669',
                  height: 3,
                },
              }}
            >
              <Tab 
                icon={<PersonOutline />} 
                iconPosition="start" 
                label="Người chơi" 
                value="player"
              />
              <Tab 
                icon={<AdminPanelSettings />} 
                iconPosition="start" 
                label="Quản trị viên" 
                value="admin"
              />
            </Tabs>

            {successMessage && (
              <Alert 
                severity="success" 
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  '& .MuiAlert-icon': {
                    fontSize: '1.5rem'
                  }
                }}
                onClose={() => setSuccessMessage('')}
              >
                {successMessage}
              </Alert>
            )}

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3,
                  borderRadius: 2,
                  '& .MuiAlert-icon': {
                    fontSize: '1.5rem'
                  }
                }}
              >
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <TextField
                {...register('username')}
                label={loginType === 'admin' ? 'Email' : 'Tên đăng nhập'}
                placeholder={loginType === 'admin' ? 'admin@phochobamien.com' : 'player1'}
                fullWidth
                margin="normal"
                error={!!errors.username}
                helperText={errors.username?.message}
                sx={{ mb: 2 }}
              />

              <TextField
                {...register('password')}
                label="Mật khẩu"
                type="password"
                fullWidth
                margin="normal"
                error={!!errors.password}
                helperText={errors.password?.message}
                sx={{ mb: 3 }}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
                    boxShadow: '0 6px 16px rgba(5, 150, 105, 0.4)',
                  },
                }}
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </Button>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Chưa có tài khoản?
                </Typography>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/register')}
                  sx={{
                    borderWidth: 2,
                    borderColor: '#059669',
                    color: '#059669',
                    '&:hover': {
                      borderWidth: 2,
                      borderColor: '#047857',
                      background: 'rgba(5, 150, 105, 0.05)',
                    }
                  }}
                >
                  Đăng ký ngay
                </Button>
              </Box>
            </form>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};


