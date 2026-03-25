import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Drawer, Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, Tooltip, useTheme
} from '@mui/material'
import {
  DashboardRounded, PeopleRounded, ApartmentRounded, MeetingRoomRounded,
  EventAvailableRounded, PaymentRounded, ReceiptLongRounded, NotificationsRounded,
  AssessmentRounded, HotelRounded
} from '@mui/icons-material'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../store/authStore'

const navItems = [
  { label: 'Dashboard',     path: '/dashboard',      icon: <DashboardRounded /> },
  { label: 'Users',         path: '/users',          icon: <PeopleRounded /> },
  { label: 'Properties',    path: '/properties',     icon: <ApartmentRounded /> },
  { label: 'Book Room',     path: '/book-room',      icon: <HotelRounded /> },
  { label: 'Rooms',         path: '/rooms',          icon: <MeetingRoomRounded /> },
  { label: 'Bookings',      path: '/bookings',       icon: <EventAvailableRounded /> },
  { label: 'Payments',      path: '/payments',       icon: <PaymentRounded /> },
  { label: 'Expenses',      path: '/expenses',       icon: <ReceiptLongRounded /> },
  { label: 'Notifications', path: '/notifications',  icon: <NotificationsRounded /> },
  { label: 'Reports',       path: '/reports',        icon: <AssessmentRounded /> },
]

function SidebarContent({ open, drawerWidth, miniWidth }) {
  const location = useLocation()
  const navigate = useNavigate()
  const theme = useTheme()
  const user = useAuthStore(s => s.user)

  const width = open ? drawerWidth : miniWidth

  return (
    <Box
      sx={{
        width,
        transition: 'width 0.25s ease',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: open ? 2.5 : 1.5,
          py: 2.5,
          minHeight: 64,
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
          }}
        >
          <HotelRounded sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1, color: 'text.primary' }}>
                HotelPro
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                Management System
              </Typography>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>

      <Divider sx={{ mx: 1.5, opacity: 0.5 }} />

      {/* Navigation */}
      <List sx={{ flexGrow: 1, px: 1, py: 1 }}>
        {navItems.filter(item => {
          const isAdminOrRep = user?.roles?.some(r => ['ADMIN', 'MANAGER', 'RECEPTIONIST'].includes(r));
          if (isAdminOrRep) return true;
          return ['Dashboard', 'Book Room', 'Bookings', 'Payments', 'Notifications'].includes(item.label);
        }).map((item) => {
          const active = location.pathname === item.path
          return (
            <Tooltip key={item.path} title={!open ? item.label : ''} placement="right">
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: '10px',
                    minHeight: 44,
                    px: open ? 1.5 : 1,
                    justifyContent: open ? 'flex-start' : 'center',
                    background: active
                      ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(79,70,229,0.15))'
                      : 'transparent',
                    border: active ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                    '&:hover': {
                      background: active
                        ? 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(79,70,229,0.2))'
                        : 'rgba(99,102,241,0.08)',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: open ? 36 : 'unset',
                      color: active ? '#6366F1' : 'text.secondary',
                      '& svg': { fontSize: 20 },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <AnimatePresence>
                    {open && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <ListItemText
                          primary={item.label}
                          primaryTypographyProps={{
                            fontSize: '0.875rem',
                            fontWeight: active ? 700 : 500,
                            color: active ? '#6366F1' : 'text.primary',
                          }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </ListItemButton>
              </ListItem>
            </Tooltip>
          )
        })}
      </List>

      <Divider sx={{ mx: 1.5, opacity: 0.5 }} />

      {/* User info */}
      <Box
        sx={{
          px: open ? 2 : 1,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          justifyContent: open ? 'flex-start' : 'center',
        }}
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            fontSize: '0.875rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
            flexShrink: 0,
          }}
        >
          {user?.name?.[0]?.toUpperCase() || 'A'}
        </Avatar>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 140 }}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.roles?.[0]}
              </Typography>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Box>
  )
}

export default function Sidebar({ open, mobileOpen, onMobileClose, drawerWidth, miniWidth, isMobile }) {
  const theme = useTheme()

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' } }}
      >
        <SidebarContent open={true} drawerWidth={drawerWidth} miniWidth={miniWidth} />
      </Drawer>
    )
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? drawerWidth : miniWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : miniWidth,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflow: 'hidden',
        },
      }}
    >
      <SidebarContent open={open} drawerWidth={drawerWidth} miniWidth={miniWidth} />
    </Drawer>
  )
}
