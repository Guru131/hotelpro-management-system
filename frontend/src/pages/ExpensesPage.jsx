import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, DeleteRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { expenseAPI, propertyAPI } from '../api/api'

export default function ExpensesPage() {
  const { enqueueSnackbar } = useSnackbar()
  const [expenses, setExpenses] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { propertyId: '', category: 'MAINTENANCE', description: '', amount: 0, expenseDate: new Date().toISOString().split('T')[0], vendorName: '' }
  })

  useEffect(() => {
    propertyAPI.getAll({ size: 100 }).then(res => setProperties(res.data.data.content))
    loadExpenses()
  }, [])

  const loadExpenses = async () => {
    setLoading(true)
    try {
      const res = await expenseAPI.getAll({ size: 100 })
      setExpenses(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = () => {
    reset({ propertyId: properties[0]?.id || '', category: 'MAINTENANCE', description: '', amount: 0, expenseDate: new Date().toISOString().split('T')[0], vendorName: '' })
    setOpenDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      await expenseAPI.create(data)
      enqueueSnackbar('Expense recorded', { variant: 'success' })
      setOpenDialog(false)
      loadExpenses()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await expenseAPI.delete(id)
        enqueueSnackbar('Expense deleted', { variant: 'success' })
        loadExpenses()
      } catch (err) {
        enqueueSnackbar('Delete failed', { variant: 'error' })
      }
    }
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'property.name', headerName: 'Property', width: 160, valueGetter: (params) => params.row?.property?.name },
    { field: 'category', headerName: 'Category', width: 140 },
    { field: 'description', headerName: 'Description', flex: 1, minWidth: 200 },
    {
      field: 'expenseDate', headerName: 'Date', width: 120,
      renderCell: (params) => new Date(params.value).toLocaleDateString()
    },
    {
      field: 'amount', headerName: 'Amount (₹)', width: 120,
      renderCell: (params) => <Typography fontWeight={800} color="error.main">₹{params.value}</Typography>
    },
    { field: 'vendorName', headerName: 'Vendor', width: 150 },
    {
      field: 'actions', headerName: 'Actions', width: 90, sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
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
        <Typography variant="h5" fontWeight={700}>Expense Tracker</Typography>
        <Button variant="contained" startIcon={<AddRounded />} onClick={handleOpenDialog}>
          Record Expense
        </Button>
      </Box>

      <Card sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={expenses}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Record New Expense</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller name="propertyId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Property" required fullWidth>
                {properties.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
              </TextField>
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="category" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} select label="Category" required fullWidth>
                    {['MAINTENANCE', 'UTILITY', 'SALARY', 'GROCERY', 'MARKETING', 'EQUIPMENT', 'OTHER'].map(t => <MenuItem key={t} value={t}>{t.replace('_', ' ')}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="amount" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} label="Amount (₹)" type="number" required fullWidth />
                )} />
              </Grid>
            </Grid>
            <Controller name="description" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Description" required fullWidth />
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="expenseDate" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} label="Expense Date" type="date" required fullWidth InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="vendorName" control={control} render={({ field }) => (
                  <TextField {...field} label="Vendor / Payee Name" fullWidth />
                )} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="error">Save Expense</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
