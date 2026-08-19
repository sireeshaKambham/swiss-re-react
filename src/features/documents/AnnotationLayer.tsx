import type { MouseEvent } from 'react'
import type { Annotation } from './documents.types'
import styles from './AnnotationLayer.module.css'

type AnnotationLayerProps = {
  annotations: Annotation[]
  annotateMode: boolean
  onAddAnnotation: (x: number, y: number) => void
}

export function AnnotationLayer({
  annotations,
  annotateMode,
  onAddAnnotation,
}: AnnotationLayerProps) {
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!annotateMode) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    onAddAnnotation(x, y)
  }

  return (
    <div
      className={annotateMode ? styles.layer : styles.layerDisabled}
      onClick={handleClick}
      role="presentation"
    >
      {annotations.map((annotation) => (
        <div
          key={annotation.id}
          className={styles.pin}
          style={{ left: `${annotation.x * 100}%`, top: `${annotation.y * 100}%` }}
        >
          <span className={styles.marker} aria-hidden="true" />
          <div className={styles.tooltip}>
            {annotation.text}
            <span className={styles.author}>{annotation.author}</span>
          </div>
        </div>
      ))}
      {annotateMode && <span className={styles.hint}>Click to add a comment</span>}
    </div>
  )
}
