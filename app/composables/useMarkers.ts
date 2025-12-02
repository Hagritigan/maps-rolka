import type { MapMarker } from '~/types'

export const useMarkers = () => {
  const mapMarkers = ref<MapMarker[]>([])
  
  const isMarkerModalOpen = ref(false)
  const markerImageInput = ref<HTMLInputElement | null>(null)
  const markerImagePreview = ref<string | null>(null)
  const markerImageFile = ref<File | null>(null)
  const isMarkerImageDragover = ref(false)
  const markerForm = ref({
    name: ''
  })
  const draggingMarker = ref<MapMarker | null>(null)
  const markerDragStart = ref({ x: 0, y: 0 })

  const saveMarkersToStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('rolka-map-markers', JSON.stringify(mapMarkers.value))
      } catch (error) {
        console.warn('Failed to save markers to localStorage:', error)
      }
    }
  }

  const loadMarkersFromStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        const savedMarkers = localStorage.getItem('rolka-map-markers')
        if (savedMarkers) {
          mapMarkers.value = JSON.parse(savedMarkers)
        }
      } catch (error) {
        console.warn('Failed to load markers from localStorage:', error)
      }
    }
  }

  const addMarker = (name: string, image: string) => {
    const newMarker: MapMarker = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: name || 'Маркер',
      image,
      x: 50,
      y: 50,
      width: 80,
      createdAt: Date.now()
    }
    
    mapMarkers.value.push(newMarker)
    saveMarkersToStorage()
  }

  const removeMarker = (markerId: string) => {
    mapMarkers.value = mapMarkers.value.filter(marker => marker.id !== markerId)
    saveMarkersToStorage()
  }

  const updateMarkerPosition = (markerId: string, x: number, y: number) => {
    const marker = mapMarkers.value.find(m => m.id === markerId)
    if (marker) {
      marker.x = x
      marker.y = y
      saveMarkersToStorage()
    }
  }

  const updateMarkerSize = (markerId: string, width: number) => {
    const marker = mapMarkers.value.find(m => m.id === markerId)
    if (marker) {
      marker.width = width
      saveMarkersToStorage()
    }
  }

  const openMarkerModal = () => {
    isMarkerModalOpen.value = true
  }

  const closeMarkerModal = () => {
    isMarkerModalOpen.value = false
    markerForm.value = {
      name: ''
    }
    markerImageFile.value = null
    markerImagePreview.value = null
    if (markerImageInput.value) {
      markerImageInput.value.value = ''
    }
  }

  return {
    mapMarkers,
    isMarkerModalOpen,
    markerImageInput,
    markerImagePreview,
    markerImageFile,
    isMarkerImageDragover,
    markerForm,
    draggingMarker,
    markerDragStart,
    openMarkerModal,
    closeMarkerModal,
    addMarker,
    removeMarker,
    updateMarkerPosition,
    updateMarkerSize,
    loadMarkersFromStorage,
    saveMarkersToStorage
  }
}

