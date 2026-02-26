import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'

/**
 * Custom render that wraps component in AuthProvider + MemoryRouter.
 * @param {React.ReactElement} ui - component to render
 * @param {object} options - extra options
 * @param {string[]} options.initialEntries - initial route entries
 * @param {object} options.renderOptions - RTL render options
 */
export function renderWithProviders(ui, { initialEntries = ['/'], ...renderOptions } = {}) {
    function Wrapper({ children }) {
        return (
            <AuthProvider>
                <MemoryRouter initialEntries={initialEntries}>
                    {children}
                </MemoryRouter>
            </AuthProvider>
        )
    }
    return render(ui, { wrapper: Wrapper, ...renderOptions })
}

/**
 * Mock employee data matching API shape
 */
export const mockApiResponse = {
    TABLE_DATA: {
        data: [
            ['Tiger Nixon', 'System Architect', 'Edinburgh', '5421', '2011/04/25', '$320,800'],
            ['Garrett Winters', 'Accountant', 'Tokyo', '8422', '2011/07/25', '$170,750'],
            ['Ashton Cox', 'Junior Technical Author', 'San Francisco', '1562', '2009/01/12', '$86,000'],
            ['Cedric Kelly', 'Senior Javascript Developer', 'Edinburgh', '6224', '2012/03/29', '$433,060'],
            ['Airi Satou', 'Accountant', 'Tokyo', '5407', '2008/11/28', '$162,700'],
            ['Brielle Williamson', 'Integration Specialist', 'New York', '4804', '2012/12/02', '$372,000'],
            ['Herrod Chandler', 'Sales Assistant', 'San Francisco', '9608', '2012/08/06', '$137,500'],
            ['Rhona Davidson', 'Integration Specialist', 'Tokyo', '6200', '2010/10/14', '$327,900'],
            ['Colleen Hurst', 'Javascript Developer', 'San Francisco', '2360', '2009/09/15', '$205,500'],
            ['Sonya Frost', 'Software Engineer', 'Edinburgh', '1667', '2008/12/13', '$103,600'],
        ],
    },
}

/**
 * Creates a mock fetch that resolves with the given data.
 */
export function createMockFetch(data = mockApiResponse, ok = true) {
    return vi.fn(() =>
        Promise.resolve({
            ok,
            json: () => Promise.resolve(data),
        })
    )
}

/**
 * Creates a failing mock fetch.
 */
export function createFailingFetch() {
    return vi.fn(() => Promise.reject(new Error('Network error')))
}
