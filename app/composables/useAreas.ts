import type { MapArea } from '~/types'

export const useAreas = () => {
  const mapAreas = ref<MapArea[]>([])
  
  const isAreaModalOpen = ref(false)
  const areaForm = ref({
    description: '',
    color: '#3b82f6' // синий по умолчанию
  })

  const saveAreasToStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('rolka-map-areas', JSON.stringify(mapAreas.value))
      } catch (error) {
        console.warn('Failed to save areas to localStorage:', error)
      }
    }
  }

  const loadAreasFromStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        const savedAreas = localStorage.getItem('rolka-map-areas')
        if (savedAreas) {
          mapAreas.value = JSON.parse(savedAreas)
        }
      } catch (error) {
        console.warn('Failed to load areas from localStorage:', error)
      }
    }
  }

  const addArea = (description: string, color: string) => {
    const newArea: MapArea = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      description: description || 'Область',
      color,
      x: 50,
      y: 50,
      width: 200,
      height: 150,
      createdAt: Date.now()
    }
    
    mapAreas.value.push(newArea)
    saveAreasToStorage()
  }

  const removeArea = (areaId: string) => {
    mapAreas.value = mapAreas.value.filter(area => area.id !== areaId)
    saveAreasToStorage()
  }

  const updateAreaPosition = (areaId: string, x: number, y: number) => {
    const area = mapAreas.value.find(a => a.id === areaId)
    if (area) {
      area.x = x
      area.y = y
      saveAreasToStorage()
    }
  }

  const updateAreaSize = (areaId: string, width: number, height: number) => {
    const area = mapAreas.value.find(a => a.id === areaId)
    if (area) {
      area.width = width
      area.height = height
      saveAreasToStorage()
    }
  }

  const openAreaModal = () => {
    isAreaModalOpen.value = true
  }

  const closeAreaModal = () => {
    isAreaModalOpen.value = false
    areaForm.value = {
      description: '',
      color: '#3b82f6'
    }
  }

  return {
    mapAreas,
    isAreaModalOpen,
    areaForm,
    openAreaModal,
    closeAreaModal,
    addArea,
    removeArea,
    updateAreaPosition,
    updateAreaSize,
    loadAreasFromStorage,
    saveAreasToStorage
  }
}

