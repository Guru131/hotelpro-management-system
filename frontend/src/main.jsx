import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { SnackbarProvider, closeSnackbar } from 'notistack'
import { IconButton } from '@mui/material'
import CloseRounded from '@mui/icons-material/CloseRounded'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SnackbarProvider
        maxSnack={3}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        autoHideDuration={4000}
        action={(snackbarId) => (
          <IconButton size="small" color="inherit" onClick={() => closeSnackbar(snackbarId)}>
            <CloseRounded fontSize="small" />
          </IconButton>
        )}
      >
        <App />
      </SnackbarProvider>
    </BrowserRouter>
  </React.StrictMode>
)
