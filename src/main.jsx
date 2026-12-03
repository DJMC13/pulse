import { StrictMode } from 'react'
import { MotionConfig } from 'motion/react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@/index.css'
import App from '@/App'
import ConfigMissing from '@/components/ConfigMissing'
import ToastProvider from '@/components/Toast'
import AuthProvider from '@/hooks/AuthProvider'
import { isConfigured } from '@/lib/supabase'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isConfigured ? (
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </MotionConfig>
    ) : (
      <ConfigMissing />
    )}
  </StrictMode>,
)
