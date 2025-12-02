<template>
  <div class="image-viewer">
    <div 
      ref="imageContainer"
      class="image-container"
      @wheel.prevent="handleWheel"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd">
      <div 
        class="image-wrapper"
        :style="imageTransform">
        <img 
          ref="imageElement"
          :src="imagePreview" 
          alt="Image preview" 
          class="main-image"
          draggable="false" />
        
        <!-- Маркеры на карте -->
        <MapMarker
          v-for="marker in markers"
          :key="marker.id"
          :marker="marker"
          @remove="handleRemoveMarker"
          @drag-start="handleMarkerDragStart" />
      </div>
      
      <button @click="$emit('remove')" class="remove-button" aria-label="Удалить изображение">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      
      <div class="zoom-controls">
        <button @click.stop="zoomIn" class="zoom-button" aria-label="Увеличить">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <button @click.stop="zoomOut" class="zoom-button" aria-label="Уменьшить">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
          </svg>
        </button>
        <button @click.stop="resetZoom" class="zoom-button" aria-label="Сбросить">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MapMarker } from '~/types'
import { useImageZoom } from '~/composables/useImageZoom'

const props = defineProps<{
  imagePreview: string
  markers: MapMarker[]
}>()

const emit = defineEmits<{
  remove: []
  updateMarkerPosition: [id: string, x: number, y: number]
  removeMarker: [id: string]
}>()

// Используем composable для логики зума
const {
  imageContainer,
  imageElement,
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
} = useImageZoom()

// Инициализация при загрузке изображения
watch(() => props.imagePreview, () => {
  if (props.imagePreview) {
    watchImageLoad()
  }
}, { immediate: true })

const handleRemoveMarker = (id: string) => {
  emit('removeMarker', id)
}

const handleMarkerDragStart = (marker: MapMarker, event: MouseEvent | TouchEvent) => {
  if (!imageContainer.value) return
  
  const containerRect = imageContainer.value.getBoundingClientRect()
  let clientX: number
  let clientY: number
  
  if (event instanceof MouseEvent) {
    clientX = event.clientX
    clientY = event.clientY
  } else {
    const touch = event.touches[0]
    if (!touch) return
    clientX = touch.clientX
    clientY = touch.clientY
  }
  
  event.preventDefault()
  
  const handleMarkerMove = (e: MouseEvent | TouchEvent) => {
    if (!imageContainer.value) return
    
    let currentX: number
    let currentY: number
    
    if (e instanceof MouseEvent) {
      currentX = e.clientX
      currentY = e.clientY
    } else {
      const touch = e.touches[0]
      if (!touch) return
      currentX = touch.clientX
      currentY = touch.clientY
    }
    
    const containerRect = imageContainer.value.getBoundingClientRect()
    const relativeX = currentX - containerRect.left
    const relativeY = currentY - containerRect.top
    
    const percentX = (relativeX / containerRect.width) * 100
    const percentY = (relativeY / containerRect.height) * 100
    
    marker.x = Math.max(0, Math.min(100, percentX))
    marker.y = Math.max(0, Math.min(100, percentY))
    
    emit('updateMarkerPosition', marker.id, marker.x, marker.y)
  }
  
  const handleMarkerEnd = () => {
    document.removeEventListener('mousemove', handleMarkerMove)
    document.removeEventListener('mouseup', handleMarkerEnd)
    document.removeEventListener('touchmove', handleMarkerMove)
    document.removeEventListener('touchend', handleMarkerEnd)
  }
  
  document.addEventListener('mousemove', handleMarkerMove)
  document.addEventListener('mouseup', handleMarkerEnd)
  document.addEventListener('touchmove', handleMarkerMove, { passive: false })
  document.addEventListener('touchend', handleMarkerEnd)
}

// Expose imageContainer and imageElement refs to composable
watch([imageContainer, imageElement], () => {
  // Ref доступны через composable
})
</script>

<style scoped>
.image-viewer {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  min-height: 600px;
  width: 100%;
}

.image-container {
  position: relative;
  width: 100%;
  height: 600px;
  min-height: 500px;
  max-height: calc(100vh - 8rem);
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  box-sizing: border-box;
  flex-shrink: 0;
  contain: layout style paint;
}

.image-container:active {
  cursor: grabbing;
}

.image-wrapper {
  position: absolute;
  top: 50%;
  left: 50%;
  will-change: transform;
  transform-origin: center center;
}

.main-image {
  max-width: none;
  max-height: none;
  width: auto;
  height: auto;
  display: block;
  border-radius: 8px;
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
}

.remove-button {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 10;
}

.remove-button:hover {
  background: rgba(220, 38, 38, 1);
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.remove-button:active {
  transform: scale(0.95);
}

.remove-button svg {
  width: 20px;
  height: 20px;
}

.zoom-controls {
  position: absolute;
  bottom: 1.5rem;
  right: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  z-index: 10;
}

.zoom-button {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.95);
  color: #1a202c;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
}

.zoom-button:hover {
  background: rgba(255, 255, 255, 1);
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.zoom-button:active {
  transform: scale(0.95);
}

.zoom-button svg {
  width: 20px;
  height: 20px;
}
</style>

