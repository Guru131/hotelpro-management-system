import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Card, CardContent, Typography, TextField, Button,
  InputAdornment, useTheme
} from '@mui/material'
import { EmailRounded, LockResetRounded, ArrowBackRounded } from '@mui/icons-material'
import { authAPI } from '../api/api'
import { useSnackbar } from 'notistack'
import { motion } from 'framer-motion'

export default function ForgotPasswordPage() {
  const theme = useTheme()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()
  
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      await authAPI.forgotPassword({ email })
      enqueueSnackbar('If an account exists, a password reset link has been sent to your email!', { variant: 'success' })
      navigate('/login')
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to send recovery link', { variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
        backgroundImage: `linear-gradient(to top, rgba(15,23,42,0.9), rgba(15,23,42,0.5)), url('https://images.unsplash.com/photo-1542314831-c6a4d27ce6a2?q=80&w=2070&auto=format&fit=crop')`,
        backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat'
      }}
    >
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
        <Card sx={{ 
          maxWidth: 400, width: '100%', p: 3, borderRadius: 4, 
          background: theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <Box sx={{
                  width: 64, height: 64, borderRadius: '20px', background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 25px rgba(245,158,11,0.5)', mb: 1
                }}>
                <LockResetRounded sx={{ color: '#fff', fontSize: 36 }} />
              </Box>
              <Typography variant="h5" fontWeight={900} letterSpacing="-0.5px">Reset Password</Typography>
              <Typography variant="body2" color="text.secondary">Enter your email to receive recovery instructions.</Typography>
            </Box>

            <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <TextField 
                label="Email Address" variant="outlined" fullWidth required 
                value={email} onChange={(e) => setEmail(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><EmailRounded color="action" /></InputAdornment> }} 
              />

              <Button type="submit" variant="contained" color="warning" size="large" disabled={isSubmitting} sx={{ height: 48, fontSize: '1rem', borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                {isSubmitting ? 'Sending...' : 'Send Recovery Link'}
              </Button>

              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', color: theme.palette.text.secondary, fontWeight: 600 }}>
                  <ArrowBackRounded fontSize="small" /> Back to Login
                </Link>
              </Box>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  )
}
