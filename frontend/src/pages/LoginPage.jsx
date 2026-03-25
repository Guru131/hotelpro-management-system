import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Card, CardContent, Typography, TextField, Button,
  InputAdornment, IconButton, CircularProgress, useTheme
} from '@mui/material'
import { Visibility, VisibilityOff, EmailRounded, HotelRounded, LockRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { authAPI } from '../api/api'
import useAuthStore from '../store/authStore'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const theme = useTheme()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()
  const login = useAuthStore(s => s.login)
  
  const [showPassword, setShowPassword] = useState(false)
  const [num1, setNum1] = useState(0)
  const [num2, setNum2] = useState(0)
  const [captchaInput, setCaptchaInput] = useState('')

  useEffect(() => {
    setNum1(Math.floor(Math.random() * 10) + 1)
    setNum2(Math.floor(Math.random() * 10) + 1)
  }, [])

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data) => {
    if (parseInt(captchaInput) !== (num1 + num2)) {
      enqueueSnackbar('Invalid Captcha. Please try again.', { variant: 'error' })
      setCaptchaInput('')
      setNum1(Math.floor(Math.random() * 10) + 1)
      setNum2(Math.floor(Math.random() * 10) + 1)
      return
    }

    try {
      const res = await authAPI.login(data)
      login(res.data.data)
      enqueueSnackbar('Welcome back!', { variant: 'success' })
      navigate('/dashboard')
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Login failed', { variant: 'error' })
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
        backgroundImage: `linear-gradient(to bottom, rgba(15,23,42,0.6), rgba(15,23,42,0.9)), url('https://images.unsplash.com/photo-1542314831-c6a4d27ce6a2?q=80&w=2070&auto=format&fit=crop')`,
        backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat'
      }}
    >
      <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, type: 'spring' }}>
        <Card sx={{ 
          maxWidth: 420, width: '100%', p: 3, borderRadius: 4, 
          background: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <Box sx={{
                  width: 64, height: 64, borderRadius: '20px', background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 25px rgba(99,102,241,0.5)', mb: 1
                }}>
                <HotelRounded sx={{ color: '#fff', fontSize: 36 }} />
              </Box>
              <Typography variant="h4" fontWeight={900} letterSpacing="-0.5px">HotelPro</Typography>
              <Typography variant="body2" color="text.secondary">Corporate Property Management</Typography>
            </Box>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <Controller name="email" control={control} rules={{ required: 'Email is required' }} render={({ field }) => (
                  <TextField {...field} label="Email Address" variant="outlined" fullWidth error={!!errors.email} helperText={errors.email?.message}
                    InputProps={{ startAdornment: <InputAdornment position="start"><EmailRounded color="action" /></InputAdornment> }} />
              )} />
              <Controller name="password" control={control} rules={{ required: 'Password is required' }} render={({ field }) => (
                  <TextField {...field} label="Password" type={showPassword ? 'text' : 'password'} variant="outlined" fullWidth error={!!errors.password} helperText={errors.password?.message}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><LockRounded color="action" /></InputAdornment>,
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton>
                        </InputAdornment>
                      ),
                    }} />
              )} />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, background: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)', p: 1.5, borderRadius: 2 }}>
                <Typography variant="body1" fontWeight={700} sx={{ minWidth: '80px', textAlign: 'center' }}>
                  {num1} + {num2} =
                </Typography>
                <TextField 
                  size="small" placeholder="Captcha" value={captchaInput} 
                  onChange={(e) => setCaptchaInput(e.target.value)} required autoComplete="off" 
                  sx={{ flex: 1 }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: -1 }}>
                <Link to="/register" style={{ textDecoration: 'none', color: theme.palette.primary.main, fontSize: '0.875rem', fontWeight: 600 }}>Create Account</Link>
                <Link to="/forgot-password" style={{ textDecoration: 'none', color: theme.palette.text.secondary, fontSize: '0.875rem', fontWeight: 500 }}>Forgot Password?</Link>
              </Box>

              <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ height: 48, fontSize: '1rem', borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Sign In Securely'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  )
}
