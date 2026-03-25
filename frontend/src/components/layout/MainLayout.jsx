import React, { useState } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const DRAWER_WIDTH = 260
const MINI_WIDTH = 72

export default function MainLayout({ children, toggleTheme, mode }) {
  const theme = useTheme()
  const location = useLocation()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))
  const [open, setOpen] = useState(!isMobile)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggle = () => {
    if (isMobile) setMobileOpen(p => !p)
    else setOpen(p => !p)
  }

  const sidebarWidth = open ? DRAWER_WIDTH : MINI_WIDTH

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Sidebar
        open={open}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        drawerWidth={DRAWER_WIDTH}
        miniWidth={MINI_WIDTH}
        isMobile={isMobile}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          width: isMobile ? '100%' : `calc(100% - ${sidebarWidth}px)`,
          maxWidth: '100%',
        }}
      >
        <Topbar onMenuClick={toggle} toggleTheme={toggleTheme} mode={mode} sidebarWidth={sidebarWidth} isMobile={isMobile} />
        <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, mt: '64px', overflowX: 'hidden' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              style={{ width: '100%', height: '100%' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  )
}
