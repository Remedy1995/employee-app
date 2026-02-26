import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../context/EmployeeDataContext'
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell, Legend,
} from 'recharts'
import { FiArrowLeft, FiAward, FiBarChart2, FiCreditCard } from 'react-icons/fi'

const COLORS = [
    '#6c63ff', '#a855f7', '#ec4899', '#f97316', '#eab308',
    '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#f43f5e',
]

const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    const data = payload[0].payload
    return (
        <div style={{
            background: '#ffffff',
            border: '1px solid rgba(0,0,0,0.08)',
            borderRadius: '8px',
            padding: '12px 16px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        }}>
            <p style={{ fontWeight: 700, marginBottom: 4, color: '#1e293b' }}>{data.name}</p>
            <p style={{ color: '#16a34a', fontWeight: 600 }}>{data.formattedSalary}</p>
            <p style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{data.position}</p>
        </div>
    )
}

export default function BarGraphPage() {
    const { employees, loading } = useEmployeeData()
    const navigate = useNavigate()

    const chartData = useMemo(() => {
        return employees.slice(0, 10).map((emp) => ({
            name: emp.name.split(' ')[1] || emp.name,
            fullName: emp.name,
            position: emp.position,
            salary: parseFloat(emp.salary.replace(/[$,]/g, '')),
            formattedSalary: emp.salary,
        }))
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

                <h1 className="page-title">Salary Overview</h1>
                <p className="page-subtitle">Top 10 employees by salary comparison</p>

                <div className="glass-card chart-container" data-testid="chart-container">
                    {loading ? (
                        <div className="spinner-container" data-testid="loading-spinner">
                            <div className="spinner" />
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    angle={-35}
                                    textAnchor="end"
                                    axisLine={{ stroke: 'rgba(0,0,0,0.1)' }}
                                />
                                <YAxis
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={{ stroke: 'rgba(0,0,0,0.1)' }}
                                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }} />
                                <Legend
                                    wrapperStyle={{ color: '#64748b', paddingTop: 20 }}
                                />
                                <Bar
                                    dataKey="salary"
                                    name="Annual Salary ($)"
                                    radius={[6, 6, 0, 0]}
                                    animationDuration={1200}
                                    animationEasing="ease-out"
                                >
                                    {chartData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Summary cards */}
                {!loading && chartData.length > 0 && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: 'var(--space-md)',
                        marginTop: 'var(--space-xl)',
                    }}>
                        {[
                            {
                                label: 'Highest Salary',
                                value: chartData.reduce((a, b) => a.salary > b.salary ? a : b).formattedSalary,
                                icon: <FiAward size={28} />,
                            },
                            {
                                label: 'Average Salary',
                                value: `$${Math.round(chartData.reduce((s, e) => s + e.salary, 0) / chartData.length).toLocaleString()}`,
                                icon: <FiBarChart2 size={28} />,
                            },
                            {
                                label: 'Total Payroll',
                                value: `$${Math.round(chartData.reduce((s, e) => s + e.salary, 0)).toLocaleString()}`,
                                icon: <FiCreditCard size={28} />,
                            },
                        ].map(({ label, value, icon }) => (
                            <div className="glass-card animate-slide-up" key={label} style={{ padding: 'var(--space-lg)', textAlign: 'center' }}>
                                <div style={{ color: 'var(--accent)', marginBottom: 'var(--space-xs)' }}>{icon}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
                                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--success)', marginTop: 'var(--space-xs)' }}>{value}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
