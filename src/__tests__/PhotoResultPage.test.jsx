import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import PhotoResultPage from '../pages/PhotoResultPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return {
        ...actual,
        useNavigate: () => mockedNavigate,
        useLocation: () => actual.useLocation(),
    }
})

function renderPhotoPage(state = null) {
    return render(
        <AuthProvider>
            <MemoryRouter initialEntries={[{ pathname: '/photo', state }]}>
                <PhotoResultPage />
            </MemoryRouter>
        </AuthProvider>
    )
}

describe('PhotoResultPage', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('shows no photo message when no photo data', () => {
        renderPhotoPage()
        expect(screen.getByText(/no photo captured/i)).toBeInTheDocument()
    })

    it('has a go to list button when no photo', () => {
        renderPhotoPage()
        expect(screen.getByText(/go to employee list/i)).toBeInTheDocument()
    })

    it('navigates to list when go to list button clicked (no photo)', async () => {
        const user = userEvent.setup()
        renderPhotoPage()

        await user.click(screen.getByText(/go to employee list/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/list')
    })

    it('displays captured photo when photo data exists', () => {
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })

        const img = screen.getByTestId('captured-photo')
        expect(img).toBeInTheDocument()
        expect(img).toHaveAttribute('src', 'data:image/jpeg;base64,abc123')
    })

    it('displays employee name in subtitle', () => {
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })
        expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
    })

    it('has download button when photo exists', () => {
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })
        expect(screen.getByText(/download photo/i)).toBeInTheDocument()
    })

    it('has back to list button when photo exists', () => {
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })
        expect(screen.getByText(/back to list/i)).toBeInTheDocument()
    })

    it('navigates to list when back to list is clicked', async () => {
        const user = userEvent.setup()
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })

        await user.click(screen.getByText(/back to list/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/list')
    })

    it('shows correct alt text on captured photo', () => {
        renderPhotoPage({ photo: 'data:image/jpeg;base64,abc123', employeeName: 'Tiger Nixon' })
        const img = screen.getByTestId('captured-photo')
        expect(img).toHaveAttribute('alt', 'Captured photo of Tiger Nixon')
    })
})
