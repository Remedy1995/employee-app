import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../context/EmployeeDataContext'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { FiArrowLeft, FiMapPin } from 'react-icons/fi'

// Fix default marker icons for Leaflet + Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function MapPage() {
    const { employees, cityCoords, loading } = useEmployeeData()
    const navigate = useNavigate()

    // Group employees by city
    const cityData = useMemo(() => {
        const cityMap = {}
        employees.forEach((emp) => {
            const city = emp.office
            if (!cityMap[city]) {
                cityMap[city] = { city, employees: [], totalSalary: 0 }
            }
            cityMap[city].employees.push({
                name: emp.name, position: emp.position, salary: emp.salary,
            })
            cityMap[city].totalSalary += parseFloat(emp.salary.replace(/[$,]/g, ''))
        })
        return Object.values(cityMap)
    }, [employees])

    return (
        <div className="page-wrapper">
            <div className="container">
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate('/list')}
                    style={{ marginBottom: 'var(--space-lg)' }}
                    id="back-btn"
                >
                    <FiArrowLeft /> Back to List
                </button>

                <h1 className="page-title">Global Offices</h1>
                <p className="page-subtitle">Employee distribution across {cityData.length} cities worldwide</p>

                {loading ? (
                    <div className="spinner-container" data-testid="loading-spinner">
                        <div className="spinner" />
                    </div>
                ) : (
                    <>
                        <div className="glass-card" style={{ overflow: 'hidden' }}>
                            <div className="map-container" data-testid="map-container">
                                <MapContainer
                                    center={[30, 0]}
                                    zoom={2}
                                    style={{ height: '100%', width: '100%' }}
                                    scrollWheelZoom={true}
                                >
                                    <TileLayer
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                                    />
                                    {cityData.map((city) => {
                                        const coords = cityCoords[city.city]
                                        if (!coords) return null
                                        return (
                                            <Marker key={city.city} position={coords}>
                                                <Popup>
                                                    <div style={{ fontFamily: 'Inter, sans-serif', minWidth: 180 }}>
                                                        <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#302b63' }}>
                                                            <FiMapPin style={{ marginRight: 4, verticalAlign: 'middle' }} /> {city.city}
                                                        </h3>
                                                        <p style={{ margin: '0 0 4px', fontSize: '0.85rem' }}>
                                                            <strong>{city.employees.length}</strong> employees
                                                        </p>
                                                        <p style={{ margin: '0 0 8px', fontSize: '0.85rem', color: '#22c55e' }}>
                                                            Total: ${city.totalSalary.toLocaleString()}
                                                        </p>
                                                        <div style={{ fontSize: '0.75rem', color: '#666', maxHeight: 100, overflowY: 'auto' }}>
                                                            {city.employees.slice(0, 5).map((e, i) => (
                                                                <div key={i}>{e.name} – {e.position}</div>
                                                            ))}
                                                            {city.employees.length > 5 && (
                                                                <div style={{ fontStyle: 'italic' }}>+{city.employees.length - 5} more</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        )
                                    })}
                                </MapContainer>
                            </div>
                        </div>

                        {/* City summary cards */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                            gap: 'var(--space-md)',
                            marginTop: 'var(--space-xl)',
                        }}>
                            {cityData.map((city) => (
                                <div className="glass-card animate-slide-up" key={city.city} style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                    <div style={{ color: 'var(--accent)' }}><FiMapPin size={24} /></div>
                                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 'var(--space-xs)' }}>{city.city}</div>
                                    <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '1.2rem' }}>{city.employees.length}</div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>employees</div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
