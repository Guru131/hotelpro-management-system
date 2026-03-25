import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, EditRounded, DeleteRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { roomAPI, propertyAPI } from '../api/api'

export default function RoomsPage() {
  const [searchParams] = useSearchParams()
  const initialPropertyId = searchParams.get('propertyId')
  const { enqueueSnackbar } = useSnackbar()
  const [rooms, setRooms] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { propertyId: initialPropertyId || '', roomNumber: '', roomType: 'SINGLE', acType: 'NON_AC', capacity: 1, monthlyRent: 0, status: 'VACANT' }
  })

  useEffect(() => {
    propertyAPI.getAll({ size: 100 }).then(res => setProperties(res.data.data.content))
    loadRooms()
  }, [])

  const loadRooms = async () => {
    setLoading(true)
    try {
      const res = await roomAPI.getAll({ size: 100 })
      setRooms(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (room = null) => {
    setSelectedRoom(room)
    if (room) {
      reset(room)
    } else {
      reset({ propertyId: initialPropertyId || properties[0]?.id || '', roomNumber: '', roomType: 'SINGLE', acType: 'NON_AC', capacity: 1, monthlyRent: '', status: 'VACANT' })
    }
    setOpenDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      if (selectedRoom) {
        await roomAPI.update(selectedRoom.id, data)
        enqueueSnackbar('Room updated', { variant: 'success' })
      } else {
        await roomAPI.create(data)
        enqueueSnackbar('Room created', { variant: 'success' })
      }
      setOpenDialog(false)
      loadRooms()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this room?')) {
      try {
        await roomAPI.delete(id)
        enqueueSnackbar('Room deleted', { variant: 'success' })
        loadRooms()
      } catch (err) {
        enqueueSnackbar('Delete failed', { variant: 'error' })
      }
    }
  }

  const columns = [
    { field: 'propertyName', headerName: 'Property', width: 160 },
    { field: 'roomNumber', headerName: 'Room No.', width: 100 },
    { field: 'roomType', headerName: 'Type', width: 120 },
    { field: 'acType', headerName: 'AC/Non-AC', width: 100 },
    { field: 'capacity', headerName: 'Capacity', width: 90 },
    {
      field: 'monthlyRent', headerName: 'Rent (₹)', width: 100,
      renderCell: (params) => <Typography fontWeight={700}>₹{params.value}</Typography>
    },
    {
      field: 'status', headerName: 'Status', width: 120,
      renderCell: (params) => {
        const colors = { VACANT: 'success', OCCUPIED: 'error', RESERVED: 'warning', MAINTENANCE: 'default' }
        return <Chip label={params.value} size="small" color={colors[params.value] || 'default'} sx={{ fontWeight: 600 }} />
      }
    },
    {
      field: 'actions', headerName: 'Actions', width: 100, sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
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
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Room Management</Typography>
        <Button variant="contained" startIcon={<AddRounded />} onClick={() => handleOpenDialog()}>
          Add Room
        </Button>
      </Box>

      <Card sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={rooms}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>{selectedRoom ? 'Edit Room' : 'Add New Room'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller name="propertyId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Property" required fullWidth>
                {properties.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="roomNumber" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} label="Room Number" required fullWidth />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="capacity" control={control} render={({ field }) => (
                  <TextField {...field} label="Capacity" type="number" fullWidth />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="roomType" control={control} render={({ field }) => (
                  <TextField {...field} select label="Room Type" fullWidth>
                    {['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="acType" control={control} render={({ field }) => (
                  <TextField {...field} select label="AC Type" fullWidth>
                    <MenuItem value="AC">AC</MenuItem>
                    <MenuItem value="NON_AC">Non-AC</MenuItem>
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="monthlyRent" control={control} render={({ field }) => (
                  <TextField {...field} label="Monthly Rent (₹)" type="number" fullWidth />
                )} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save Room</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
