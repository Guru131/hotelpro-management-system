import React, { useEffect, useState } from 'react'
import { Box, Grid, Card, CardContent, CardMedia, Typography, useTheme, Skeleton, Button, Chip } from '@mui/material'
import {
  ApartmentRounded, MeetingRoomRounded, PeopleRounded, AccountBalanceWalletRounded,
  TrendingUpRounded, AttachMoneyRounded, SecurityRounded, RestaurantRounded, PoolRounded
} from '@mui/icons-material'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { reportAPI } from '../api/api'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore'
import { useNavigate } from 'react-router-dom'

const StatCard = ({ title, value, icon, color, delay }) => {
  const theme = useTheme()
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
        <Box
          sx={{
            position: 'absolute', top: -20, right: -20,
            width: 100, height: 100, borderRadius: '50%',
            background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`
          }}
        />
        <CardContent sx={{ flexGrow: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" fontWeight={600} gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={800} color="text.primary">
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              p: 1.5, borderRadius: 3,
              background: theme.palette.mode === 'dark' ? `${color}20` : `${color}15`,
              color: color
            }}
          >
            {icon}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default function DashboardPage() {
  const theme = useTheme()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const isAdminOrRep = user?.roles?.some(r => ['ADMIN', 'MANAGER', 'RECEPTIONIST'].includes(r))
  
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(isAdminOrRep)

  useEffect(() => {
    if (isAdminOrRep) {
      reportAPI.getDashboard().then(res => {
        setData(res.data.data)
        setLoading(false)
      }).catch(console.error)
    }
  }, [isAdminOrRep])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {[1, 2, 3, 4].map(k => <Skeleton key={k} variant="rounded" width={280} height={120} />)}
      </Box>
    )
  }

  // Tenant / User Dashboard
  if (!isAdminOrRep) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>Welcome back, {user?.name}!</Typography>
          <Typography variant="body1" color="text.secondary">We are thrilled to have you here. Enjoy your premium stay.</Typography>
        </Box>

        <Typography variant="h6" fontWeight={700} sx={{ mt: 2, mb: -2 }}>Important Guidelines & Security</Typography>
        
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card sx={{ 
                height: 320, position: 'relative', borderRadius: 4, overflow: 'hidden',
                '&:hover .bg-image': { transform: 'scale(1.05)' }
              }}>
                <Box className="bg-image" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #1A2980 0%, #26D0CE 100%)', transition: 'transform 0.5s ease' }} />
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', p: 3, color: 'white' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <SecurityRounded /> <Typography variant="h6" fontWeight={700}>Security Standards</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Your safety is our priority. Our premises are 24/7 CCTV supervised with biometric access control for all residents.
                  </Typography>
                </Box>
              </Card>
            </motion.div>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card sx={{ 
                height: 320, position: 'relative', borderRadius: 4, overflow: 'hidden',
                '&:hover .bg-image': { transform: 'scale(1.05)' }
              }}>
                <Box className="bg-image" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #FF416C 0%, #FF4B2B 100%)', transition: 'transform 0.5s ease' }} />
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', p: 3, color: 'white' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <RestaurantRounded /> <Typography variant="h6" fontWeight={700}>Dining Protocol</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Complimentary breakfast is served from 7:00 AM to 10:00 AM. Please maintain hygiene and avoid food waste in the lounge.
                  </Typography>
                </Box>
              </Card>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={4}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card sx={{ 
                height: 320, position: 'relative', borderRadius: 4, overflow: 'hidden',
                '&:hover .bg-image': { transform: 'scale(1.05)' }
              }}>
                <Box className="bg-image" sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', transition: 'transform 0.5s ease' }} />
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', p: 3, color: 'white' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <PoolRounded /> <Typography variant="h6" fontWeight={700}>House Rules & Conduct</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Smoking is strictly prohibited indoors. Quiet hours are observed between 10:00 PM and 6:00 AM. Respect fellow residents.
                  </Typography>
                </Box>
              </Card>
            </motion.div>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, gap: 2 }}>
          <Button variant="contained" size="large" onClick={() => navigate('/book-room')} sx={{ borderRadius: 2, fontWeight: 700, px: 4 }}>
            Explore Rooms
          </Button>
          <Button variant="outlined" size="large" onClick={() => navigate('/bookings')} sx={{ borderRadius: 2, fontWeight: 700, px: 4 }}>
            View My Bookings
          </Button>
        </Box>
      </Box>
    )
  }

  // Admin / Manager Dashboard

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box>
        <Typography variant="h4" fontWeight={800} gutterBottom>Dashboard Overview</Typography>
        <Typography variant="body1" color="text.secondary">Corporate analytics and insights</Typography>
      </Box>

      {/* KPI Stats */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Revenue" value={`₹${data?.totalRevenue?.toLocaleString()}`}
            icon={<AccountBalanceWalletRounded fontSize="large" />} color="#10B981" delay={0.1} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Tenants" value={data?.totalTenants}
            icon={<PeopleRounded fontSize="large" />} color="#3B82F6" delay={0.2} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Occupancy Rate" value={`${data?.occupancyRate}%`}
            icon={<MeetingRoomRounded fontSize="large" />} color="#F59E0B" delay={0.3} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Net Profit" value={`₹${data?.netProfit?.toLocaleString()}`}
            icon={<TrendingUpRounded fontSize="large" />} color="#8B5CF6" delay={0.4} />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={3}>Revenue & Expenses (Current Year)</Typography>
              <Box sx={{ height: 320, width: '100%' }}>
                <ResponsiveContainer>
                  <AreaChart data={data?.monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.palette.divider} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: theme.palette.text.secondary }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: theme.palette.text.secondary }} tickFormatter={v => `₹${v/1000}k`} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, backgroundColor: theme.palette.background.paper, border: 'none', boxShadow: theme.shadows[3] }}
                      formatter={(val) => [`₹${val}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} lg={4}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" fontWeight={700} mb={3}>Room Utilization</Typography>
              <Box sx={{ height: 320, width: '100%' }}>
                <ResponsiveContainer>
                  <BarChart data={data?.roomStatusData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.palette.divider} />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: theme.palette.text.secondary }} />
                    <YAxis dataKey="status" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: theme.palette.text.primary, fontWeight: 600 }} width={80} />
                    <Tooltip
                      cursor={{ fill: theme.palette.mode === 'dark' ? '#1E293B' : '#F1F5F9' }}
                      contentStyle={{ borderRadius: 8, backgroundColor: theme.palette.background.paper, border: 'none', boxShadow: theme.shadows[3] }}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={32}>
                      {
                        data?.roomStatusData?.map((entry, index) => {
                          const colors = { 'Vacant': '#10B981', 'Occupied': '#EF4444', 'Reserved': '#F59E0B' }
                          return <Cell key={`cell-${index}`} fill={colors[entry.status] || '#6366F1'} />
                        })
                      }
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  )
}
