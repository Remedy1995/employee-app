import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '../test/helpers'
import LoginPage from '../pages/LoginPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return { ...actual, useNavigate: () => mockedNavigate }
})

describe('LoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders login form with username and password inputs', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('password field is of type password', () => {
        renderWithProviders(<LoginPage />)
        const passwordInput = screen.getByLabelText(/password/i)
        expect(passwordInput).toHaveAttribute('type', 'password')
    })

    it('shows error when submitting empty form', async () => {
        const user = userEvent.setup()
        renderWithProviders(<LoginPage />)

        await user.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(/please enter both/i)
        })
    })

    it('shows error for wrong credentials', async () => {
        const user = userEvent.setup()
        renderWithProviders(<LoginPage />)

        await user.type(screen.getByLabelText(/username/i), 'wronguser')
        await user.type(screen.getByLabelText(/password/i), 'wrongpass')
        await user.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(/invalid/i)
        })
    })

    it('shows error when only username is provided', async () => {
        const user = userEvent.setup()
        renderWithProviders(<LoginPage />)

        await user.type(screen.getByLabelText(/username/i), 'testuser')
        await user.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(screen.getByRole('alert')).toBeInTheDocument()
        })
    })

    it('navigates to /list on successful login', async () => {
        const user = userEvent.setup()
        renderWithProviders(<LoginPage />)

        await user.type(screen.getByLabelText(/username/i), 'testuser')
        await user.type(screen.getByLabelText(/password/i), 'Test123')
        await user.click(screen.getByRole('button', { name: /sign in/i }))

        await waitFor(() => {
            expect(mockedNavigate).toHaveBeenCalledWith('/list')
        })
    })

    it('displays the demo credentials hint', () => {
        renderWithProviders(<LoginPage />)
        expect(screen.getByText(/testuser/)).toBeInTheDocument()
        expect(screen.getByText(/Test123/)).toBeInTheDocument()
    })

    it('has correct form id', () => {
        renderWithProviders(<LoginPage />)
        expect(document.getElementById('login-form')).toBeInTheDocument()
    })

    it('inputs accept user typing', async () => {
        const user = userEvent.setup()
        renderWithProviders(<LoginPage />)

        const usernameInput = screen.getByLabelText(/username/i)
        const passwordInput = screen.getByLabelText(/password/i)

        await user.type(usernameInput, 'hello')
        await user.type(passwordInput, 'world')

        expect(usernameInput).toHaveValue('hello')
        expect(passwordInput).toHaveValue('world')
    })
})
