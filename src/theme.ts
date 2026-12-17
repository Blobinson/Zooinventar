import { createTheme } from '@mui/material/styles'

export const INVENTORY = '#26A69A' // Inventory-Farbe laut Kunde
export const kopfFarbe = '#0f2f2c' // dunkel, damit #26A69A lesbar bleibt (ca. 5:1)

export const theme = createTheme({
  palette: {
    primary: { main: '#00695c' },
    success: { main: '#1b5e20' },
    error: { main: '#b00020' },
    background: { default: '#f4f7f6' },
    text: { primary: '#14201f', secondary: '#3d4b49' },
  },
  typography: {
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: 17,
    button: { textTransform: 'none', fontWeight: 700, fontSize: '1.05rem' },
  },
  components: {
    MuiTextField: { defaultProps: { fullWidth: true, variant: 'outlined' } },
    MuiInputLabel: { styleOverrides: { root: { fontSize: '1.1rem' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
})
