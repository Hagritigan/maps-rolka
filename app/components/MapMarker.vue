<template>
  <div
    ref="markerElement"
    class="map-marker"
    :class="{ 'can-drag': isShiftPressed, 'can-resize': isCtrlPressed }"
    :style="markerStyle"
    @mousedown.stop="handleMouseDown"
    :title="getMarkerTitle()">
    <img :src="marker.image" :alt="marker.name" class="marker-image" />
    <button 
      @click.stop="emit('remove', marker.id)" 
      class="marker-delete"
      aria-label="Удалить маркер">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { MapMarker } from '~/types'

const props = defineProps<{
  marker: MapMarker
}>()

const emit = defineEmits<{
  remove: [id: string]
  dragStart: [marker: MapMarker, event: MouseEvent]
  resizeStart: [marker: MapMarker, event: MouseEvent]
}>()

const markerElement = ref<HTMLElement | null>(null)
const isShiftPressed = ref(false)
const isCtrlPressed = ref(false)

const markerStyle = computed(() => ({
  left: `${props.marker.x}%`,
  top: `${props.marker.y}%`,
  width: `${props.marker.width}px`,
  transform: 'translate(-50%, -50%)',
  transformOrigin: 'center center'
}))

// Отслеживание состояния клавиш Shift и Ctrl
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Shift') {
    isShiftPressed.value = true
  }
  if (event.key === 'Control' || event.key === 'Meta') {
    isCtrlPressed.value = true
  }
}

const handleKeyUp = (event: KeyboardEvent) => {
  if (event.key === 'Shift') {
    isShiftPressed.value = false
  }
  if (event.key === 'Control' || event.key === 'Meta') {
    isCtrlPressed.value = false
  }
}

const handleBlur = () => {
  isShiftPressed.value = false
  isCtrlPressed.value = false
}

const getMarkerTitle = () => {
  if (isCtrlPressed.value) {
    return 'Зажмите и перетащите для изменения размера'
  }
  if (isShiftPressed.value) {
    return 'Зажмите и перетащите для перемещения'
  }
  return 'Зажмите Shift для перемещения, Ctrl для изменения размера'
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  // Сбрасываем состояние при потере фокуса окна
  window.addEventListener('blur', handleBlur)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  window.removeEventListener('blur', handleBlur)
})

const handleMouseDown = (event: MouseEvent) => {
  // Изменение размера при зажатом Ctrl
  if (event.ctrlKey || event.metaKey) {
    emit('resizeStart', props.marker, event)
    return
  }
  
  // Перетаскивание только при зажатой клавише Shift
  if (event.shiftKey) {
    emit('dragStart', props.marker, event)
  }
}
</script>

<style scoped>
.map-marker {
  position: absolute;
  cursor: default;
  z-index: 100;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  transition: cursor 0.1s ease;
}

.map-marker.can-drag {
  cursor: move;
}

.map-marker.can-drag:active {
  cursor: grabbing;
}

.map-marker.can-resize {
  cursor: nwse-resize;
}

.map-marker.can-resize:active {
  cursor: nwse-resize;
}

.marker-image {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  user-select: none;
  -webkit-user-drag: none;
}

.marker-delete {
  position: absolute;
  top: -8px;
  right: -8px;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  opacity: 0;
  pointer-events: all;
}

.map-marker:hover .marker-delete {
  opacity: 1;
}

.marker-delete:hover {
  background: rgba(220, 38, 38, 1);
  transform: scale(1.1);
}

.marker-delete svg {
  width: 14px;
  height: 14px;
}
</style>
