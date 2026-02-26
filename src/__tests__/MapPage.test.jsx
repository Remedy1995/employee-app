import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, createMockFetch } from '../test/helpers'
import MapPage from '../pages/MapPage'

const mockedNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return { ...actual, useNavigate: () => mockedNavigate }
})

// Mock react-leaflet to avoid DOM issues in jsdom
vi.mock('react-leaflet', () => ({
    MapContainer: ({ children, ...props }) => <div data-testid="leaflet-map" {...props}>{children}</div>,
    TileLayer: () => <div data-testid="tile-layer" />,
    Marker: ({ children, position }) => <div data-testid="map-marker" data-position={position?.join(',')}>{children}</div>,
    Popup: ({ children }) => <div data-testid="map-popup">{children}</div>,
}))

vi.mock('leaflet', () => ({
    __esModule: true,
    default: {
        Icon: {
            Default: {
                prototype: { _getIconUrl: null },
                mergeOptions: vi.fn(),
            },
        },
    },
}))

describe('MapPage', () => {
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
        renderWithProviders(<MapPage />)
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })

    it('renders map container after loading', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        await waitFor(() => {
            expect(screen.getByTestId('map-container')).toBeInTheDocument()
        })
    })

    it('renders leaflet map component', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        await waitFor(() => {
            expect(screen.getByTestId('leaflet-map')).toBeInTheDocument()
        })
    })

    it('renders markers for cities', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        await waitFor(() => {
            const markers = screen.getAllByTestId('map-marker')
            expect(markers.length).toBeGreaterThan(0)
        })
    })

    it('has a back button', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        expect(screen.getByText(/back to list/i)).toBeInTheDocument()
    })

    it('navigates to /list on back button click', async () => {
        const user = userEvent.setup()
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        await user.click(screen.getByText(/back to list/i))
        expect(mockedNavigate).toHaveBeenCalledWith('/list')
    })

    it('shows page title', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        expect(screen.getByText(/global offices/i)).toBeInTheDocument()
    })

    it('renders city summary cards after loading', async () => {
        global.fetch = createMockFetch()
        renderWithProviders(<MapPage />)

        await waitFor(() => {
            expect(screen.getByText('Edinburgh')).toBeInTheDocument()
            expect(screen.getByText('Tokyo')).toBeInTheDocument()
            expect(screen.getByText('San Francisco')).toBeInTheDocument()
        })
    })
})
