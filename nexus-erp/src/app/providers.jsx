import { AuthProvider } from '../store/authStore';
import { DataProvider } from '../store/dataStore';
import { ThemeProvider } from '../store/themeStore';

export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          {children}
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
