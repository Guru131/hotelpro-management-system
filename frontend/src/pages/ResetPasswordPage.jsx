import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Box, Card, CardContent, Typography, TextField, Button,
  useTheme
} from '@mui/material'
import { LockResetRounded, VpnKeyRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { motion } from 'framer-motion'
import { authAPI } from '../api/api'

export default function ResetPasswordPage() {
  const theme = useTheme()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const { enqueueSnackbar } = useSnackbar()

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      enqueueSnackbar('Passwords do not match', { variant: 'error' })
      return
    }

    setIsSubmitting(true)
    try {
      await authAPI.resetPassword({ token, newPassword })
      enqueueSnackbar('Password successfully reset. You may now login.', { variant: 'success' })
      navigate('/login')
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Invalid or expired token', { variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!token) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="h5" color="error">Invalid Request: Missing Token</Typography>
      </Box>
    )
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
                  width: 64, height: 64, borderRadius: '20px', background: 'linear-gradient(135deg, #10B981, #059669)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 25px rgba(16,185,129,0.5)', mb: 1
                }}>
                <LockResetRounded sx={{ color: '#fff', fontSize: 36 }} />
              </Box>
              <Typography variant="h5" fontWeight={900} letterSpacing="-0.5px">Set New Password</Typography>
              <Typography variant="body2" color="text.secondary">Enter your new secure password below.</Typography>
            </Box>

            <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <TextField
                label="New Password" type="password" variant="outlined" fullWidth required
                value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
              />
              <TextField
                label="Confirm Password" type="password" variant="outlined" fullWidth required
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <Button type="submit" variant="contained" color="success" size="large" disabled={isSubmitting} sx={{ height: 48, fontSize: '1rem', borderRadius: 2, textTransform: 'none', fontWeight: 700 }}>
                {isSubmitting ? 'Saving...' : 'Confirm New Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  )
}
