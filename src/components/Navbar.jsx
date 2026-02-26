import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiZap, FiLogOut } from 'react-icons/fi'

export default function Navbar() {
    const { isAuthenticated, user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    if (!isAuthenticated) return null

    return (
        <nav className="nav-header">
            <Link to="/list" className="logo">
                <FiZap style={{ marginRight: 4, verticalAlign: 'middle' }} /> EmployeeHub
            </Link>
            <div className="nav-actions">
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Welcome, <strong style={{ color: 'var(--accent)' }}>{user?.username}</strong>
                </span>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout} id="logout-btn">
                    <FiLogOut /> Logout
                </button>
            </div>
        </nav>
    )
}
