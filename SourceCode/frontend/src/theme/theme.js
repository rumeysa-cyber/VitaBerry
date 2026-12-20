
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#10263C',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#48683C',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F3F0E7',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#10263C',
      secondary: '#647064',
    },
  },

  typography: {
    fontFamily: '"Inter", Arial, sans-serif',

    h1: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
    },

    h2: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 600,
    },

    h3: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 600,
    },

    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 8,
  },

  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          padding: '10px 24px',
          boxShadow: 'none',
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

export default theme;
