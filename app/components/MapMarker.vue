<template>
  <div
    class="map-marker"
    :style="markerStyle"
    @mousedown.stop="handleDragStart"
    @touchstart.stop="handleDragStart">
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
  dragStart: [marker: MapMarker, event: MouseEvent | TouchEvent]
}>()

const markerStyle = computed(() => ({
  left: `${props.marker.x}%`,
  top: `${props.marker.y}%`,
  width: `${props.marker.width}px`,
  transform: 'translate(-50%, -50%)',
  transformOrigin: 'center center'
}))

const handleDragStart = (event: MouseEvent | TouchEvent) => {
  emit('dragStart', props.marker, event)
}
</script>

<style scoped>
.map-marker {
  position: absolute;
  cursor: move;
  z-index: 100;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.map-marker:active {
  cursor: grabbing;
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
