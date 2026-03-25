import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, Chip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Grid, MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { SendRounded, DoneAllRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { notificationAPI, userAPI } from '../api/api'
import useAuthStore from '../store/authStore'

export default function NotificationsPage() {
  const { enqueueSnackbar } = useSnackbar()
  const user = useAuthStore(s => s.user)
  const [notifications, setNotifications] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)

  const isAdminOrManager = useAuthStore(s => s.hasAnyRole('ADMIN', 'MANAGER'))

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { userId: '', title: '', message: '', type: 'GENERAL', channel: 'EMAIL' }
  })

  useEffect(() => {
    if (isAdminOrManager) {
      userAPI.getAll({ size: 100 }).then(res => setUsers(res.data.data.content))
    }
    loadNotifications()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const res = await notificationAPI.getForUser(user.id, { size: 100 })
      setNotifications(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead(user.id)
      enqueueSnackbar('All marked as read', { variant: 'success' })
      loadNotifications()
    } catch (err) {
      enqueueSnackbar('Failed to update', { variant: 'error' })
    }
  }

  const onSubmit = async (data) => {
    try {
      await notificationAPI.send(data)
      enqueueSnackbar('Notification dispatched successfully', { variant: 'success' })
      setOpenDialog(false)
      if (data.userId === user.id) loadNotifications()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error sending notification', { variant: 'error' })
    }
  }

  const columns = [
    { field: 'createdAt', headerName: 'Date', width: 150, renderCell: (p) => new Date(p.value).toLocaleString() },
    { field: 'title', headerName: 'Subject', width: 200, renderCell: (p) => <Typography fontWeight={600}>{p.value}</Typography> },
    { field: 'message', headerName: 'Message / Content', flex: 1, minWidth: 250 },
    {
      field: 'type', headerName: 'Type', width: 150,
      renderCell: (p) => <Chip label={p.value} size="small" variant="outlined" />
    },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: (p) => (
        <Chip
          label={p.value === 'READ' ? 'Read' : p.value}
          size="small"
          color={p.value === 'SENT' ? 'warning' : p.value === 'READ' ? 'default' : 'error'}
        />
      )
    }
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>My Notifications</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {isAdminOrManager && (
            <Button variant="contained" color="primary" startIcon={<SendRounded />} onClick={() => { reset(); setOpenDialog(true) }}>
              Send Alert
            </Button>
          )}
          <Button variant="outlined" color="primary" startIcon={<DoneAllRounded />} onClick={handleMarkAllRead}>
            Mark All Read
          </Button>
        </Box>
      </Box>

      <Card sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={notifications}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      {isAdminOrManager && (
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle fontWeight={700}>Send Custom Notification</DialogTitle>
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Controller name="userId" control={control} rules={{ required: true }} render={({ field }) => (
                <TextField {...field} select label="Select Recipient (User/Tenant)" required fullWidth>
                  {users.map(u => <MenuItem key={u.id} value={u.id}>{u.name} ({u.email})</MenuItem>)}
                </TextField>
              )} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Controller name="type" control={control} rules={{ required: true }} render={({ field }) => (
                    <TextField {...field} select label="Notification Type" required fullWidth>
                      {['GENERAL', 'RENT_REMINDER', 'MAINTENANCE_ALERT', 'POLICY_UPDATE'].map(t => <MenuItem key={t} value={t}>{t.replace('_', ' ')}</MenuItem>)}
                    </TextField>
                  )} />
                </Grid>
                <Grid item xs={6}>
                  <Controller name="channel" control={control} rules={{ required: true }} render={({ field }) => (
                    <TextField {...field} select label="Delivery Channel" required fullWidth>
                      {['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP'].map(t => <MenuItem key={t} value={t}>{t.replace('_', ' ')}</MenuItem>)}
                    </TextField>
                  )} />
                </Grid>
              </Grid>
              <Controller name="title" control={control} rules={{ required: true }} render={({ field }) => (
                <TextField {...field} label="Message Title / Subject" required fullWidth />
              )} />
              <Controller name="message" control={control} rules={{ required: true }} render={({ field }) => (
                <TextField {...field} label="Content Body" required fullWidth multiline rows={4} />
              )} />
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
              <Button type="submit" variant="contained" color="primary">Dispatch Notification</Button>
            </DialogActions>
          </form>
        </Dialog>
      )}
    </Box>
  )
}
