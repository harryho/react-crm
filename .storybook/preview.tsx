import * as React from 'react';
import '../src/index.css';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { DialogsProvider } from '@toolpad/core/useDialogs';

// ponytail: must mirror src/App.tsx's createTheme({ cssVariables: ... }) - any component touching theme.vars.* renders blank without it.
const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-toolpad-color-scheme',
  },
  colorSchemes: { light: true, dark: true },
});

/** @type { import('@storybook/react').Preview } */
const preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
       expanded: true ,
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <ThemeProvider theme={theme}>
        <DialogsProvider>
          <Story />
        </DialogsProvider>
      </ThemeProvider>
    ),
  ],
};

export default preview;
