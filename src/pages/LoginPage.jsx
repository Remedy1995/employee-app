import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiZap, FiAlertTriangle } from 'react-icons/fi'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const { login, error, clearError, isAuthenticated } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/list', { replace: true })
        }
    }, [isAuthenticated, navigate])

    useEffect(() => {
        return () => clearError()
    }, [clearError])

    const handleSubmit = (e) => {
        e.preventDefault()
        const success = login(username, password)
        if (success) {
            navigate('/list')
        }
    }

    return (
        <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-xl)',
            minHeight: '100vh',
        }}>
            <div className="glass-card animate-slide-up" style={{
                width: '100%',
                maxWidth: '420px',
                padding: 'var(--space-2xl)',
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
                    <div style={{
                        fontSize: '3rem',
                        marginBottom: 'var(--space-sm)',
                        color: 'var(--accent)',
                    }}>
                        <FiZap size={48} />
                    </div>
                    <h1 style={{
                        fontSize: '1.8rem',
                        fontWeight: 800,
                        background: 'var(--gradient-accent)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-0.03em',
                    }}>EmployeeHub</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 'var(--space-xs)' }}>
                        Sign in to your account
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} id="login-form">
                    <div className="input-group" style={{ marginBottom: 'var(--space-md)' }}>
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            className={`input-field${error ? ' error' : ''}`}
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                        />
                    </div>

                    <div className="input-group" style={{ marginBottom: 'var(--space-lg)' }}>
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            className={`input-field${error ? ' error' : ''}`}
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                        />
                    </div>

                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: 'var(--space-md)' }} role="alert">
                            <FiAlertTriangle style={{ marginRight: 6, verticalAlign: 'middle' }} /> {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        id="login-btn"
                        style={{ width: '100%' }}
                    >
                        Sign In
                    </button>
                </form>

                <p style={{
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem',
                    marginTop: 'var(--space-lg)',
                }}>
                    Demo: <span style={{ color: 'var(--text-secondary)' }}>testuser</span> / <span style={{ color: 'var(--text-secondary)' }}>Test123</span>
                </p>
            </div>
        </div>
    )
}
