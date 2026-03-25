import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, EditRounded, DeleteRounded, RoomPreferencesRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { propertyAPI } from '../api/api'
import useAuthStore from '../store/authStore'
import { useNavigate } from 'react-router-dom'

export default function PropertiesPage() {
  const { enqueueSnackbar } = useSnackbar()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const isAdminOrManager = user?.roles?.some(r => ['ADMIN', 'MANAGER'].includes(r))
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedProp, setSelectedProp] = useState(null)

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { name: '', type: 'HOSTEL', address: '', city: '', state: '', totalFloors: 1 }
  })

  const loadProperties = async () => {
    setLoading(true)
    try {
      const res = await propertyAPI.getAll({ size: 100 })
      setProperties(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProperties() }, [])

  const handleOpenDialog = (prop = null) => {
    setSelectedProp(prop)
    if (prop) {
      reset(prop)
    } else {
      reset({ name: '', type: 'HOSTEL', address: '', city: '', state: '', totalFloors: 1, ownerId: user.id })
    }
    setOpenDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, ownerId: user.id }
      if (selectedProp) {
        await propertyAPI.update(selectedProp.id, payload)
        enqueueSnackbar('Property updated', { variant: 'success' })
      } else {
        await propertyAPI.create(payload)
        enqueueSnackbar('Property created', { variant: 'success' })
      }
      setOpenDialog(false)
      loadProperties()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this property (soft delete)?')) {
      try {
        await propertyAPI.delete(id)
        enqueueSnackbar('Property deleted', { variant: 'success' })
        loadProperties()
      } catch (err) {
        enqueueSnackbar('Delete failed', { variant: 'error' })
      }
    }
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Property Name', flex: 1, minWidth: 150 },
    {
      field: 'type',
      headerName: 'Type',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
      )
    },
    { field: 'city', headerName: 'City', width: 130 },
    { field: 'totalFloors', headerName: 'Floors', width: 80 },
    { field: 'totalRooms', headerName: 'Rooms', width: 80 },
    {
      field: 'vacantRooms', headerName: 'Vacant', width: 80,
      renderCell: (params) => <Typography fontWeight={700} color="success.main">{params.value}</Typography>
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="View Rooms">
            <IconButton size="small" color="secondary" onClick={() => navigate(`/rooms?propertyId=${params.row.id}`)}>
              <RoomPreferencesRounded fontSize="small" />
            </IconButton>
          </Tooltip>
          {isAdminOrManager && (
            <>
              <Tooltip title="Edit">
                <IconButton size="small" color="info" onClick={() => handleOpenDialog(params.row)}>
                  <EditRounded fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton size="small" color="error" onClick={() => handleDelete(params.row.id)}>
                  <DeleteRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Property Management</Typography>
        {isAdminOrManager && (
          <Button variant="contained" startIcon={<AddRounded />} onClick={() => handleOpenDialog()} sx={{ borderRadius: 2, px: 3 }}>
            Add Property
          </Button>
        )}
      </Box>

      <Card sx={{ height: 600, width: '100%', borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <DataGrid
          rows={properties}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          {selectedProp ? 'Edit Property' : 'Add New Property'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 3 }}>
            <Controller name="name" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Property Name" required fullWidth />
            )} />
            <Controller name="address" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Full Physical Address" required fullWidth multiline rows={2} />
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="type" control={control} render={({ field }) => (
                  <TextField {...field} label="Type (HOSTEL/PG/HOTEL)" fullWidth />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="totalFloors" control={control} render={({ field }) => (
                  <TextField {...field} label="Total Floors" type="number" fullWidth />
                )} />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="city" control={control} render={({ field }) => (
                  <TextField {...field} label="City" fullWidth />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="state" control={control} render={({ field }) => (
                  <TextField {...field} label="State" fullWidth />
                )} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save Property</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
