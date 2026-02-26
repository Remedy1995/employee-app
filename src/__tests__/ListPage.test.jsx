import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, mockApiResponse, createMockFetch, createFailingFetch } from '../test/helpers'
import ListPage from '../pages/ListPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return { ...actual, useNavigate: () => mockedNavigate }
})

describe('ListPage', () => {
    let originalFetch

    beforeEach(() => {
        vi.clearAllMocks()
        originalFetch = global.fetch
    })

    afterEach(() => {
        global.fetch = originalFetch
    })

    it('displays loading spinner initially', () => {
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })

    it('renders employee table after data loads', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })
        expect(screen.getByText('Garrett Winters')).toBeInTheDocument()
        expect(screen.getByText('System Architect')).toBeInTheDocument()
    })

    it('shows all column headers', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        expect(screen.getByText('Name')).toBeInTheDocument()
        expect(screen.getByText('Position')).toBeInTheDocument()
        expect(screen.getByText('Office')).toBeInTheDocument()
        expect(screen.getByText('ID')).toBeInTheDocument()
        expect(screen.getByText('Start Date')).toBeInTheDocument()
        expect(screen.getByText('Salary')).toBeInTheDocument()
    })

    it('filters employees by search input', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        const searchInput = screen.getByPlaceholderText(/search/i)
        await user.type(searchInput, 'Tiger')

        expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        expect(screen.queryByText('Garrett Winters')).not.toBeInTheDocument()
    })

    it('filters employees by position', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        await user.type(screen.getByPlaceholderText(/search/i), 'Accountant')

        expect(screen.getByText('Garrett Winters')).toBeInTheDocument()
        expect(screen.getByText('Airi Satou')).toBeInTheDocument()
        expect(screen.queryByText('Tiger Nixon')).not.toBeInTheDocument()
    })

    it('filters employees by city', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        await user.type(screen.getByPlaceholderText(/search/i), 'Tokyo')

        expect(screen.getByText('Garrett Winters')).toBeInTheDocument()
        expect(screen.queryByText('Tiger Nixon')).not.toBeInTheDocument()
    })

    it('navigates to details on row click', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        await user.click(screen.getByTestId('employee-row-0'))
        expect(mockedNavigate).toHaveBeenCalledWith('/details/0')
    })

    it('shows error on API failure', async () => {
        global.fetch = createFailingFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByTestId('error-message')).toBeInTheDocument()
        })
    })

    it('navigates to /chart when chart button is clicked', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        await user.click(screen.getByText(/salary chart/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/chart')
    })

    it('navigates to /map when map button is clicked', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText('Tiger Nixon')).toBeInTheDocument()
        })

        await user.click(screen.getByText(/city map/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/map')
    })

    it('correctly sends POST request to API', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(global.fetch).toHaveBeenCalledWith(
                'https://backend.jotish.in/backend_dev/gettabledata.php',
                expect.objectContaining({
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: 'test', password: '123456' }),
                })
            )
        })
    })

    it('displays employee count in subtitle', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<ListPage />)

        await waitFor(() => {
            expect(screen.getByText(/10 team members/)).toBeInTheDocument()
        })
    })
})
