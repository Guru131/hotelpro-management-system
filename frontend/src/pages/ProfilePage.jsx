import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Grid, TextField, Button, Avatar, Divider, Chip, CircularProgress
} from '@mui/material'
import { SaveRounded, PhotoCameraRounded, UploadFileRounded, DownloadRounded } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { useSnackbar } from 'notistack'
import { userAPI, documentAPI } from '../api/api'
import useAuthStore from '../store/authStore'
import { motion } from 'framer-motion'

export default function ProfilePage() {
  const { enqueueSnackbar } = useSnackbar()
  const user = useAuthStore(state => state.user)
  const setUser = useAuthStore(state => state.setUser)
  const [loading, setLoading] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingId, setUploadingId] = useState(false)
  
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      idProofType: '',
      idProofNumber: '',
      password: ''
    }
  })

  useEffect(() => {
    if (user) {
      userAPI.getMe().then(res => {
        reset({ ...res.data.data, password: '' })
      }).catch(err => {
        console.error(err)
      })
    }
  }, [user, reset])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const payload = { ...data }
      if (!payload.password) delete payload.password

      const res = await userAPI.updateMe(payload)
      enqueueSnackbar('Profile updated successfully!', { variant: 'success' })
      setUser({ ...user, name: res.data.data.name, email: res.data.data.email })
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to update profile', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      enqueueSnackbar('File size should not exceed 5MB', { variant: 'error' })
      return
    }

    const ext = file.name.split('.').pop().toLowerCase()
    if (!['jpg', 'jpeg', 'pdf'].includes(ext)) {
      enqueueSnackbar('Only JPG and PDF formats allowed', { variant: 'error' })
      return
    }

    if (type === 'profile') setUploadingPhoto(true)
    else setUploadingId(true)

    try {
      await documentAPI.upload(user.id, file, type)
      enqueueSnackbar(`${type === 'profile' ? 'Profile Photo' : 'ID Proof'} uploaded successfully!`, { variant: 'success' })
      if (type === 'profile') {
        const res = await userAPI.getMe()
        setUser({ ...user, profilePhoto: res.data.data.profilePhoto })
      }
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Upload failed', { variant: 'error' })
    } finally {
      if (type === 'profile') setUploadingPhoto(false)
      else setUploadingId(false)
    }
  }

  return (
    <Box component={motion.div} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>My Profile</Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
            <Avatar
              sx={{
                width: 120, height: 120, mb: 2, fontSize: '3rem', fontWeight: 700,
                background: 'linear-gradient(135deg, #6366F1, #4F46E5)'
              }}
              src={user?.profilePhoto ? `/api/documents/download-profile/${user.id}` : null} // Endpoint placeholder if implemented later
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </Avatar>
            <Typography variant="h6" fontWeight={700}>{user?.name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{user?.email}</Typography>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center', mb: 3 }}>
              {user?.roles?.map(role => (
                <Chip key={role} label={role} color="primary" size="small" sx={{ fontWeight: 600, letterSpacing: 0.5 }} />
              ))}
            </Box>

            <input accept="image/jpeg, image/jpg" style={{ display: 'none' }} id="photo-upload" type="file" onChange={(e) => handleFileUpload(e, 'profile')} />
            <label htmlFor="photo-upload" style={{ width: '100%' }}>
              <Button component="span" variant="outlined" startIcon={uploadingPhoto ? <CircularProgress size={20} /> : <PhotoCameraRounded />} fullWidth sx={{ borderRadius: 2 }} disabled={uploadingPhoto}>
                {uploadingPhoto ? 'Uploading...' : 'Change Photo'}
              </Button>
            </label>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ p: 4, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Personal Information</Typography>
            <Divider sx={{ mb: 4 }} />

            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller name="name" control={control} rules={{ required: true }} render={({ field }) => (
                    <TextField {...field} label="Full Name" fullWidth required />
                  )} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller name="email" control={control} rules={{ required: true }} render={({ field }) => (
                    <TextField {...field} label="Email Address" fullWidth required />
                  )} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller name="phone" control={control} render={({ field }) => (
                    <TextField {...field} label="Phone Number" fullWidth />
                  )} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller name="password" control={control} render={({ field }) => (
                    <TextField {...field} label="New Password (Leave blank)" type="password" fullWidth />
                  )} />
                </Grid>
                <Grid item xs={12}>
                  <Controller name="address" control={control} render={({ field }) => (
                    <TextField {...field} label="Full Address" fullWidth multiline rows={3} />
                  )} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller name="idProofType" control={control} render={({ field }) => (
                    <TextField {...field} label="ID Proof Type (e.g., AADHAAR)" fullWidth />
                  )} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller name="idProofNumber" control={control} render={({ field }) => (
                    <TextField {...field} label="ID Proof Number" fullWidth />
                  )} />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ border: '1px dashed #ccc', p: 3, borderRadius: 2, textAlign: 'center', bgcolor: '#fafafa' }}>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Please upload a valid ID Proof (PDF or JPG, max 5MB).
                    </Typography>
                    <input accept="image/jpeg, image/jpg, application/pdf" style={{ display: 'none' }} id="id-upload" type="file" onChange={(e) => handleFileUpload(e, 'id-proof')} />
                    <label htmlFor="id-upload">
                      <Button component="span" variant="outlined" startIcon={uploadingId ? <CircularProgress size={20} /> : <UploadFileRounded />} disabled={uploadingId}>
                        {uploadingId ? 'Uploading...' : 'Upload ID Proof'}
                      </Button>
                    </label>
                  </Box>
                </Grid>

                <Grid item xs={12} sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    startIcon={<SaveRounded />}
                    sx={{ borderRadius: 2, px: 4, py: 1.5, fontWeight: 700 }}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
