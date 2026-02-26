import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { createMockFetch, mockApiResponse } from '../test/helpers'
import DetailsPage from '../pages/DetailsPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return { ...actual, useNavigate: () => mockedNavigate }
})

// Mock react-webcam
vi.mock('react-webcam', () => ({
    __esModule: true,
    default: vi.fn().mockImplementation(({ 'data-testid': testId, ...props }) => (
        <video data-testid={testId || 'webcam'} {...props} />
    )),
}))

function renderDetailsPage(id = '0') {
    return render(
        <AuthProvider>
            <MemoryRouter initialEntries={[`/details/${id}`]}>
                <Routes>
                    <Route path="/details/:id" element={<DetailsPage />} />
                </Routes>
            </MemoryRouter>
        </AuthProvider>
    )
}

describe('DetailsPage', () => {
    let originalFetch

    beforeEach(() => {
        vi.clearAllMocks()
        originalFetch = global.fetch
        global.fetch = createMockFetch()
    })

    afterEach(() => {
        global.fetch = originalFetch
    })

    it('renders employee details after loading', async () => {
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        // Name appears in h1 page title AND in detail card — use getAllByText
        const nameElements = screen.getAllByText('Tiger Nixon')
        expect(nameElements.length).toBeGreaterThanOrEqual(1)

        // Check each detail value in the detail card
        expect(screen.getByText('Edinburgh')).toBeInTheDocument()
        expect(screen.getByText('5421')).toBeInTheDocument()
        expect(screen.getByText('2011/04/25')).toBeInTheDocument()
        expect(screen.getByText('$320,800')).toBeInTheDocument()
    })

    it('shows the page title with employee name', async () => {
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        const heading = screen.getByRole('heading', { level: 1 })
        expect(heading).toHaveTextContent('Tiger Nixon')
    })

    it('shows all detail labels', async () => {
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        expect(screen.getByText(/Full Name/)).toBeInTheDocument()
        expect(screen.getByText(/Position/)).toBeInTheDocument()
        expect(screen.getByText(/Office/)).toBeInTheDocument()
        expect(screen.getByText(/Employee ID/)).toBeInTheDocument()
        expect(screen.getByText(/Start Date/)).toBeInTheDocument()
        expect(screen.getByText(/Salary/)).toBeInTheDocument()
    })

    it('has a capture photo button', async () => {
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        expect(screen.getByText(/Capture Photo/)).toBeInTheDocument()
    })

    it('shows webcam when capture button is clicked', async () => {
        const user = userEvent.setup()
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        await user.click(screen.getByText(/Capture Photo/))
        expect(screen.getByTestId('webcam')).toBeInTheDocument()
    })

    it('shows take photo and cancel buttons after webcam opens', async () => {
        const user = userEvent.setup()
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        await user.click(screen.getByText(/Capture Photo/))
        expect(screen.getByText(/Take Photo/)).toBeInTheDocument()
        expect(screen.getByText(/Cancel/)).toBeInTheDocument()
    })

    it('has a back to list button', async () => {
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        expect(screen.getByText(/Back to List/)).toBeInTheDocument()
    })

    it('navigates back to list on back button click', async () => {
        const user = userEvent.setup()
        renderDetailsPage('0')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        await user.click(screen.getByText(/Back to List/))
        expect(mockedNavigate).toHaveBeenCalledWith('/list')
    })

    it('renders different employee based on id parameter', async () => {
        renderDetailsPage('1')

        await waitFor(() => {
            expect(screen.getByTestId('detail-card')).toBeInTheDocument()
        })

        const heading = screen.getByRole('heading', { level: 1 })
        expect(heading).toHaveTextContent('Garrett Winters')
        expect(screen.getByText('8422')).toBeInTheDocument()
        expect(screen.getByText('$170,750')).toBeInTheDocument()
    })
})
