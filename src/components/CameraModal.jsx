import { useEffect, useRef, useState } from 'react'

export default function CameraModal({ onCapture, onClose }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [error, setError] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => setReady(true)
      } catch (err) {
        if (!cancelled) {
          if (err.name === 'NotAllowedError') {
            setError('Camera access denied. Please enable camera permission in your browser settings.')
          } else {
            setError('Could not access camera: ' + err.message)
          }
        }
      }
    }

    startCamera()

    return () => {
      cancelled = true
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  function handleCapture() {
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' })
          onCapture(file)
        }
      },
      'image/jpeg',
      0.9,
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Camera</h2>
          <button className="modal-close-btn" onClick={onClose}>
            X
          </button>
        </div>
        {error ? (
          <div className="modal-error">{error}</div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline muted className="camera-preview" />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <div className="modal-actions">
              <button className="btn btn-capture" onClick={handleCapture} disabled={!ready}>
                Capture
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
