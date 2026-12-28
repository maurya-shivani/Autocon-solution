import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IndustriesProvider } from './context/Industries';
import { SiteSettingsProvider } from './context/SiteSettings';
import { UiFeedbackProvider } from './context/UiFeedback';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SiteSettingsProvider>
          <IndustriesProvider>
            <UiFeedbackProvider>
              <App />
            </UiFeedbackProvider>
          </IndustriesProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
