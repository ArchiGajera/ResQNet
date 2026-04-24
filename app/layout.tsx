import type { Metadata, Viewport } from 'next'
import '../styles/globals.css'
import { AuthProvider }  from '@/components/providers/AuthProvider'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { Toaster } from 'react-hot-toast'

// ✅ FIXED: No next/font/google — avoids network fetch errors on restricted connections
// Fonts are loaded via CSS @import in globals.css instead

export const viewport: Viewport = {
  themeColor:   '#020817',
  width:        'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: {
    default:  'ResQNet — AI-Powered Emergency Intelligence Network',
    template: '%s | ResQNet',
  },
  description:
    'ResQNet combines AI intelligence, real-time monitoring, and volunteer coordination to save lives when every second counts.',
  keywords: ['emergency response', 'AI', 'disaster management', 'SOS', 'real-time alerts'],
  icons: {
    icon:  [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: '/favicon.svg',
  },
  manifest: '/manifest.json',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-body bg-[#020817] text-white antialiased overflow-x-hidden">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background:   '#1E293B',
                  color:        '#fff',
                  border:       '1px solid rgba(0,212,255,0.2)',
                  borderRadius: '12px',
                  fontSize:     '14px',
                },
                success: { iconTheme: { primary: '#00FF88', secondary: '#1E293B' } },
                error:   {
                  iconTheme: { primary: '#DC2626', secondary: '#1E293B' },
                  style: { border: '1px solid rgba(220,38,38,0.3)' },
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
