export default function ImageGrid({ images, onRemove }) {
  if (images.length === 0) {
    return <div className="empty-state">No images yet. Use Camera or Gallery to add photos.</div>
  }

  return (
    <div className="image-grid-container">
      <div className="image-count">{images.length}/10 images</div>
      <div className="image-grid">
        {images.map((img) => (
          <div key={img.id} className="image-thumb">
            <img src={img.url} alt="Captured" />
            <button className="remove-btn" onClick={() => onRemove(img.id)} aria-label="Remove image">
              X
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
