import { createTheme } from '@mui/material/styles'

const getTheme = (mode) => createTheme({
  palette: {
    mode,
    primary: {
      main: '#6366F1',       // Indigo
      light: '#818CF8',
      dark: '#4F46E5',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#F59E0B',       // Amber
      light: '#FCD34D',
      dark: '#D97706',
    },
    success: { main: '#10B981' },
    warning: { main: '#F59E0B' },
    error:   { main: '#EF4444' },
    info:    { main: '#3B82F6' },
    background: {
      default: mode === 'dark' ? '#0F172A' : '#F1F5F9',
      paper:   mode === 'dark' ? '#1E293B' : '#FFFFFF',
    },
    text: {
      primary:   mode === 'dark' ? '#F1F5F9' : '#0F172A',
      secondary: mode === 'dark' ? '#94A3B8' : '#64748B',
    },
    divider: mode === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)',
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  shadows: mode === 'dark'
    ? ['none', '0 1px 3px rgba(0,0,0,0.5)', ...Array(23).fill('0 4px 20px rgba(0,0,0,0.4)')]
    : ['none', '0 1px 3px rgba(15,23,42,0.08)', ...Array(23).fill('0 4px 20px rgba(15,23,42,0.04)')],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 20px',
          fontSize: '0.875rem',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
          boxShadow: '0 4px 15px rgba(99,102,241,0.4)',
          '&:hover': {
            background: 'linear-gradient(135deg, #818CF8, #6366F1)',
            boxShadow: '0 6px 20px rgba(99,102,241,0.5)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: mode === 'dark' ? '1px solid rgba(148,163,184,0.1)' : '1px solid rgba(15,23,42,0.06)',
          boxShadow: mode === 'dark'
            ? '0 4px 24px rgba(0,0,0,0.4)'
            : '0 2px 16px rgba(15,23,42,0.08)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 16 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 700,
            fontSize: '0.75rem',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            backgroundColor: mode === 'dark' ? '#0F172A' : '#F8FAFC',
            color: mode === 'dark' ? '#94A3B8' : '#64748B',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: 'none',
          background: mode === 'dark'
            ? 'linear-gradient(180deg, #0F172A 0%, #1E293B 100%)'
            : 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
        },
      },
    },
  },
})

export default getTheme
