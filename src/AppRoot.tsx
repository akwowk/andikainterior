import { StrictMode } from 'react';
import App from './App';
import { AuthProvider } from './context/AuthContext';

export default function AppRoot({ pathname }: { pathname: string }) {
  return (
    <StrictMode>
      <AuthProvider>
        <App pathname={pathname} />
      </AuthProvider>
    </StrictMode>
  );
}
