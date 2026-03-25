import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Grid, MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, PaymentRounded, DownloadRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { paymentAPI, bookingAPI } from '../api/api'

export default function PaymentsPage() {
  const { enqueueSnackbar } = useSnackbar()
  const [payments, setPayments] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [openMarkPaid, setOpenMarkPaid] = useState(false)
  const [selectedPaymentId, setSelectedPaymentId] = useState(null)

  const { control, handleSubmit, reset } = useForm({
    defaultValues: { bookingId: '', amount: 0, paymentType: 'RENT', paymentMethod: 'UPI', dueDate: '', billingMonth: '' }
  })
  
  const { control: markControl, handleSubmit: handleMarkSubmit, reset: resetMark } = useForm({
    defaultValues: { transactionId: '', paymentMethod: 'UPI' }
  })

  useEffect(() => {
    bookingAPI.getAll({ size: 100 }).then(res => setBookings(res.data.data.content.filter(b => b.status === 'OCCUPIED')))
    loadPayments()
  }, [])

  const loadPayments = async () => {
    setLoading(true)
    try {
      const res = await paymentAPI.getAll({ size: 100 })
      setPayments(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = () => {
    reset({ bookingId: '', amount: 0, paymentType: 'RENT', paymentMethod: 'UPI', dueDate: new Date().toISOString().split('T')[0], billingMonth: new Date().toISOString().slice(0, 7) })
    setOpenDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      await paymentAPI.create(data)
      enqueueSnackbar('Payment record created', { variant: 'success' })
      setOpenDialog(false)
      loadPayments()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleMarkPaidClick = (id) => {
    resetMark({ transactionId: '', paymentMethod: 'UPI' })
    setSelectedPaymentId(id)
    setOpenMarkPaid(true)
  }

  const onMarkPaidSubmit = async (data) => {
    try {
      await paymentAPI.markPaid(selectedPaymentId, data.transactionId, data.paymentMethod)
      enqueueSnackbar('Payment marked as PAID', { variant: 'success' })
      setOpenMarkPaid(false)
      loadPayments()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Failed', { variant: 'error' })
    }
  }

  const handleDownloadReceipt = async (id, paymentNumber) => {
    try {
      const res = await paymentAPI.downloadReceipt(id)
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `Receipt-${paymentNumber}.pdf`)
      document.body.appendChild(link)
      link.click()
    } catch (err) {
      enqueueSnackbar('Failed to download receipt', { variant: 'error' })
    }
  }

  const columns = [
    { field: 'paymentNumber', headerName: 'Payment No.', width: 140 },
    { field: 'tenantName', headerName: 'Tenant', width: 150 },
    { field: 'propertyName', headerName: 'Property', width: 140 },
    { field: 'billingMonth', headerName: 'Month', width: 90 },
    {
      field: 'paymentType', headerName: 'Type', width: 100,
      renderCell: (params) => <Chip label={params.value} size="small" variant="outlined" color="secondary" sx={{ fontWeight: 600 }} />
    },
    {
      field: 'amount', headerName: 'Amount (₹)', width: 120,
      renderCell: (params) => <Typography fontWeight={800}>₹{params.value}</Typography>
    },
    {
      field: 'paymentStatus', headerName: 'Status', width: 120,
      renderCell: (params) => {
        const colors = { PENDING: 'warning', PAID: 'success', OVERDUE: 'error', CANCELLED: 'default' }
        return <Chip label={params.value} size="small" color={colors[params.value] || 'default'} sx={{ fontWeight: 600 }} />
      }
    },
    { field: 'transactionId', headerName: 'TXN ID', width: 120 },
    {
      field: 'actions', headerName: 'Actions', width: 120, sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {(params.row.paymentStatus === 'PENDING' || params.row.paymentStatus === 'OVERDUE') && (
            <Tooltip title="Mark as Paid">
              <IconButton size="small" color="success" onClick={() => handleMarkPaidClick(params.row.id)}>
                <PaymentRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {params.row.paymentStatus === 'PAID' && (
            <Tooltip title="Download Receipt">
              <IconButton size="small" color="primary" onClick={() => handleDownloadReceipt(params.row.id, params.row.paymentNumber)}>
                <DownloadRounded fontSize="small" />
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
        <Typography variant="h5" fontWeight={700}>Payment Management</Typography>
        <Button variant="contained" startIcon={<AddRounded />} onClick={handleOpenDialog}>
          Generate Bill
        </Button>
      </Box>

      <Card sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={payments}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none' }}
        />
      </Card>

      {/* Generate Bill Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>Generate Payment / Rent Bill</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller name="bookingId" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Select Active Booking / Tenant" required fullWidth>
                {bookings.map(b => <MenuItem key={b.id} value={b.id}>{b.bookingNumber} - {b.tenantName} ({b.propertyName})</MenuItem>)}
              </TextField>
            )} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Controller name="paymentType" control={control} rules={{ required: true }} render={({ field }) => (
                  <TextField {...field} select label="Payment Type" required fullWidth>
                    {['RENT', 'SECURITY_DEPOSIT', 'MAINTENANCE', 'FOOD', 'OTHER'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </TextField>
                )} />
              </Grid>
              <Grid item xs={6}>
                <Controller name="billingMonth" control={control} render={({ field }) => (
                  <TextField {...field} label="Billing Month (YYYY-MM)" type="month" fullWidth InputLabelProps={{ shrink: true }} />
                )} />
              </Grid>
            </Grid>
            <Controller name="amount" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Amount (₹)" type="number" required fullWidth />
            )} />
            <Controller name="dueDate" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Due Date" type="date" required fullWidth InputLabelProps={{ shrink: true }} />
            )} />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Generate</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Mark Paid Dialog */}
      <Dialog open={openMarkPaid} onClose={() => setOpenMarkPaid(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Mark Payment as PAID</DialogTitle>
        <form onSubmit={handleMarkSubmit(onMarkPaidSubmit)}>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller name="paymentMethod" control={markControl} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Payment Method" required fullWidth>
                {['UPI', 'CASH', 'CREDIT_CARD', 'BANK_TRANSFER'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            )} />
            <Controller name="transactionId" control={markControl} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Transaction ID / Receipt No." required fullWidth />
            )} />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenMarkPaid(false)}>Cancel</Button>
            <Button type="submit" color="success" variant="contained">Confirm Payment</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
