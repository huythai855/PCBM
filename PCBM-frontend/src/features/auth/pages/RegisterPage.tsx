import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Grid,
} from '@mui/material';
import { PersonAdd } from '@mui/icons-material';
import { useAuth } from '@/shared/hooks/useAuth';
import { authApi } from '../api/authApi';

const registerSchema = z.object({
  fullname: z.string().min(1, 'Họ tên là bắt buộc'),
  dob: z.string().min(1, 'Ngày sinh là bắt buộc'),
  email: z.string().email('Email không hợp lệ'),
  username: z.string().min(3, 'Username phải có ít nhất 3 ký tự'),
  password: z.string().min(6, 'Password phải có ít nhất 6 ký tự'),
});

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    setError('');

    try {
      await authApi.register(data);
      // Navigate to login page after successful registration
      navigate('/login', { 
        state: { 
          message: 'Đăng ký thành công! Vui lòng đăng nhập.' 
        } 
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #ECFDF5 0%, #FAF5EE 50%, #EEF2FF 100%)',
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
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(99, 102, 241, 0.05))',
          filter: 'blur(60px)',
        }}
      />

      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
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
                <PersonAdd sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography variant="h3" fontWeight={700} gutterBottom sx={{ color: '#059669' }}>
                Tạo Tài Khoản
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Tham gia cùng cộng đồng thương nhân
              </Typography>
            </Box>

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
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    {...register('fullname')}
                    label="Họ và tên"
                    fullWidth
                    error={!!errors.fullname}
                    helperText={errors.fullname?.message}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    {...register('dob')}
                    label="Ngày sinh"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.dob}
                    helperText={errors.dob?.message}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    {...register('email')}
                    label="Email"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    {...register('username')}
                    label="Tên đăng nhập"
                    fullWidth
                    error={!!errors.username}
                    helperText={errors.username?.message}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    {...register('password')}
                    label="Mật khẩu"
                    type="password"
                    fullWidth
                    error={!!errors.password}
                    helperText={errors.password?.message}
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                sx={{
                  mt: 4,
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
                {loading ? 'Đang đăng ký...' : 'Đăng ký'}
              </Button>

              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Đã có tài khoản?
                </Typography>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/login')}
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
                  Đăng nhập ngay
                </Button>
              </Box>
            </form>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};


