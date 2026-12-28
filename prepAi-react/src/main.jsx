import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from "./features/auth/context/AuthContext.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import './index.css'
import App from './App.jsx'
import './styles/violet.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </AuthProvider>
  </StrictMode>
);
