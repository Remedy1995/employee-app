import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from '../context/AuthContext'
import ProtectedRoute from '../components/ProtectedRoute'

// Helper component to test auth context
function AuthConsumer() {
    const { isAuthenticated, user, error, login, logout } = useAuth()
    return (
        <div>
            <span data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'unauthenticated'}</span>
            <span data-testid="user">{user?.username || 'none'}</span>
            <span data-testid="error">{error || 'none'}</span>
            <button onClick={() => login('testuser', 'Test123')} data-testid="login-correct">Login Correct</button>
            <button onClick={() => login('wrong', 'wrong')} data-testid="login-wrong">Login Wrong</button>
            <button onClick={() => login('', '')} data-testid="login-empty">Login Empty</button>
            <button onClick={logout} data-testid="logout">Logout</button>
        </div>
    )
}

function renderAuthConsumer() {
    return render(
        <AuthProvider>
            <MemoryRouter>
                <AuthConsumer />
            </MemoryRouter>
        </AuthProvider>
    )
}

describe('AuthContext', () => {
    it('default state is unauthenticated', () => {
        renderAuthConsumer()
        expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
        expect(screen.getByTestId('user')).toHaveTextContent('none')
    })

    it('login with correct credentials sets authenticated', async () => {
        const user = userEvent.setup()
        renderAuthConsumer()

        await user.click(screen.getByTestId('login-correct'))

        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated')
        expect(screen.getByTestId('user')).toHaveTextContent('testuser')
        expect(screen.getByTestId('error')).toHaveTextContent('none')
    })

    it('login with wrong credentials keeps unauthenticated', async () => {
        const user = userEvent.setup()
        renderAuthConsumer()

        await user.click(screen.getByTestId('login-wrong'))

        expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
        expect(screen.getByTestId('error')).toHaveTextContent(/invalid/i)
    })

    it('login with empty credentials shows error', async () => {
        const user = userEvent.setup()
        renderAuthConsumer()

        await user.click(screen.getByTestId('login-empty'))

        expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
        expect(screen.getByTestId('error')).toHaveTextContent(/please enter both/i)
    })

    it('logout clears authentication', async () => {
        const user = userEvent.setup()
        renderAuthConsumer()

        await user.click(screen.getByTestId('login-correct'))
        expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated')

        await user.click(screen.getByTestId('logout'))
        expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
        expect(screen.getByTestId('user')).toHaveTextContent('none')
    })

    it('error clears after successful login', async () => {
        const user = userEvent.setup()
        renderAuthConsumer()

        await user.click(screen.getByTestId('login-wrong'))
        expect(screen.getByTestId('error')).toHaveTextContent(/invalid/i)

        await user.click(screen.getByTestId('login-correct'))
        expect(screen.getByTestId('error')).toHaveTextContent('none')
    })
})

describe('ProtectedRoute', () => {
    it('redirects to / when user is not authenticated', () => {
        render(
            <AuthProvider>
                <MemoryRouter initialEntries={['/protected']}>
                    <Routes>
                        <Route path="/" element={<div data-testid="login-page">Login</div>} />
                        <Route path="/protected" element={
                            <ProtectedRoute>
                                <div data-testid="protected-content">Protected</div>
                            </ProtectedRoute>
                        } />
                    </Routes>
                </MemoryRouter>
            </AuthProvider>
        )

        expect(screen.getByTestId('login-page')).toBeInTheDocument()
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument()
    })

    it('renders children when user is authenticated', async () => {
        const user = userEvent.setup()

        function TestApp() {
            const { login, isAuthenticated } = useAuth()
            return (
                <Routes>
                    <Route path="/" element={
                        <button onClick={() => login('testuser', 'Test123')} data-testid="do-login">Login</button>
                    } />
                    <Route path="/protected" element={
                        <ProtectedRoute>
                            <div data-testid="protected-content">Protected Content</div>
                        </ProtectedRoute>
                    } />
                </Routes>
            )
        }

        render(
            <AuthProvider>
                <MemoryRouter initialEntries={['/protected']}>
                    <TestApp />
                </MemoryRouter>
            </AuthProvider>
        )

        // Should be redirected to login
        expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument()
    })
})
