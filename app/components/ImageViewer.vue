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
        
        <!-- Области на карте -->
        <MapArea
          v-for="area in (areas || [])"
          :key="area.id"
          :area="area"
          @remove="handleRemoveArea"
          @drag-start="handleAreaDragStart"
          @resize-start="handleAreaResizeStart" />
        
        <!-- Маркеры на карте -->
        <MapMarker
          v-for="marker in markers"
          :key="marker.id"
          :marker="marker"
          @remove="handleRemoveMarker"
          @drag-start="handleMarkerDragStart"
          @resize-start="handleMarkerResizeStart" />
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
import type { MapMarker, MapArea } from '~/types'
import { useImageZoom } from '~/composables/useImageZoom'

const props = defineProps<{
  imagePreview: string
  markers: MapMarker[]
  areas?: MapArea[]
}>()

const emit = defineEmits<{
  remove: []
  updateMarkerPosition: [id: string, x: number, y: number]
  updateMarkerSize: [id: string, width: number]
  removeMarker: [id: string]
  updateAreaPosition: [id: string, x: number, y: number]
  updateAreaSize: [id: string, width: number, height: number]
  removeArea: [id: string]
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

const handleRemoveArea = (id: string) => {
  emit('removeArea', id)
}

const handleMarkerDragStart = (marker: MapMarker, event: MouseEvent) => {
  if (!imageContainer.value) return
  
  event.preventDefault()
  
  const handleMarkerMove = (e: MouseEvent) => {
    if (!imageContainer.value) return
    
    const containerRect = imageContainer.value.getBoundingClientRect()
    const relativeX = e.clientX - containerRect.left
    const relativeY = e.clientY - containerRect.top
    
    const percentX = (relativeX / containerRect.width) * 100
    const percentY = (relativeY / containerRect.height) * 100
    
    marker.x = Math.max(0, Math.min(100, percentX))
    marker.y = Math.max(0, Math.min(100, percentY))
    
    emit('updateMarkerPosition', marker.id, marker.x, marker.y)
  }
  
  const handleMarkerEnd = () => {
    document.removeEventListener('mousemove', handleMarkerMove)
    document.removeEventListener('mouseup', handleMarkerEnd)
  }
  
  document.addEventListener('mousemove', handleMarkerMove)
  document.addEventListener('mouseup', handleMarkerEnd)
}

const handleMarkerResizeStart = (marker: MapMarker, event: MouseEvent) => {
  if (!imageContainer.value) return
  
  event.preventDefault()
  event.stopPropagation()
  
  const containerRect = imageContainer.value.getBoundingClientRect()
  
  // Вычисляем начальную позицию маркера в пикселях
  const markerCenterX = containerRect.left + (marker.x / 100) * containerRect.width
  const markerCenterY = containerRect.top + (marker.y / 100) * containerRect.height
  
  const startDistance = Math.hypot(
    event.clientX - markerCenterX,
    event.clientY - markerCenterY
  )
  const startWidth = marker.width
  const minWidth = 20
  const maxWidth = 300
  
  const handleMarkerResize = (e: MouseEvent) => {
    if (!imageContainer.value) return
    
    // Вычисляем текущее расстояние от центра маркера до мыши
    const currentDistance = Math.hypot(
      e.clientX - markerCenterX,
      e.clientY - markerCenterY
    )
    
    // Вычисляем изменение размера на основе изменения расстояния
    const distanceDelta = currentDistance - startDistance
    // Коэффициент для более плавного изменения размера
    const resizeFactor = 2
    const newWidth = Math.max(minWidth, Math.min(maxWidth, startWidth + distanceDelta * resizeFactor))
    
    marker.width = Math.round(newWidth)
    emit('updateMarkerSize', marker.id, marker.width)
  }
  
  const handleMarkerEnd = () => {
    document.removeEventListener('mousemove', handleMarkerResize)
    document.removeEventListener('mouseup', handleMarkerEnd)
  }
  
  document.addEventListener('mousemove', handleMarkerResize)
  document.addEventListener('mouseup', handleMarkerEnd)
}

const handleAreaDragStart = (area: MapArea, event: MouseEvent) => {
  if (!imageContainer.value) return
  
  event.preventDefault()
  
  const handleAreaMove = (e: MouseEvent) => {
    if (!imageContainer.value) return
    
    const containerRect = imageContainer.value.getBoundingClientRect()
    const relativeX = e.clientX - containerRect.left
    const relativeY = e.clientY - containerRect.top
    
    const percentX = (relativeX / containerRect.width) * 100
    const percentY = (relativeY / containerRect.height) * 100
    
    area.x = Math.max(0, Math.min(100, percentX))
    area.y = Math.max(0, Math.min(100, percentY))
    
    emit('updateAreaPosition', area.id, area.x, area.y)
  }
  
  const handleAreaEnd = () => {
    document.removeEventListener('mousemove', handleAreaMove)
    document.removeEventListener('mouseup', handleAreaEnd)
  }
  
  document.addEventListener('mousemove', handleAreaMove)
  document.addEventListener('mouseup', handleAreaEnd)
}

const handleAreaResizeStart = (area: MapArea, event: MouseEvent) => {
  if (!imageContainer.value) return
  
  event.preventDefault()
  event.stopPropagation()
  
  const containerRect = imageContainer.value.getBoundingClientRect()
  const areaCenterX = containerRect.left + (area.x / 100) * containerRect.width
  const areaCenterY = containerRect.top + (area.y / 100) * containerRect.height
  
  const startWidth = area.width
  const startHeight = area.height
  const startDistance = Math.hypot(
    event.clientX - areaCenterX,
    event.clientY - areaCenterY
  )
  const minSize = 50
  const maxSize = 500
  
  const handleAreaResize = (e: MouseEvent) => {
    if (!imageContainer.value) return
    
    const currentDistance = Math.hypot(
      e.clientX - areaCenterX,
      e.clientY - areaCenterY
    )
    
    const distanceDelta = currentDistance - startDistance
    const resizeFactor = 2
    
    // Изменяем ширину и высоту пропорционально
    const newWidth = Math.max(minSize, Math.min(maxSize, startWidth + distanceDelta * resizeFactor))
    const newHeight = Math.max(minSize, Math.min(maxSize, startHeight + distanceDelta * resizeFactor))
    
    area.width = Math.round(newWidth)
    area.height = Math.round(newHeight)
    emit('updateAreaSize', area.id, area.width, area.height)
  }
  
  const handleAreaEnd = () => {
    document.removeEventListener('mousemove', handleAreaResize)
    document.removeEventListener('mouseup', handleAreaEnd)
  }
  
  document.addEventListener('mousemove', handleAreaResize)
  document.addEventListener('mouseup', handleAreaEnd)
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

