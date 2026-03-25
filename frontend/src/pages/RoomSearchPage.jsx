import React, { useState, useEffect, useMemo } from 'react'
import {
  Box, Typography, Grid, Card, CardMedia, CardContent, CardActions,
  Button, Chip, Divider, Slider, MenuItem, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, useTheme, InputAdornment, IconButton, Tooltip
} from '@mui/material'
import { HotelRounded, PaymentRounded, AcUnitRounded, PeopleRounded, MeetingRoomRounded, StarRounded, RateReviewRounded } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { motion, AnimatePresence } from 'framer-motion'
import { roomAPI, propertyAPI, bookingAPI, reviewAPI } from '../api/api'
import useAuthStore from '../store/authStore'

export default function RoomSearchPage() {
  const theme = useTheme()
  const { enqueueSnackbar } = useSnackbar()
  const user = useAuthStore(s => s.user)
  
  const [rooms, setRooms] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [selectedProperty, setSelectedProperty] = useState('ALL')
  const [acType, setAcType] = useState('ALL')
  const [roomType, setRoomType] = useState('ALL')
  const [priceRange, setPriceRange] = useState([0, 50000])

  // Booking Dialog
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [checkInDate, setCheckInDate] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Reviews Dialog
  const [reviewsOpen, setReviewsOpen] = useState(false)
  const [roomReviews, setRoomReviews] = useState([])
  const [reviewLoading, setReviewLoading] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' })

  useEffect(() => {
    Promise.all([
      propertyAPI.getAll({ size: 100 }),
      roomAPI.getAll({ size: 200 })
    ]).then(([propRes, roomRes]) => {
      setProperties(propRes.data.data.content)
      setRooms(roomRes.data.data.content)
      setLoading(false)
    }).catch(console.error)
  }, [])

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => {
      if (selectedProperty !== 'ALL' && r.propertyId !== selectedProperty) return false;
      if (acType !== 'ALL' && r.acType !== acType) return false;
      if (roomType !== 'ALL' && r.roomType !== roomType) return false;
      if (r.monthlyRent < priceRange[0] || r.monthlyRent > priceRange[1]) return false;
      return true;
    })
  }, [rooms, selectedProperty, acType, roomType, priceRange])

  const handleBookClick = (room) => {
    setSelectedRoom(room)
    setCheckInDate(new Date().toISOString().split('T')[0])
    setShowQR(false)
    setOpenDialog(true)
  }

  const handleConfirmBooking = async () => {
    try {
      setIsProcessing(true)
      const advanceAmount = selectedRoom.securityDeposit || selectedRoom.monthlyRent * 0.5
      
      await bookingAPI.create({
        tenantId: user.id,
        propertyId: selectedRoom.propertyId,
        roomId: selectedRoom.id,
        checkInDate: checkInDate,
        advanceAmount: advanceAmount,
      })
      
      enqueueSnackbar('Booking Confirmed successfully!', { variant: 'success' })
      setOpenDialog(false)
      
      // Refresh room list
      const updatedRooms = await roomAPI.getAll({ size: 200 })
      setRooms(updatedRooms.data.data.content)
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Booking failed', { variant: 'error' })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReviewsClick = async (room) => {
    setSelectedRoom(room)
    setReviewsOpen(true)
    setReviewLoading(true)
    try {
      const res = await reviewAPI.getForRoom(room.id, { size: 50 })
      setRoomReviews(res.data.data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setReviewLoading(false)
    }
  }

  const submitReview = async () => {
    if (!newReview.comment.trim()) return enqueueSnackbar('Comment required', { variant: 'warning' })
    try {
      await reviewAPI.create({ roomId: selectedRoom.id, rating: newReview.rating, comment: newReview.comment })
      enqueueSnackbar('Review submitted!', { variant: 'success' })
      setNewReview({ rating: 5, comment: '' })
      handleReviewsClick(selectedRoom) // refresh
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || 'Submit failed', { variant: 'error' })
    }
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Find Your Perfect Stay</Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Explore luxury rooms across our properties. Book instantly like a movie ticket!
        </Typography>
      </Box>

      {/* Horizontal Search Filters */}
      <Card sx={{ p: 2, mb: 4, borderRadius: 3, bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#fff' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={3}>
            <TextField select label="Property Location" size="small" value={selectedProperty} onChange={e => setSelectedProperty(e.target.value)} fullWidth>
              <MenuItem value="ALL">All Properties</MenuItem>
              {properties.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <TextField select label="Air Conditioning" size="small" value={acType} onChange={e => setAcType(e.target.value)} fullWidth>
              <MenuItem value="ALL">Any</MenuItem>
              <MenuItem value="AC">AC</MenuItem>
              <MenuItem value="NON_AC">Non-AC</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={6} sm={4} md={3}>
            <TextField select label="Sharing Type" size="small" value={roomType} onChange={e => setRoomType(e.target.value)} fullWidth>
              <MenuItem value="ALL">Any Size</MenuItem>
              <MenuItem value="SINGLE">Single Private</MenuItem>
              <MenuItem value="DOUBLE">Double Sharing</MenuItem>
              <MenuItem value="TRIPLE">Triple Sharing</MenuItem>
              <MenuItem value="DORMITORY">Dormitory</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ px: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                Price Range (₹{priceRange[0]} - ₹{priceRange[1]})
              </Typography>
              <Slider
                size="small"
                value={priceRange} min={0} max={50000} step={1000}
                onChange={(e, val) => setPriceRange(val)}
              />
            </Box>
          </Grid>
        </Grid>
      </Card>
      
      <Grid container spacing={3}>
        {/* Room Grid */}
        <Grid item xs={12}>
          {filteredRooms.length === 0 && !loading && (
            <Box sx={{ textAlign: 'center', py: 10 }}>
              <MeetingRoomRounded sx={{ fontSize: 80, color: 'text.disabled', opacity: 0.5, mb: 2 }} />
              <Typography variant="h5" color="text.secondary" fontWeight={600}>No Rooms Available</Typography>
              <Typography color="text.disabled">Try adjusting your filters to find more properties.</Typography>
            </Box>
          )}

          <Grid container spacing={3}>
            {filteredRooms.map((room, index) => (
              <Grid item xs={12} sm={6} lg={4} key={room.id}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} style={{ height: '100%' }}>
                  <Card sx={{ 
                    height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', borderRadius: 4, overflow: 'hidden',
                    bgcolor: theme.palette.mode === 'dark' ? '#1e1e24' : '#fff',
                    '&:hover .details-overlay': { transform: 'translateY(0)', opacity: 1 },
                    '&:hover .card-media': { transform: 'scale(1.1)' }
                  }}>
                    {/* Background Image Container */}
                    <Box sx={{ position: 'relative', height: 220, flexShrink: 0, overflow: 'hidden' }}>
                      <CardMedia
                        component="img"
                        height="220"
                        className="card-media"
                        image={room.photoUrl?.includes('unsplash') 
                          ? `https://loremflickr.com/600/400/bedroom,hotel?lock=${room.id}` 
                          : room.photoUrl || `https://loremflickr.com/600/400/bedroom,hotel?lock=${room.id}`}
                        alt="Room"
                        sx={{ 
                          filter: room.status !== 'VACANT' ? 'grayscale(80%)' : 'none',
                          transition: 'transform 0.5s ease',
                          width: '100%'
                        }}
                      />
                      
                      <Chip 
                        label={room.status === 'VACANT' ? 'AVAILABLE' : 'SOLD OUT'} 
                        size="small" 
                        color={room.status === 'VACANT' ? 'success' : 'error'} 
                        sx={{ position: 'absolute', top: 12, right: 12, fontWeight: 800, fontSize: '0.7rem', backdropFilter: 'blur(4px)' }} 
                      />
                    </Box>

                    {/* Standard Content Info */}
                    <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column', pt: 2.5 }}>
                      <Typography variant="h6" fontWeight={800} lineHeight={1.3} sx={{ whiteSpace: 'normal', mb: 1.5 }}>
                        {room.roomNumber} - {room.propertyName}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', gap: 1, mb: 'auto', flexWrap: 'wrap' }}>
                        <Chip icon={<PeopleRounded fontSize="small" />} label={room.roomType} size="small" variant="outlined" />
                        <Chip icon={<AcUnitRounded fontSize="small" />} label={room.acType} size="small" color={room.acType === 'AC' ? 'info' : 'default'} variant={room.acType === 'AC' ? 'filled' : 'outlined'} />
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>Monthly Rent</Typography>
                          <Typography variant="h5" fontWeight={800} color="primary.main">₹{room.monthlyRent}</Typography>
                        </Box>
                      </Box>
                    </CardContent>

                    {/* Hover Overlay */}
                    <Box className="details-overlay" sx={{ 
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      bgcolor: 'rgba(0,0,0,0.75)', color: 'white',
                      display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', p: 4,
                      transform: 'translateY(100%)', opacity: 0, transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)', backdropFilter: 'blur(5px)'
                    }}>
                      <Typography variant="h6" fontWeight={800} mb={1} textAlign="center">
                        {room.roomNumber} - {room.propertyName}
                      </Typography>
                      <Typography variant="body2" align="center" mb={3} sx={{ opacity: 0.9 }}>
                        {room.description || 'Experience comfort and style with modern amenities designed exclusively for your premium living experience.'}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
                        <Button 
                          variant="contained" 
                          fullWidth 
                          disabled={room.status !== 'VACANT'}
                          onClick={() => handleBookClick(room)}
                          sx={{ borderRadius: 2, fontWeight: 700, py: 1.2 }}
                        >
                          {room.status === 'VACANT' ? 'Book Now' : 'Room Full'}
                        </Button>
                        <Tooltip title="View Reviews">
                          <IconButton 
                            onClick={() => handleReviewsClick(room)}
                            sx={{ bgcolor: 'rgba(255,255,255,0.15)', '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}
                          >
                            <StarRounded sx={{ color: '#ffb400' }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {/* Reviews Dialog */}
      <Dialog open={reviewsOpen} onClose={() => setReviewsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={800}>
          Room Reviews {selectedRoom && `- ${selectedRoom.roomNumber}`}
        </DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Add Review Form */}
          <Box sx={{ p: 2, bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1}>Write a Review</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="body2">Rating: </Typography>
              {[1,2,3,4,5].map(star => (
                <IconButton key={star} size="small" onClick={() => setNewReview(p => ({...p, rating: star}))}>
                  <StarRounded color={star <= newReview.rating ? 'warning' : 'disabled'} />
                </IconButton>
              ))}
            </Box>
            <TextField 
              placeholder="How was your stay?" multiline rows={2} fullWidth
              value={newReview.comment} onChange={e => setNewReview(p => ({...p, comment: e.target.value}))}
            />
            <Button variant="contained" size="small" onClick={submitReview} sx={{ mt: 1 }}>Submit Review</Button>
          </Box>

          <Divider />

          {/* Review List */}
          <Typography variant="h6" fontWeight={700}>Guest Reviews ({roomReviews.length})</Typography>
          {reviewLoading ? <Typography>Loading...</Typography> : 
            roomReviews.length === 0 ? <Typography color="text.secondary">No reviews yet.</Typography> :
            roomReviews.map(r => (
              <Box key={r.id} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography fontWeight={700} variant="body2">{r.tenantName}</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {[...Array(5)].map((_, i) => (
                      <StarRounded key={i} sx={{ fontSize: 16, color: i < r.rating ? theme.palette.warning.main : theme.palette.text.disabled }} />
                    ))}
                  </Box>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {new Date(r.createdAt).toLocaleDateString()}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>"{r.comment}"</Typography>
              </Box>
            ))
          }
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReviewsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* UPI Booking Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={800} textAlign="center" sx={{ pb: 1 }}>Complete Booking</DialogTitle>
        {selectedRoom && (
          <form onSubmit={!showQR ? (e) => { e.preventDefault(); setShowQR(true); } : (e) => { e.preventDefault(); handleConfirmBooking(); }}>
            <DialogContent dividers sx={{ pt: 3 }}>
              {!showQR ? (
                // Step 1: Confirm Details
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default' }}>
                    <Typography variant="subtitle2" color="text.secondary">Selected Room</Typography>
                    <Typography variant="h6" fontWeight={700}>
                      {selectedRoom.roomNumber} - {selectedRoom.propertyName} ({selectedRoom.roomType})
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                      <Typography fontWeight={600}>Monthly Rent:</Typography>
                      <Typography fontWeight={800}>₹{selectedRoom.monthlyRent}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography fontWeight={600}>Advance Required:</Typography>
                      <Typography fontWeight={800} color="primary.main">
                        ₹{selectedRoom.securityDeposit || selectedRoom.monthlyRent * 0.5}
                      </Typography>
                    </Box>
                  </Card>

                  <TextField 
                    label="Expected Check-In Date" type="date" value={checkInDate} 
                    onChange={e => setCheckInDate(e.target.value)} 
                    required fullWidth InputLabelProps={{ shrink: true }} 
                  />
                  
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    You will be required to pay the advance amount using UPI to secure this booking.
                  </Typography>
                </Box>
              ) : (
                // Step 2: Pay Advance (UPI)
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                  <Typography variant="h6" fontWeight={700}>Pay Advance: ₹{selectedRoom.securityDeposit || selectedRoom.monthlyRent * 0.5}</Typography>
                  
                  <Box sx={{ p: 2, background: '#fff', borderRadius: 4, boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=hotelpro@upi&pn=HotelPro&am=${selectedRoom.securityDeposit || selectedRoom.monthlyRent * 0.5}&cu=INR`} 
                      alt="UPI QR Code" 
                      style={{ display: 'block' }}
                    />
                  </Box>

                  <Typography variant="body2" textAlign="center" color="text.secondary">
                    Scan using GPay, PhonePe, or Paytm.<br/>Click "I have paid" after completing the transaction.
                  </Typography>
                </Box>
              )}
            </DialogContent>
            
            <DialogActions sx={{ p: 3, pt: 2, justifyContent: 'space-between' }}>
              <Button onClick={() => showQR ? setShowQR(false) : setOpenDialog(false)} size="large">
                {showQR ? 'Back' : 'Cancel'}
              </Button>
              <Button 
                type="submit" 
                variant="contained" 
                color="primary" 
                size="large" 
                startIcon={showQR ? <PaymentRounded /> : <HotelRounded />}
                disabled={isProcessing}
                sx={{ borderRadius: 2, fontWeight: 700 }}
              >
                {isProcessing ? 'Confirming...' : (showQR ? 'I Have Paid' : 'Proceed to Pay')}
              </Button>
            </DialogActions>
          </form>
        )}
      </Dialog>
    </Box>
  )
}
