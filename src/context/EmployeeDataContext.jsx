import { createContext, useContext, useState, useEffect, useMemo } from 'react'
import { useAuth } from './AuthContext'

const EmployeeDataContext = createContext(null)

const API_URL = 'https://backend.jotish.in/backend_dev/gettabledata.php'
const API_BODY = JSON.stringify({ username: 'test', password: '123456' })

/**
 * Geocode a city name using the Photon geocoder (free, OSM-based, CORS-friendly).
 * Returns [lat, lng] or null if not found.
 */
async function geocodeCity(cityName) {
    try {
        const res = await fetch(
            `https://photon.komoot.io/api/?q=${encodeURIComponent(cityName)}&limit=1&layer=city`
        )
        const data = await res.json()
        if (data?.features?.length > 0) {
            const [lng, lat] = data.features[0].geometry.coordinates
            return [lat, lng]
        }
        return null
    } catch {
        return null
    }
}

export function EmployeeDataProvider({ children }) {
    const { isAuthenticated } = useAuth()
    const [employees, setEmployees] = useState([])
    const [cityCoords, setCityCoords] = useState({})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!isAuthenticated) {
            setEmployees([])
            setCityCoords({})
            setLoading(false)
            setError(null)
            return
        }

        let cancelled = false

        const fetchData = async () => {
            try {
                setLoading(true)

                // 1. Fetch employee data
                const res = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: API_BODY,
                })
                if (!res.ok) throw new Error('Failed to fetch data')
                const json = await res.json()
                const rows = json?.TABLE_DATA?.data || []
                const mapped = rows.map((row, idx) => ({
                    id: idx,
                    name: row[0],
                    position: row[1],
                    office: row[2],
                    empId: row[3],
                    startDate: row[4],
                    salary: row[5],
                }))

                if (cancelled) return
                setEmployees(mapped)

                // 2. Extract unique cities and geocode them all in parallel
                const uniqueCities = [...new Set(mapped.map((e) => e.office))]
                const results = await Promise.all(
                    uniqueCities.map(async (city) => {
                        const result = await geocodeCity(city)
                        return [city, result]
                    })
                )

                if (!cancelled) {
                    const coords = {}
                    for (const [city, result] of results) {
                        if (result) coords[city] = result
                    }
                    setCityCoords(coords)
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || 'An error occurred')
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        fetchData()

        return () => {
            cancelled = true
        }
    }, [isAuthenticated])

    const value = useMemo(
        () => ({ employees, cityCoords, loading, error }),
        [employees, cityCoords, loading, error]
    )

    return (
        <EmployeeDataContext.Provider value={value}>
            {children}
        </EmployeeDataContext.Provider>
    )
}

export function useEmployeeData() {
    const context = useContext(EmployeeDataContext)
    if (!context) {
        throw new Error('useEmployeeData must be used within an EmployeeDataProvider')
    }
    return context
}

export default EmployeeDataContext
