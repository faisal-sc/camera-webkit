import { useState, useRef, useCallback } from 'react'
import CameraModal from './components/CameraModal'
import ImageGrid from './components/ImageGrid'

const MAX_IMAGES = 10

function isMobile() {
  return navigator.maxTouchPoints > 0 && window.innerWidth <= 1024
}

let nextId = 1

export default function App() {
  const [images, setImages] = useState([])
  const [showCamera, setShowCamera] = useState(false)
  const [showActionSheet, setShowActionSheet] = useState(false)
  const [message, setMessage] = useState(null)
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const showMessage = useCallback((text, duration = 3000) => {
    setMessage(text)
    setTimeout(() => setMessage(null), duration)
  }, [])

  function addImages(files) {
    const remaining = MAX_IMAGES - images.length
    if (remaining <= 0) {
      showMessage(`Maximum of ${MAX_IMAGES} images reached.`)
      return
    }
    const toAdd = Array.from(files).slice(0, remaining)
    if (files.length > remaining) {
      showMessage(`Only ${remaining} more image(s) can be added. Some were skipped.`)
    }
    const newImages = toAdd.map((file) => ({
      id: nextId++,
      file,
      url: URL.createObjectURL(file),
    }))
    setImages((prev) => [...prev, ...newImages])
  }

  function removeImage(id) {
    setImages((prev) => {
      const img = prev.find((i) => i.id === id)
      if (img) URL.revokeObjectURL(img.url)
      return prev.filter((i) => i.id !== id)
    })
  }

  function handleCameraClick() {
    if (isMobile()) {
      cameraInputRef.current.value = ''
      cameraInputRef.current.click()
    } else {
      setShowCamera(true)
    }
  }

  function handleCameraCapture(file) {
    addImages([file])
    setShowCamera(false)
  }

  function handleCameraInput(e) {
    if (e.target.files?.length) {
      addImages(e.target.files)
    }
  }

  function handleGalleryClick() {
    if (isMobile()) {
      setShowActionSheet(true)
    } else {
      galleryInputRef.current.value = ''
      galleryInputRef.current.click()
    }
  }

  function handleActionSheetCamera() {
    setShowActionSheet(false)
    cameraInputRef.current.value = ''
    cameraInputRef.current.click()
  }

  function handleActionSheetGallery() {
    setShowActionSheet(false)
    galleryInputRef.current.value = ''
    galleryInputRef.current.click()
  }

  function handleGalleryInput(e) {
    if (e.target.files?.length) {
      addImages(e.target.files)
    }
  }

  async function handleShare() {
    if (images.length === 0) return

    const files = images.map((img) => img.file)

    if (navigator.canShare && navigator.canShare({ files })) {
      try {
        await navigator.share({ files, title: 'Shared Photos' })
      } catch (err) {
        if (err.name !== 'AbortError') {
          showMessage('Sharing failed: ' + err.message)
        }
      }
    } else {
      showMessage('Sharing is not supported on this browser. Try on a mobile device.')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Camera WebKit</h1>
      </header>

      {message && <div className="toast">{message}</div>}

      <div className="button-bar">
        <button className="btn btn-camera" onClick={handleCameraClick}>
          Camera
        </button>
        <button className="btn btn-gallery" onClick={handleGalleryClick}>
          Gallery
        </button>
        <button className="btn btn-share" onClick={handleShare} disabled={images.length === 0}>
          Share
        </button>
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        onChange={handleCameraInput}
        hidden
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        onChange={handleGalleryInput}
        hidden
      />

      <ImageGrid images={images} onRemove={removeImage} />

      {showCamera && <CameraModal onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />}

      {showActionSheet && (
        <div className="action-sheet-overlay" onClick={() => setShowActionSheet(false)}>
          <div className="action-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="action-sheet-group">
              <button className="action-sheet-btn" onClick={handleActionSheetCamera}>
                Take Photo
              </button>
              <button className="action-sheet-btn" onClick={handleActionSheetGallery}>
                Photo Library
              </button>
            </div>
            <div className="action-sheet-group">
              <button className="action-sheet-btn action-sheet-cancel" onClick={() => setShowActionSheet(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
