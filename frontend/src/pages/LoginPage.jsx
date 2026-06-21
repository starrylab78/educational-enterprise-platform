import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { Zap, Eye, EyeOff, GraduationCap, BookOpen, Shield } from 'lucide-react'

const DEMO = {
  ADMIN:   { email: 'admin@example.com',   password: 'Admin@123' },
  TRAINER: { email: 'trainer@example.com', password: 'Trainer@123' },
  STUDENT: { email: 'student@example.com', password: 'Student@123' },
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm()

  const fillDemo = (role) => {
    setValue('email',    DEMO[role].email)
    setValue('password', DEMO[role].password)
  }

  const redirectByRole = (role) => {
    if (role === 'ADMIN')   navigate('/dashboard')
    else if (role === 'TRAINER') navigate('/trainer/dashboard')
    else navigate('/student/dashboard')
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await login(data.email, data.password)
      toast.success(`Welcome, ${res.name || res.firstName}!`)
      redirectByRole(res.role)
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-950">
      {/* Left branding */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 bg-gradient-to-br from-primary-900 via-primary-800 to-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-white font-bold text-xl">EvalPlatform</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white leading-snug mb-4">
            Enterprise Mock<br />Evaluation &<br />Scheduling Platform
          </h1>
          <p className="text-primary-200 text-lg mb-8">Three powerful role-based experiences in one platform.</p>

          <div className="space-y-3">
            {[
              { role: 'ADMIN',   icon: Shield,       label: 'Admin',   desc: 'Full platform control & analytics' },
              { role: 'TRAINER', icon: BookOpen,     label: 'Trainer', desc: 'Manage courses & evaluate students' },
              { role: 'STUDENT', icon: GraduationCap,label: 'Student', desc: 'Browse courses & track progress' },
            ].map(({ role, icon: Icon, label, desc }) => (
              <button key={role} onClick={() => fillDemo(role)}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-left">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{label}</p>
                  <p className="text-primary-300 text-xs">{desc}</p>
                </div>
                <span className="ml-auto text-primary-400 text-xs">Try demo →</span>
              </button>
            ))}
          </div>
        </div>
        <p className="text-primary-400 text-sm">© 2024 EvalPlatform Enterprise Edition</p>
      </div>

      {/* Right form */}
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-white font-bold text-xl">EvalPlatform</span>
            </div>
            <h2 className="text-3xl font-bold text-white">Sign in</h2>
            <p className="text-gray-400 mt-2">Access your role-specific dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
              <input {...register('email', { required: 'Email required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
                type="email" placeholder="you@example.com"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors" />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password', { required: 'Password required' })}
                  type={showPwd ? 'text' : 'password'} placeholder="••••••••"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors pr-12" />
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200">
                  {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
              {loading
                ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</>
                : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 space-y-2">
            <p className="text-center text-gray-500 text-sm">Don't have an account?</p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/register/student"
                className="flex items-center justify-center gap-2 py-2.5 border border-gray-700 rounded-xl text-sm text-gray-300 hover:border-primary-500 hover:text-primary-400 transition-colors">
                <GraduationCap className="w-4 h-4" /> Student Sign Up
              </Link>
              <Link to="/register/trainer"
                className="flex items-center justify-center gap-2 py-2.5 border border-gray-700 rounded-xl text-sm text-gray-300 hover:border-primary-500 hover:text-primary-400 transition-colors">
                <BookOpen className="w-4 h-4" /> Trainer Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
