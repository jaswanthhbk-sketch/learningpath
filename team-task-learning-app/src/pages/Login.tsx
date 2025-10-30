import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { LogIn } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, user, profile } = useAuth()
  const navigate = useNavigate()

  // Redirect when authentication is complete
  useEffect(() => {
    if (user && profile) {
      console.log('User authenticated, redirecting to dashboard...')
      const dashboardPath = profile.role === 'admin' ? '/admin/dashboard' : '/member/dashboard'
      navigate(dashboardPath, { replace: true })
    }
  }, [user, profile, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('Attempting login...')
      await signIn(email, password)
      console.log('Login successful')
      // Navigation will happen via useEffect when user/profile are set
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err.message || 'Failed to sign in. Please check your credentials.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background-page flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-background-card rounded-lg shadow-lg p-12">
          <div className="flex items-center justify-center mb-8">
            <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center">
              <LogIn className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <h1 className="text-title-md text-neutral-900 text-center mb-2">Welcome Back</h1>
          <p className="text-body-sm text-neutral-700 text-center mb-8">
            Sign in to your Team Task & Learning account
          </p>

          {error && (
            <div className="bg-error-500 bg-opacity-10 border border-error-500 text-error-700 px-4 py-3 rounded-md mb-6">
              {error}
            </div>
          )}

          {loading && (
            <div className="bg-primary-50 border border-primary-200 text-primary-700 px-4 py-3 rounded-md mb-6 flex items-center">
              <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mr-3"></div>
              <span>Signing you in...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-body-sm text-neutral-700 mb-3">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-fast disabled:bg-neutral-100 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-body-sm text-neutral-700 mb-3">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="w-full h-12 px-4 border border-neutral-200 rounded-md bg-white text-body text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-fast disabled:bg-neutral-100 disabled:cursor-not-allowed"
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary-500 text-white text-body-medium rounded-md hover:bg-primary-600 active:transform active:translate-y-0 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed transition-fast hover:shadow-md hover:-translate-y-0.5"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-body-sm text-neutral-700">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary-500 hover:text-primary-600 font-medium">
                Sign up
              </Link>
            </p>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 pt-6 border-t border-neutral-200">
            <p className="text-caption text-neutral-500 text-center mb-3">Demo Accounts:</p>
            <div className="space-y-2 text-caption text-neutral-600">
              <div className="bg-neutral-50 rounded p-2">
                <strong>Admin:</strong> admin@demo.com / demo123
              </div>
              <div className="bg-neutral-50 rounded p-2">
                <strong>Member:</strong> member@demo.com / demo123
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
