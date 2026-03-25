import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, BlockRounded, CheckCircleRounded, EditRounded, MeetingRoomRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { bookingAPI, propertyAPI, roomAPI, userAPI } from '../api/api'
import useAuthStore from '../store/authStore'

export default function BookingsPage() {
  const { enqueueSnackbar } = useSnackbar()
  const user = useAuthStore(state => state.user)
  const isAdminOrRep = user?.roles?.some(r => ['ADMIN', 'MANAGER', 'RECEPTIONIST'].includes(r))
  const [bookings, setBookings] = useState([])
  const [properties, setProperties] = useState([])
  const [rooms, setRooms] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)

  const { control, handleSubmit, reset, watch } = useForm({
    defaultValues: { propertyId: '', roomId: '', tenantId: '', checkInDate: '', checkOutDate: '', advanceAmount: 0 }
  })
  
  const selectedProperty = watch('propertyId')

  useEffect(() => {
    propertyAPI.getAll({ size: 100 }).then(res => setProperties(res.data.data.content))
    if (isAdminOrRep) {
      userAPI.getAll({ size: 100 }).then(res => setUsers(res.data.data.content))
    } else {
      setUsers([{ id: user.id, name: user.name, email: user.email }])
    }
    loadBookings()
  }, [])

  useEffect(() => {
    if (selectedProperty) {
      roomAPI.getByProperty(selectedProperty, { size: 100 })
        .then(res => setRooms(res.data.data.content.filter(r => r.status === 'VACANT')))
    }
  }, [selectedProperty])

  const loadBookings = async () => {
    setLoading(true)
    try {
      const res = isAdminOrRep
        ? await bookingAPI.getAll({ size: 100 })
        : await bookingAPI.getByTenant(user.id, { size: 100 })
      setBookings(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = () => {
    reset({ propertyId: '', roomId: '', tenantId: isAdminOrRep ? '' : user.id, checkInDate: '', checkOutDate: '', advanceAmount: 0 })
    setOpenDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      await bookingAPI.create(data)
      enqueueSnackbar('Booking created', { variant: 'success' })
      setOpenDialog(false)
      loadBookings()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleStatusUpdate = async (id, action) => { // action: 'check-in', 'check-out', 'cancel', 'approve', 'reject'
    try {
      if (action === 'check-in') await bookingAPI.checkIn(id)
      else if (action === 'check-out') await bookingAPI.checkOut(id)
      else if (action === 'cancel') await bookingAPI.cancel(id)
      else if (action === 'approve') await bookingAPI.approve(id, "Approved by Staff")
      else if (action === 'reject') await bookingAPI.reject(id, "Rejected by Staff")

      enqueueSnackbar(`Successfully updated booking`, { variant: 'success' })
      loadBookings()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Update failed', { variant: 'error' })
    }
  }

  const columns = [
    { field: 'bookingNumber', headerName: 'Booking No.', width: 140 },
    { field: 'tenantName', headerName: 'Tenant', width: 140 },
    { field: 'propertyName', headerName: 'Property', width: 140 },
    { field: 'roomNumber', headerName: 'Room', width: 90 },
    {
      field: 'checkInDate', headerName: 'Check In', width: 110,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    {
      field: 'status', headerName: 'Status', width: 130,
      renderCell: (params) => {
        const colors = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'error', RESERVED: 'secondary', OCCUPIED: 'info', CHECKED_OUT: 'success', CANCELLED: 'error' }
        return <Chip label={params.value} size="small" color={colors[params.value] || 'default'} sx={{ fontWeight: 600 }} />
      }
    },
    {
      field: 'actions', headerName: 'Actions', width: 180, sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {params.row.status === 'PENDING' && isAdminOrRep && (
            <>
              <Tooltip title="Approve">
                <IconButton size="small" color="success" onClick={() => handleStatusUpdate(params.row.id, 'approve')}>
                  <CheckCircleRounded fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Reject">
                <IconButton size="small" color="error" onClick={() => handleStatusUpdate(params.row.id, 'reject')}>
                  <BlockRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
          {(params.row.status === 'RESERVED' || params.row.status === 'APPROVED') && isAdminOrRep && (
            <Tooltip title="Check In">
              <IconButton size="small" color="primary" onClick={() => handleStatusUpdate(params.row.id, 'check-in')}>
                <MeetingRoomRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {params.row.status === 'OCCUPIED' && isAdminOrRep && (
            <Tooltip title="Check Out">
              <IconButton size="small" color="success" onClick={() => handleStatusUpdate(params.row.id, 'check-out')}>
                <CheckCircleRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {['PENDING', 'RESERVED', 'APPROVED'].includes(params.row.status) && (
            <Tooltip title="Cancel Booking">
              <IconButton size="small" color="error" onClick={() => handleStatusUpdate(params.row.id, 'cancel')}>
                <BlockRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Booking Management</Typography>
        <Button variant="contained" startIcon={<AddRounded />} onClick={handleOpenDialog}>
          New Booking
        </Button>
      </Box>

      <Card sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={bookings}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Create New Booking</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller name="tenantId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Tenant" required fullWidth disabled={!isAdminOrRep}>
                {users.map(u => <MenuItem key={u.id} value={u.id}>{u.name} ({u.email})</MenuItem>)}
              </TextField>
            )} />
            <Controller name="propertyId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Property" required fullWidth>
                {properties.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>
            )} />
            <Controller name="roomId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Vacant Room" required fullWidth disabled={!selectedProperty}>
                {rooms.map(r => <MenuItem key={r.id} value={r.id}>{r.roomNumber} - {r.roomType} (₹{r.monthlyRent})</MenuItem>)}
              </TextField>
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="checkInDate" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} label="Check-In Date" type="date" required fullWidth InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="checkOutDate" control={control} render={({ field }) => (
                  <TextField {...field} label="Expected Check-Out" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
            </Grid>
            <Controller name="advanceAmount" control={control} render={({ field }) => (
              <TextField {...field} label="Advance Payment (₹)" type="number" fullWidth />
            )} />
            
            {selectedProperty && rooms.length === 0 && (
              <Typography color="error" variant="body2" fontWeight={600}>
                No Rooms Available for the selected property.
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={selectedProperty && rooms.length === 0}>
              Create Booking
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
