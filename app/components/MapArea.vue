<template>
  <div
    ref="areaElement"
    class="map-area"
    :class="{ 'can-drag': isShiftPressed, 'can-resize': isCtrlPressed }"
    :style="areaStyle"
    @mousedown.stop="handleMouseDown"
    :title="getAreaTitle()">
    <div class="area-border" :style="{ borderColor: area.color }">
    </div>
    <button 
      @click.stop="emit('remove', area.id)" 
      class="area-delete"
      aria-label="Удалить область">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { MapArea } from '~/types'

const props = defineProps<{
  area: MapArea
}>()

const emit = defineEmits<{
  remove: [id: string]
  dragStart: [area: MapArea, event: MouseEvent]
  resizeStart: [area: MapArea, event: MouseEvent]
}>()

const areaElement = ref<HTMLElement | null>(null)
const isShiftPressed = ref(false)
const isCtrlPressed = ref(false)

const areaStyle = computed(() => ({
  left: `${props.area.x}%`,
  top: `${props.area.y}%`,
  width: `${props.area.width}px`,
  height: `${props.area.height}px`,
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

const getAreaTitle = () => {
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
    emit('resizeStart', props.area, event)
    return
  }
  
  // Перетаскивание только при зажатой клавише Shift
  if (event.shiftKey) {
    emit('dragStart', props.area, event)
  }
}
</script>

<style scoped>
.map-area {
  position: absolute;
  cursor: default;
  z-index: 50;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  transition: cursor 0.1s ease;
}

.map-area.can-drag {
  cursor: move;
}

.map-area.can-drag:active {
  cursor: grabbing;
}

.map-area.can-resize {
  cursor: nwse-resize;
}

.map-area.can-resize:active {
  cursor: nwse-resize;
}

.area-border {
  width: 100%;
  height: 100%;
  border: 3px solid;
  border-radius: 8px;
  position: relative;
  box-sizing: border-box;

  &:hover {
    border-color: rgba(255, 255, 255, 0.5);
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(4px);
  }
}

.area-content {
  width: 100%;
  height: 100%;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.area-description {
  margin: 0;
  padding: 0.25rem 0.5rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: 4px;
  font-size: 0.875rem;
  text-align: center;
  word-wrap: break-word;
  max-width: 100%;
}

.area-delete {
  position: absolute;
  top: -12px;
  right: -12px;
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

.map-area:hover .area-delete {
  opacity: 1;
}

.area-delete:hover {
  background: rgba(220, 38, 38, 1);
  transform: scale(1.1);
}

.area-delete svg {
  width: 14px;
  height: 14px;
}
</style>

