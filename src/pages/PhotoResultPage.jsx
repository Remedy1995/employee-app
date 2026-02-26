import { useLocation, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiDownload, FiCamera } from 'react-icons/fi'

export default function PhotoResultPage() {
    const location = useLocation()
    const navigate = useNavigate()
    const { photo, employeeName } = location.state || {}

    const handleDownload = () => {
        if (!photo) return
        const link = document.createElement('a')
        link.href = photo
        link.download = `${employeeName || 'employee'}-photo.jpg`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    if (!photo) {
        return (
            <div className="page-wrapper">
                <div className="container" style={{ textAlign: 'center' }}>
                    <div className="glass-card" style={{ padding: 'var(--space-2xl)', maxWidth: '500px', margin: '0 auto' }}>
                        <div style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                            <FiCamera size={48} />
                        </div>
                        <h2 style={{ marginBottom: 'var(--space-sm)' }}>No Photo Captured</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
                            Go to an employee's details page to capture a photo.
                        </p>
                        <button className="btn btn-primary" onClick={() => navigate('/list')} id="go-to-list-btn">
                            <FiArrowLeft /> Go to Employee List
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="page-wrapper">
            <div className="container" style={{ maxWidth: '700px' }}>
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(-1)}
                    style={{ marginBottom: 'var(--space-lg)' }}
                    id="back-btn"
                >
                    <FiArrowLeft /> Back
                </button>

                <h1 className="page-title">Photo Captured</h1>
                <p className="page-subtitle">
                    {employeeName ? (
                        <>Photo for <strong style={{ color: 'var(--accent)' }}>{employeeName}</strong></>
                    ) : 'Your captured photo'}
                </p>

                <div className="glass-card animate-slide-up" style={{ padding: 'var(--space-lg)', textAlign: 'center' }}>
                    <div className="photo-frame" style={{ margin: '0 auto', maxWidth: '480px' }}>
                        <img
                            src={photo}
                            alt={`Captured photo of ${employeeName || 'employee'}`}
                            data-testid="captured-photo"
                            style={{ width: '100%', display: 'block' }}
                        />
                    </div>

                    <div style={{ marginTop: 'var(--space-xl)', display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button className="btn btn-primary" onClick={handleDownload} id="download-btn">
                            <FiDownload /> Download Photo
                        </button>
                        <button className="btn btn-secondary" onClick={() => navigate('/list')} id="back-to-list-btn">
                            <FiArrowLeft /> Back to List
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
