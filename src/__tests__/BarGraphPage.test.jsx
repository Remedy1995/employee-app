import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, createMockFetch } from '../test/helpers'
import BarGraphPage from '../pages/BarGraphPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return { ...actual, useNavigate: () => mockedNavigate }
})

// Mock recharts to avoid SVG rendering issues in jsdom
vi.mock('recharts', () => {
    const MockResponsiveContainer = ({ children }) => <div data-testid="responsive-chart">{children}</div>
    const MockBarChart = ({ children }) => <div data-testid="bar-chart">{children}</div>
    const MockBar = () => <div data-testid="bar" />
    const MockXAxis = () => <div />
    const MockYAxis = () => <div />
    const MockCartesianGrid = () => <div />
    const MockTooltip = () => <div />
    const MockLegend = () => <div />
    const MockCell = () => <div />
    return {
        ResponsiveContainer: MockResponsiveContainer,
        BarChart: MockBarChart,
        Bar: MockBar,
        XAxis: MockXAxis,
        YAxis: MockYAxis,
        CartesianGrid: MockCartesianGrid,
        Tooltip: MockTooltip,
        Legend: MockLegend,
        Cell: MockCell,
    }
})

describe('BarGraphPage', () => {
    let originalFetch

    beforeEach(() => {
        vi.clearAllMocks()
        originalFetch = global.fetch
    })

    afterEach(() => {
        global.fetch = originalFetch
    })

    it('shows loading spinner while fetching', () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })

    it('renders chart container after loading', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await waitFor(() => {
            expect(screen.getByTestId('chart-container')).toBeInTheDocument()
        })
    })

    it('renders bar chart component', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await waitFor(() => {
            expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
        })
    })

    it('has a back button', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await waitFor(() => {
            expect(screen.getByText(/back to list/i)).toBeInTheDocument()
        })
    })

    it('navigates to /list on back button click', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await user.click(screen.getByText(/back to list/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/list')
    })

    it('shows page title', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await waitFor(() => {
            expect(screen.getByText(/salary overview/i)).toBeInTheDocument()
        })
    })

    it('shows summary cards after data loads', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<BarGraphPage />)

        await waitFor(() => {
            expect(screen.getByText(/highest salary/i)).toBeInTheDocument()
        })
        expect(screen.getByText(/average salary/i)).toBeInTheDocument()
        expect(screen.getByText(/total payroll/i)).toBeInTheDocument()
    })
})
