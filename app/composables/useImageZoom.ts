export const useImageZoom = () => {
  const imageContainer = ref<HTMLElement | null>(null)
  const imageElement = ref<HTMLImageElement | null>(null)
  const scale = ref(1)
  const translateX = ref(0)
  const translateY = ref(0)
  const isDragging = ref(false)
  const dragStart = ref({ x: 0, y: 0 })
  const lastTranslate = ref({ x: 0, y: 0 })
  const minScale = ref(0.5)
  const maxScale = ref(5)

  // Touch support
  const touchStartDistance = ref(0)
  const touchStartScale = ref(1)

  const imageTransform = computed(() => {
    return {
      transform: `translate(calc(-50% + ${translateX.value}px), calc(-50% + ${translateY.value}px)) scale(${scale.value})`,
      transformOrigin: 'center center',
      transition: isDragging.value ? 'none' : 'transform 0.1s ease-out'
    }
  })

  // Вычисление масштаба для полного размещения изображения по высоте
  const calculateFitScale = (): number => {
    if (!imageContainer.value || !imageElement.value) return 1
    
    const containerRect = imageContainer.value.getBoundingClientRect()
    const containerHeight = containerRect.height - 32
    const containerWidth = containerRect.width - 32
    
    const imgHeight = imageElement.value.naturalHeight || imageElement.value.height || 0
    const imgWidth = imageElement.value.naturalWidth || imageElement.value.width || 0
    
    if (imgHeight === 0 || imgWidth === 0) return 1
    
    const scaleByHeight = containerHeight / imgHeight
    const scaleByWidth = containerWidth / imgWidth
    
    return Math.min(scaleByHeight, scaleByWidth)
  }

  const calculateInitialScale = (): number => {
    const fitScale = calculateFitScale()
    return Math.min(1, fitScale)
  }

  const resetZoom = () => {
    const initialScale = calculateInitialScale()
    const fitScale = calculateFitScale()
    
    scale.value = initialScale
    minScale.value = Math.min(fitScale, 1)
    translateX.value = 0
    translateY.value = 0
    lastTranslate.value = { x: 0, y: 0 }
    constrainPosition()
  }

  const setScale = (newScale: number) => {
    scale.value = newScale
    constrainPosition()
  }

  const zoomIn = () => {
    if (scale.value < maxScale.value) {
      const newScale = Math.min(scale.value + 0.25, maxScale.value)
      setScale(newScale)
    }
  }

  const zoomOut = () => {
    if (scale.value > minScale.value) {
      const newScale = Math.max(scale.value - 0.25, minScale.value)
      setScale(newScale)
    }
  }

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault()
    
    if (!imageContainer.value || !imageElement.value) return
    
    const delta = -event.deltaY * 0.001
    const newScale = Math.max(minScale.value, Math.min(maxScale.value, scale.value + delta))
    
    const rect = imageContainer.value.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    
    const scaleDiff = newScale / scale.value
    translateX.value = x - (x - translateX.value) * scaleDiff
    translateY.value = y - (y - translateY.value) * scaleDiff
    
    scale.value = newScale
    lastTranslate.value = { x: translateX.value, y: translateY.value }
    constrainPosition()
  }

  const handleMouseDown = (event: MouseEvent) => {
    if (event.button !== 0) return
    if (!imageContainer.value) return
    
    isDragging.value = true
    const rect = imageContainer.value.getBoundingClientRect()
    const containerCenterX = rect.width / 2
    const containerCenterY = rect.height / 2
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    
    dragStart.value = { 
      x: mouseX - containerCenterX - translateX.value, 
      y: mouseY - containerCenterY - translateY.value 
    }
    
    if (imageContainer.value) {
      imageContainer.value.style.cursor = 'grabbing'
    }
  }

  const handleMouseMove = (event: MouseEvent) => {
    if (!isDragging.value || !imageContainer.value) return
    
    const rect = imageContainer.value.getBoundingClientRect()
    const containerCenterX = rect.width / 2
    const containerCenterY = rect.height / 2
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    
    translateX.value = mouseX - containerCenterX - dragStart.value.x
    translateY.value = mouseY - containerCenterY - dragStart.value.y
    constrainPosition()
  }

  const handleMouseUp = () => {
    if (isDragging.value) {
      isDragging.value = false
      lastTranslate.value = { x: translateX.value, y: translateY.value }
      if (imageContainer.value) {
        imageContainer.value.style.cursor = 'grab'
      }
    }
  }

  const handleTouchStart = (event: TouchEvent) => {
    if (!imageContainer.value) return
    
    if (event.touches.length === 1) {
      const touch = event.touches[0]
      if (touch) {
        const rect = imageContainer.value.getBoundingClientRect()
        const containerCenterX = rect.width / 2
        const containerCenterY = rect.height / 2
        const touchX = touch.clientX - rect.left
        const touchY = touch.clientY - rect.top
        
        isDragging.value = true
        dragStart.value = { 
          x: touchX - containerCenterX - translateX.value, 
          y: touchY - containerCenterY - translateY.value 
        }
      }
    } else if (event.touches.length === 2) {
      const touch1 = event.touches[0]
      const touch2 = event.touches[1]
      if (touch1 && touch2) {
        isDragging.value = false
        touchStartDistance.value = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        )
        touchStartScale.value = scale.value
      }
    }
  }

  const handleTouchMove = (event: TouchEvent) => {
    event.preventDefault()
    
    if (!imageContainer.value) return
    
    if (event.touches.length === 1 && isDragging.value) {
      const touch = event.touches[0]
      if (touch) {
        const rect = imageContainer.value.getBoundingClientRect()
        const containerCenterX = rect.width / 2
        const containerCenterY = rect.height / 2
        const touchX = touch.clientX - rect.left
        const touchY = touch.clientY - rect.top
        
        translateX.value = touchX - containerCenterX - dragStart.value.x
        translateY.value = touchY - containerCenterY - dragStart.value.y
        constrainPosition()
      }
    } else if (event.touches.length === 2) {
      const touch1 = event.touches[0]
      const touch2 = event.touches[1]
      if (touch1 && touch2) {
        const currentDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        )
        
        const scaleFactor = currentDistance / touchStartDistance.value
        const newScale = Math.max(minScale.value, Math.min(maxScale.value, touchStartScale.value * scaleFactor))
        scale.value = newScale
        constrainPosition()
      }
    }
  }

  const handleTouchEnd = () => {
    isDragging.value = false
    lastTranslate.value = { x: translateX.value, y: translateY.value }
  }

  const constrainPosition = () => {
    if (!imageContainer.value || !imageElement.value) return
    
    const containerRect = imageContainer.value.getBoundingClientRect()
    const containerWidth = containerRect.width - 32
    const containerHeight = containerRect.height - 32
    
    const imgWidth = imageElement.value.naturalWidth || imageElement.value.width || 0
    const imgHeight = imageElement.value.naturalHeight || imageElement.value.height || 0
    
    if (imgWidth === 0 || imgHeight === 0) return
    
    const imageWidth = imgWidth * scale.value
    const imageHeight = imgHeight * scale.value
    
    const minX = -(imageWidth - containerWidth) / 2
    const maxX = (imageWidth - containerWidth) / 2
    const minY = -(imageHeight - containerHeight) / 2
    const maxY = (imageHeight - containerHeight) / 2
    
    if (imageWidth <= containerWidth) {
      translateX.value = 0
    } else {
      translateX.value = Math.max(minX, Math.min(maxX, translateX.value))
    }
    
    if (imageHeight <= containerHeight) {
      translateY.value = 0
    } else {
      translateY.value = Math.max(minY, Math.min(maxY, translateY.value))
    }
  }

  // Watch for image load to recalculate bounds
  const watchImageLoad = () => {
    nextTick(() => {
      if (imageElement.value) {
        const handleImageLoad = () => {
          setTimeout(() => {
            resetZoom()
          }, 50)
        }
        
        if (imageElement.value.complete && imageElement.value.naturalWidth > 0) {
          handleImageLoad()
        } else {
          imageElement.value.onload = handleImageLoad
        }
      }
    })
  }

  return {
    imageContainer,
    imageElement,
    scale,
    translateX,
    translateY,
    isDragging,
    imageTransform,
    zoomIn,
    zoomOut,
    resetZoom,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    watchImageLoad
  }
}

