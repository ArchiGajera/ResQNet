'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, Github, Mail } from 'lucide-react'
import { signInWithEmail, signInWithGoogle } from '@/firebase/auth'
import { useAuth } from '@/components/providers/AuthProvider'
import toast from 'react-hot-toast'

function LoginForm() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const router       = useRouter()
  const searchParams = useSearchParams()
  const { user, loading: authLoading } = useAuth()

  // Auto-redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard')
    }
  }, [user, authLoading, router])

  // Pre-fill email if redirected from signup (email-already-in-use)
  useEffect(() => {
    const pre = searchParams.get('email')
    if (pre) {
      setEmail(decodeURIComponent(pre))
      toast('Account exists — please sign in', { icon: 'ℹ️' })
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Please enter email and password'); return }
    setLoading(true)
    try {
      await signInWithEmail(email, password)
      toast.success('Welcome back!')
      router.push('/dashboard')
    } catch (err: any) {
      const code = err?.code ?? ''
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        toast.error('Invalid email or password.')
      } else if (code === 'auth/too-many-requests') {
        toast.error('Too many attempts. Please try again later.')
      } else if (code === 'auth/network-request-failed') {
        toast.error('Network error. Please check your connection.')
      } else {
        toast.error('Sign in failed. Please try again.')
      }
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      await signInWithGoogle()
      toast.success('Welcome back!')
      router.push('/dashboard')
    } catch (err: any) {
      console.error('Google auth error:', err)
      const code = err?.code ?? ''
      if (code === 'auth/popup-closed-by-user') {
        toast.error('Sign-in cancelled.')
      } else if (code === 'auth/popup-blocked') {
        toast.error('Popup blocked by browser. Please allow popups for this site.')
      } else {
        const msg = err?.message?.replace('Firebase: ','')?.trim() || 'Google sign-in failed.'
        toast.error(`Error: ${msg}`)
      }
    }
    setLoading(false)
  }

  return (
    <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>
      <div className="flex justify-center mb-8">
        <div className="auth-logo-blue">
          <Shield className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="auth-card">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-white/40 text-sm mt-1">Access the intelligence network</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-white/50 text-xs pl-1">Email Address</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              placeholder="commander@resqnet.ai" autoComplete="email"
              className="auth-input" />
          </div>

          <div className="space-y-1.5">
            <label className="text-white/50 text-xs pl-1">Password</label>
            <div className="relative">
              <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)}
                placeholder="••••••••" autoComplete="current-password"
                className="auth-input pr-11" />
              <button type="button" onClick={()=>setShowPass(s=>!s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <Link href="#" className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors">Forgot password?</Link>
          </div>

          <motion.button type="submit" disabled={loading}
            whileHover={{ scale:1.01 }} whileTap={{ scale:0.99 }}
            className="auth-submit-blue">
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Connecting...</>
              : 'Connect →'
            }
          </motion.button>

        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="auth-divider" />
          <span className="text-white/25 text-xs">Or continue with</span>
          <div className="auth-divider" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Github, label:'GitHub', action:()=>toast('GitHub auth coming soon') },
            { icon: Mail,   label:'Google', action:handleGoogle },
          ].map(({ icon:Icon, label, action }) => (
            <motion.button key={label} onClick={action} disabled={loading}
              whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
              className="auth-social-btn">
              <Icon className="w-4 h-4"/>{label}
            </motion.button>
          ))}
        </div>

        <p className="text-center text-white/30 text-sm mt-6">
          Don't have an account?{' '}
          <Link href="/auth/signup" className="text-white font-semibold hover:text-cyan-400 transition-colors">Request access</Link>
        </p>
      </div>
    </motion.div>
  )
}

// Suspense wrapper required for useSearchParams in Next.js 14
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"/></div>}>
      <LoginForm />
    </Suspense>
  )
}
