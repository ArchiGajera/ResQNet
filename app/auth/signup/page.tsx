'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, Github, Mail } from 'lucide-react'
import { signUpWithEmail, signInWithGoogle } from '@/firebase/auth'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const [firstName, setFirstName] = useState('')
  const [lastName,  setLastName]  = useState('')
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [agreed,    setAgreed]    = useState(false)
  const [showPass,  setShowPass]  = useState(false)
  const [loading,   setLoading]   = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName || !email || !password) { toast.error('Please fill all fields'); return }
    if (!agreed)             { toast.error('Please accept the terms'); return }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await signUpWithEmail(email, password, `${firstName} ${lastName}`.trim())
      toast.success('Account created! Welcome to ResQNet.')
      router.push('/dashboard')
    } catch (err: any) {
      const code = err?.code ?? ''
      // ── Handle specific Firebase errors with friendly messages ──
      if (code === 'auth/email-already-in-use') {
        toast.error('This email is already registered. Redirecting to login...')
        setTimeout(() => router.push(`/auth/login?email=${encodeURIComponent(email)}`), 1800)
      } else if (code === 'auth/invalid-email') {
        toast.error('Please enter a valid email address.')
      } else if (code === 'auth/weak-password') {
        toast.error('Password must be at least 6 characters.')
      } else if (code === 'auth/network-request-failed') {
        toast.error('Network error. Please check your connection.')
      } else {
        const msg = err?.message?.replace('Firebase: ','')?.replace(/\(auth\/.*\)\./,'')?.trim()
        toast.error(msg ?? 'Signup failed. Please try again.')
      }
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      await signInWithGoogle()
      toast.success('Welcome to ResQNet!')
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
      {/* Logo */}
      <div className="flex justify-center mb-8">
        <div className="auth-logo-purple">
          <Shield className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="auth-card">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Join ResQNet</h1>
          <p className="text-white/40 text-sm mt-1">Create your commander profile</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-white/50 text-xs pl-1">First Name</label>
              <input value={firstName} onChange={e=>setFirstName(e.target.value)}
                placeholder="Sarah" autoComplete="given-name"
                className="auth-input" />
            </div>
            <div className="space-y-1.5">
              <label className="text-white/50 text-xs pl-1">Last Name</label>
              <input value={lastName} onChange={e=>setLastName(e.target.value)}
                placeholder="Connor" autoComplete="family-name"
                className="auth-input" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-white/50 text-xs pl-1">Email Address</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              placeholder="commander@organization.org" autoComplete="email"
              className="auth-input" />
          </div>

          <div className="space-y-1.5">
            <label className="text-white/50 text-xs pl-1">Password</label>
            <div className="relative">
              <input type={showPass?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)}
                placeholder="Create a strong password" autoComplete="new-password"
                className="auth-input pr-11" />
              <button type="button" onClick={()=>setShowPass(s=>!s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                {showPass ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
              </button>
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer">
            <div onClick={()=>setAgreed(a=>!a)}
              className="auth-checkbox"
              data-checked={agreed ? 'true' : 'false'}>
              {agreed && <span className="text-white text-[10px]">✓</span>}
            </div>
            <span className="text-white/40 text-sm leading-relaxed">
              I agree to the <a href="#" className="text-cyan-400 hover:text-cyan-300 transition-colors">Terms of Service</a>
              {' '}and <a href="#" className="text-cyan-400 hover:text-cyan-300 transition-colors">Privacy Policy</a>.
            </span>
          </label>

          <motion.button type="submit" disabled={loading}
            whileHover={{ scale:1.01 }} whileTap={{ scale:0.99 }}
            className="auth-submit-purple">
            {loading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating...</>
              : 'Create Account →'
            }
          </motion.button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="auth-divider" />
          <span className="text-white/25 text-xs">Or register with</span>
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
          Already a member?{' '}
          <Link href="/auth/login" className="text-white font-semibold hover:text-cyan-400 transition-colors">Sign in here</Link>
        </p>
      </div>
    </motion.div>
  )
}
