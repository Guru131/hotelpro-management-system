import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, CardContent, Grid, Button, Skeleton, Tabs, Tab
} from '@mui/material'
import { DownloadRounded } from '@mui/icons-material'
import { DataGrid, GridToolbar } from '@mui/x-data-grid'
import { useSnackbar } from 'notistack'
import * as XLSX from 'xlsx'
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { paymentAPI, expenseAPI, propertyAPI } from '../api/api'

export default function ReportsPage() {
  const { enqueueSnackbar } = useSnackbar()
  const [tab, setTab] = useState(0)
  const [payments, setPayments] = useState([])
  const [expenses, setExpenses] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      paymentAPI.getAll({ size: 500 }),
      expenseAPI.getAll({ size: 500 }),
      propertyAPI.getAll({ size: 100 })
    ]).then(([payRes, expRes, propRes]) => {
      setPayments(payRes.data.data.content)
      setExpenses(expRes.data.data.content)
      setProperties(propRes.data.data.content)
      setLoading(false)
    }).catch(err => {
      enqueueSnackbar('Failed to load report data', { variant: 'error' })
      setLoading(false)
    })
  }, [enqueueSnackbar])

  const exportExcel = (data, filename) => {
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Report')
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const exportPDF = (title, columns, rows, filename) => {
    const doc = new jsPDF()
    doc.text(title, 14, 15)
    doc.autoTable({
      head: [columns.map(c => c.headerName)],
      body: rows.map(r => columns.map(c => r[c.field] || '')),
      startY: 20
    })
    doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const handleExport = (format) => {
    if (tab === 0) { // Revenue
      const data = payments.map(p => ({
        PaymentNo: p.paymentNumber, Tenant: p.tenantName, Property: p.propertyName,
        Month: p.billingMonth, Type: p.paymentType, Status: p.paymentStatus,
        Amount: p.amount, Date: p.paidDate || p.createdAt
      }))
      const cols = [
        { field: 'PaymentNo', headerName: 'Payment No.' }, { field: 'Tenant', headerName: 'Tenant' },
        { field: 'Property', headerName: 'Property' }, { field: 'Month', headerName: 'Month' },
        { field: 'Type', headerName: 'Type' }, { field: 'Status', headerName: 'Status' },
        { field: 'Amount', headerName: 'Amount' }
      ]
      format === 'EXCEL' ? exportExcel(data, 'Revenue_Report') : exportPDF('Revenue Report', cols, data, 'Revenue_Report')
    } else if (tab === 1) { // Expenses
      const data = expenses.map(e => ({
        ID: e.id, Property: e.property?.name, Category: e.category,
        Description: e.description, Amount: e.amount, Date: e.expenseDate, Vendor: e.vendorName
      }))
      const cols = [
        { field: 'ID', headerName: 'ID' }, { field: 'Property', headerName: 'Property' },
        { field: 'Category', headerName: 'Category' }, { field: 'Amount', headerName: 'Amount' },
        { field: 'Date', headerName: 'Date' }, { field: 'Vendor', headerName: 'Vendor' }
      ]
      format === 'EXCEL' ? exportExcel(data, 'Expense_Report') : exportPDF('Expense Report', cols, data, 'Expense_Report')
    }
  }

  const colRevenue = [
    { field: 'paymentNumber', headerName: 'Payment No.', width: 140 },
    { field: 'tenantName', headerName: 'Tenant', width: 150 },
    { field: 'propertyName', headerName: 'Property', width: 150 },
    { field: 'billingMonth', headerName: 'Month', width: 100 },
    { field: 'paymentType', headerName: 'Type', width: 120 },
    { field: 'paymentStatus', headerName: 'Status', width: 100 },
    { field: 'amount', headerName: 'Amount (₹)', width: 120, renderCell: p => <Typography fontWeight={700}>₹{p.value}</Typography> },
  ]

  const colExpense = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'property.name', headerName: 'Property', width: 150, valueGetter: p => p.row.property?.name },
    { field: 'category', headerName: 'Category', width: 150 },
    { field: 'description', headerName: 'Description', flex: 1 },
    { field: 'amount', headerName: 'Amount (₹)', width: 120, renderCell: p => <Typography fontWeight={700} color="error.main">₹{p.value}</Typography> },
    { field: 'expenseDate', headerName: 'Date', width: 120 },
  ]

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Reports & Exports</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<DownloadRounded />} onClick={() => handleExport('EXCEL')}>
            Export Excel
          </Button>
          <Button variant="contained" startIcon={<DownloadRounded />} onClick={() => handleExport('PDF')}>
            Export PDF
          </Button>
        </Box>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Revenue / Payments Ledger" />
          <Tab label="Expense Ledger" />
        </Tabs>
      </Card>

      <Card sx={{ height: 600, width: '100%' }}>
        {loading ? (
          <Box p={3}><Skeleton variant="rounded" height={500} /></Box>
        ) : (
          <DataGrid
            rows={tab === 0 ? payments : expenses}
            columns={tab === 0 ? colRevenue : colExpense}
            disableRowSelectionOnClick
            pageSizeOptions={[20, 50, 100]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            slots={{ toolbar: GridToolbar }}
            slotProps={{ toolbar: { showQuickFilter: true } }}
            sx={{ border: 'none' }}
          />
        )}
      </Card>
    </Box>
  )
}
