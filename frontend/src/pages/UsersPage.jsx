import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  MenuItem
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { AddRounded, EditRounded, DeleteRounded, BlockRounded, CheckCircleRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useForm, Controller } from 'react-hook-form'
import { userAPI } from '../api/api'
import useAuthStore from '../store/authStore'

export default function UsersPage() {
  const { enqueueSnackbar } = useSnackbar()
  const loggedInUser = useAuthStore(state => state.user)
  const isAdmin = loggedInUser?.roles?.includes('ADMIN')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [openUserDialog, setOpenUserDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)

  const { control, handleSubmit, reset, setValue } = useForm({
    defaultValues: { name: '', email: '', phone: '', password: '', role: 'TENANT' }
  })

  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await userAPI.getAll({ size: 100 })
      setUsers(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadUsers() }, [])

  const handleOpenDialog = (user = null) => {
    setSelectedUser(user)
    if (user) {
      setValue('name', user.name)
      setValue('email', user.email)
      setValue('phone', user.phone || '')
      setValue('role', user.roles?.[0] || 'TENANT')
      setValue('password', '')
    } else {
      reset({ name: '', email: '', phone: '', password: '', role: 'TENANT' })
    }
    setOpenUserDialog(true)
  }

  const onSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password || undefined,
        roles: [data.role]
      }
      if (selectedUser) {
        await userAPI.update(selectedUser.id, payload)
        enqueueSnackbar('User updated', { variant: 'success' })
      } else {
        await userAPI.create(payload)
        enqueueSnackbar('User created', { variant: 'success' })
      }
      setOpenUserDialog(false)
      loadUsers()
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Error occurred', { variant: 'error' })
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      await userAPI.toggleStatus(id)
      enqueueSnackbar('Status updated', { variant: 'info' })
      loadUsers()
    } catch (err) {
      enqueueSnackbar('Failed to update status', { variant: 'error' })
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userAPI.delete(id)
        enqueueSnackbar('User deleted', { variant: 'success' })
        loadUsers()
      } catch (err) {
        enqueueSnackbar('Delete failed', { variant: 'error' })
      }
    }
  }

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 150 },
    { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    {
      field: 'roles',
      headerName: 'Role',
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value?.[0] || 'Unknown'}
          size="small"
          color={params.value?.includes('ADMIN') ? 'error' : params.value?.includes('MANAGER') ? 'secondary' : 'primary'}
          sx={{ fontWeight: 600, borderRadius: 1 }}
        />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          size="small"
          color={params.value ? 'success' : 'default'}
          sx={{ fontWeight: 600, borderRadius: 1 }}
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {/* Admins can edit others, or users can edit themselves */}
          {(isAdmin || loggedInUser?.id === params.row.id) && (
            <Tooltip title="Edit">
              <IconButton size="small" color="info" onClick={() => handleOpenDialog(params.row)}>
                <EditRounded fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          {isAdmin && (
            <>
              <Tooltip title={params.row.isActive ? 'Deactivate' : 'Activate'}>
                <IconButton size="small" color="warning" onClick={() => handleToggleStatus(params.row.id)}>
                  {params.row.isActive ? <BlockRounded fontSize="small" /> : <CheckCircleRounded fontSize="small" />}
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
        <Typography variant="h5" fontWeight={700}>User Management</Typography>
        {isAdmin && (
          <Button variant="contained" startIcon={<AddRounded />} onClick={() => handleOpenDialog()} sx={{ borderRadius: 2, px: 3 }}>
            Add User
          </Button>
        )}
      </Box>

      <Card sx={{ height: 600, width: '100%', borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <DataGrid
          rows={users}
          columns={columns}
          loading={loading}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          sx={{ border: 'none', '& .MuiDataGrid-cell:focus': { outline: 'none' } }}
        />
      </Card>

      <Dialog open={openUserDialog} onClose={() => setOpenUserDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
          {selectedUser ? 'Edit User' : 'Add New User'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 3 }}>
            <Controller name="name" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Full Name" required fullWidth />
            )} />
            <Controller name="email" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} label="Email Address" type="email" required fullWidth />
            )} />
            <Controller name="phone" control={control} render={({ field }) => (
              <TextField {...field} label="Phone Number" fullWidth />
            )} />
            <Controller name="password" control={control} rules={{ required: !selectedUser }} render={({ field }) => (
              <TextField {...field} label={selectedUser ? "New Password (Optional)" : "Password"} type="password" required={!selectedUser} fullWidth />
            )} />
            <Controller name="role" control={control} rules={{ required: true }} render={({ field }) => (
              <TextField {...field} select label="Role" required fullWidth>
                <MenuItem value="ADMIN">Admin</MenuItem>
                <MenuItem value="MANAGER">Manager</MenuItem>
                <MenuItem value="RECEPTIONIST">Receptionist</MenuItem>
                <MenuItem value="TENANT">Tenant</MenuItem>
              </TextField>
            )} />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenUserDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save User</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
