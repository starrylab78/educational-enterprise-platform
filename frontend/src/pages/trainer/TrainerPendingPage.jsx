import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Clock, Mail, LogOut } from 'lucide-react'

export default function TrainerPendingPage() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-yellow-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-3">Application Under Review</h1>
        <p className="text-gray-400 mb-6">
          Hi <span className="text-white font-medium">{user?.name || user?.firstName}</span>, your trainer application has been submitted successfully.
          An admin will review and approve your account shortly.
        </p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 text-left space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Mail className="w-4 h-4" />
            <span>Registered email: <span className="text-white">{user?.email}</span></span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>Status: <span className="text-yellow-400 font-medium">Pending Approval</span></span>
          </div>
        </div>
        <button onClick={logout}
          className="flex items-center gap-2 mx-auto text-sm text-gray-400 hover:text-red-400 transition-colors">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  )
}
