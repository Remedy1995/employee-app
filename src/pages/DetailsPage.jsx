import { useState, useRef, useCallback, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../context/EmployeeDataContext'
import {
    FiArrowLeft, FiCamera, FiX, FiAlertTriangle,
    FiUser, FiBriefcase, FiMapPin, FiHash, FiCalendar, FiDollarSign,
} from 'react-icons/fi'

export default function DetailsPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { employees, loading } = useEmployeeData()
    const [showCamera, setShowCamera] = useState(false)
    const [cameraError, setCameraError] = useState(null)
    const [streamReady, setStreamReady] = useState(false)
    const videoRef = useRef(null)
    const canvasRef = useRef(null)
    const streamRef = useRef(null)

    const idx = parseInt(id, 10)
    const employee = employees[idx] || null

    const startCamera = useCallback(async () => {
        setCameraError(null)
        setStreamReady(false)
        setShowCamera(true)

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                },
                audio: false,
            })
            streamRef.current = stream
            if (videoRef.current) {
                videoRef.current.srcObject = stream
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current.play()
                    setStreamReady(true)
                }
            }
        } catch (err) {
            console.error('Camera error:', err)
            if (err.name === 'NotAllowedError') {
                setCameraError('Camera access denied. Please allow camera permissions in your browser settings and try again.')
            } else if (err.name === 'NotFoundError') {
                setCameraError('No camera found on this device.')
            } else if (err.name === 'NotReadableError') {
                setCameraError('Camera is in use by another application. Please close it and try again.')
            } else {
                setCameraError(`Could not access camera: ${err.message}`)
            }
        }
    }, [])

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
            streamRef.current = null
        }
        setShowCamera(false)
        setStreamReady(false)
        setCameraError(null)
    }, [])

    // Cleanup stream on unmount
    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    const capturePhoto = useCallback(() => {
        const video = videoRef.current
        const canvas = canvasRef.current
        if (!video || !canvas) return

        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imageSrc = canvas.toDataURL('image/jpeg', 0.92)

        // Stop the camera before navigating
        stopCamera()

        if (imageSrc) {
            navigate('/photo', {
                state: { photo: imageSrc, employeeName: employee?.name },
            })
        }
    }, [navigate, employee, stopCamera])

    if (loading) {
        return (
            <div className="page-wrapper">
                <div className="container">
                    <div className="spinner-container" data-testid="loading-spinner">
                        <div className="spinner" />
                    </div>
                </div>
            </div>
        )
    }

    if (!employee) {
        return (
            <div className="page-wrapper">
                <div className="container">
                    <div className="alert alert-error">Employee not found</div>
                    <button className="btn btn-secondary" onClick={() => navigate('/list')} style={{ marginTop: 'var(--space-md)' }}>
                        <FiArrowLeft /> Back to List
                    </button>
                </div>
            </div>
        )
    }

    const details = [
        { label: 'Full Name', value: employee.name, icon: <FiUser /> },
        { label: 'Position', value: employee.position, icon: <FiBriefcase /> },
        { label: 'Office', value: employee.office, icon: <FiMapPin /> },
        { label: 'Employee ID', value: employee.empId, icon: <FiHash /> },
        { label: 'Start Date', value: employee.startDate, icon: <FiCalendar /> },
        { label: 'Salary', value: employee.salary, icon: <FiDollarSign /> },
    ]

    return (
        <div className="page-wrapper">
            <div className="container" style={{ maxWidth: '700px' }}>
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate('/list')}
                    style={{ marginBottom: 'var(--space-lg)' }}
                    id="back-btn"
                >
                    <FiArrowLeft /> Back to List
                </button>

                <h1 className="page-title">{employee.name}</h1>
                <p className="page-subtitle">
                    <span className="badge badge-accent">{employee.position}</span>
                </p>

                {/* Details Card */}
                <div className="glass-card detail-card animate-slide-up" data-testid="detail-card">
                    {details.map(({ label, value, icon }) => (
                        <div className="detail-row" key={label}>
                            <span className="detail-label">{icon} {label}</span>
                            <span className="detail-value">{value}</span>
                        </div>
                    ))}
                </div>

                {/* Camera Section */}
                <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center' }}>
                    {!showCamera ? (
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={startCamera}
                            id="capture-photo-btn"
                        >
                            <FiCamera /> Capture Photo
                        </button>
                    ) : (
                        <div className="glass-card animate-slide-up" style={{ padding: 'var(--space-lg)' }}>
                            {cameraError ? (
                                <div>
                                    <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)', color: 'var(--warning)' }}>
                                        <FiAlertTriangle size={48} />
                                    </div>
                                    <p style={{ color: 'var(--error)', marginBottom: 'var(--space-lg)', fontSize: '0.95rem' }}>
                                        {cameraError}
                                    </p>
                                    <button className="btn btn-secondary" onClick={stopCamera}>
                                        <FiX /> Close
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="photo-frame" style={{ margin: '0 auto', maxWidth: '480px', position: 'relative' }}>
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            style={{
                                                width: '100%',
                                                display: 'block',
                                                borderRadius: '8px',
                                                transform: 'scaleX(-1)',
                                            }}
                                            data-testid="camera-video"
                                        />
                                        {!streamReady && (
                                            <div style={{
                                                position: 'absolute',
                                                top: 0, left: 0, right: 0, bottom: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                background: 'rgba(255,255,255,0.8)',
                                                borderRadius: '8px',
                                                color: 'var(--text-muted)',
                                            }}>
                                                <div>
                                                    <div className="spinner" style={{ margin: '0 auto var(--space-sm)' }} />
                                                    <p>Starting camera...</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Hidden canvas for capturing the frame */}
                                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                                    <div style={{ marginTop: 'var(--space-lg)', display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center' }}>
                                        <button
                                            className="btn btn-primary"
                                            onClick={capturePhoto}
                                            disabled={!streamReady}
                                            id="take-photo-btn"
                                            style={{ opacity: streamReady ? 1 : 0.5 }}
                                        >
                                            <FiCamera /> Take Photo
                                        </button>
                                        <button className="btn btn-secondary" onClick={stopCamera}>
                                            <FiX /> Cancel
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
