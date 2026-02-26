import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../context/EmployeeDataContext'
import { FiSearch, FiBarChart2, FiMap } from 'react-icons/fi'

const ITEMS_PER_PAGE = 10
const FIELDS = ['Name', 'Position', 'Office', 'ID', 'Start Date', 'Salary']

export default function ListPage() {
    const { employees, loading, error } = useEmployeeData()
    const [search, setSearch] = useState('')
    const [sortField, setSortField] = useState(null)
    const [sortDir, setSortDir] = useState('asc')
    const [page, setPage] = useState(1)
    const navigate = useNavigate()

    const filtered = useMemo(() => {
        let data = employees
        if (search.trim()) {
            const q = search.toLowerCase()
            data = data.filter(
                (e) =>
                    e.name.toLowerCase().includes(q) ||
                    e.position.toLowerCase().includes(q) ||
                    e.office.toLowerCase().includes(q) ||
                    e.empId.includes(q)
            )
        }
        if (sortField !== null) {
            const key = ['name', 'position', 'office', 'empId', 'startDate', 'salary'][sortField]
            data = [...data].sort((a, b) => {
                let valA = a[key], valB = b[key]
                if (key === 'salary') {
                    valA = parseFloat(valA.replace(/[$,]/g, ''))
                    valB = parseFloat(valB.replace(/[$,]/g, ''))
                    return sortDir === 'asc' ? valA - valB : valB - valA
                }
                return sortDir === 'asc'
                    ? valA.localeCompare(valB)
                    : valB.localeCompare(valA)
            })
        }
        return data
    }, [employees, search, sortField, sortDir])

    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
    const paged = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

    // Reset page on filter/sort change
    const prevSearch = useMemo(() => search, [search])
    const prevSortField = useMemo(() => sortField, [sortField])
    const prevSortDir = useMemo(() => sortDir, [sortDir])
    if (page !== 1 && (prevSearch !== undefined || prevSortField !== undefined || prevSortDir !== undefined)) {
        // page reset is handled below via the key approach
    }

    const handleSort = (idx) => {
        if (sortField === idx) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
        } else {
            setSortField(idx)
            setSortDir('asc')
        }
        setPage(1)
    }

    const handleSearchChange = (e) => {
        setSearch(e.target.value)
        setPage(1)
    }

    const sortIndicator = (idx) => {
        if (sortField !== idx) return ''
        return sortDir === 'asc' ? ' ↑' : ' ↓'
    }

    if (loading) {
        return (
            <div className="page-wrapper">
                <div className="container">
                    <div className="spinner-container" data-testid="loading-spinner">
                        <div className="spinner" />
                        <p style={{ color: 'var(--text-muted)' }}>Loading employee data...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="page-wrapper">
                <div className="container">
                    <div className="alert alert-error" role="alert" data-testid="error-message">
                        {error}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="page-wrapper">
            <div className="container">
                <h1 className="page-title">Employees</h1>
                <p className="page-subtitle">
                    {employees.length} team members across {new Set(employees.map((e) => e.office)).size} offices worldwide
                </p>

                {/* Toolbar */}
                <div className="toolbar">
                    <div className="search-bar">
                        <span className="search-icon"><FiSearch /></span>
                        <input
                            className="input-field"
                            type="text"
                            placeholder="Search employees..."
                            value={search}
                            onChange={handleSearchChange}
                            id="search-input"
                        />
                    </div>
                    <div className="toolbar-actions">
                        <button
                            className="btn btn-secondary"
                            onClick={() => navigate('/chart')}
                            id="chart-btn"
                        >
                            <FiBarChart2 /> Salary Chart
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={() => navigate('/map')}
                            id="map-btn"
                        >
                            <FiMap /> City Map
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="glass-card" style={{ overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table" id="employee-table">
                            <thead>
                                <tr>
                                    {FIELDS.map((f, i) => (
                                        <th
                                            key={f}
                                            onClick={() => handleSort(i)}
                                            className={sortField === i ? 'sorted' : ''}
                                        >
                                            {f}{sortIndicator(i)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paged.map((emp) => (
                                    <tr
                                        key={emp.id}
                                        onClick={() => navigate(`/details/${emp.id}`)}
                                        data-testid={`employee-row-${emp.id}`}
                                    >
                                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{emp.name}</td>
                                        <td>{emp.position}</td>
                                        <td>
                                            <span className="badge badge-accent">{emp.office}</span>
                                        </td>
                                        <td style={{ fontFamily: 'monospace' }}>{emp.empId}</td>
                                        <td>{emp.startDate}</td>
                                        <td style={{ color: 'var(--success)', fontWeight: 600 }}>{emp.salary}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="pagination" data-testid="pagination">
                        <button
                            className="page-btn"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Prev
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter((p) => Math.abs(p - page) <= 2 || p === 1 || p === totalPages)
                            .map((p, idx, arr) => {
                                const prev = arr[idx - 1]
                                const showEllipsis = prev && p - prev > 1
                                return (
                                    <span key={p}>
                                        {showEllipsis && <span className="page-info">…</span>}
                                        <button
                                            className={`page-btn${p === page ? ' active' : ''}`}
                                            onClick={() => setPage(p)}
                                        >
                                            {p}
                                        </button>
                                    </span>
                                )
                            })}
                        <button
                            className="page-btn"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
