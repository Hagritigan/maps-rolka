<template>
  <div class="container">
    <!-- Форма загрузки -->
    <ImageUploader 
      v-if="!selectedImage" 
      @fileSelected="handleFileSelected" />

    <!-- Интерфейс работы с изображением -->
    <div v-if="selectedImage && imagePreview" class="image-workspace">
      <!-- Область с изображением на всю ширину -->
      <ImageViewer
        :image-preview="imagePreview"
        :markers="mapMarkers"
        :areas="mapAreas"
        @remove="removeImage"
        @update-marker-position="handleMarkerPositionUpdate"
        @update-marker-size="handleMarkerSizeUpdate"
        @remove-marker="handleRemoveMarker"
        @update-area-position="handleAreaPositionUpdate"
        @update-area-size="handleAreaSizeUpdate"
        @remove-area="handleRemoveArea" />

      <!-- Панели управления под изображением -->
      <div class="panels-row">
        <!-- Левая панель -->
        <div class="sidebar sidebar-left">
          <div class="control-panel">
            <h3 class="panel-title">Настройки</h3>
            <div class="control-item">
              <label class="control-label">Название локации</label>
              <input type="text" class="control-input" placeholder="Значение" v-model="locationName" />
            </div>
            <div class="control-item">
              <label class="control-label">Ссылка на локацию</label>
              <input type="text" class="control-input" placeholder="Значение" v-model="locationLink" />
            </div>
            <div class="control-item">
              <label class="control-label">Ссылка на ЛД локации</label>
              <input type="text" class="control-input" placeholder="Значение" v-model="locationLdLink" />
            </div>
            <div class="control-item">
              <label class="control-label">Опция</label>
              <select class="control-select">
                <option>Вариант 1</option>
                <option>Вариант 2</option>
                <option>Вариант 3</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Правая панель -->
        <div class="sidebar sidebar-right">
          <div class="control-panel">
            <h3 class="panel-title">Действия</h3>
            <div class="control-item">
              <button @click="openOwnerModal" class="action-button">
                Добавить данные о владельце
              </button>
            </div>
            <div class="control-item">
              <button @click="openMarkerModal" class="action-button">
                Добавить изображение на карту
              </button>
            </div>
            <div class="control-item">
              <button @click="openAreaModal" class="action-button">
                Добавить область на карту
              </button>
            </div>
            <div class="control-item">
              <button @click="saveData" class="action-button">
                Сохранить данные
              </button>
            </div>
            <div class="control-item">
              <button @click="triggerLoadDataInput" class="action-button">
                Загрузить данные
              </button>
              <input
                ref="loadDataInput"
                type="file"
                accept="application/json,.json"
                class="file-input"
                style="display: none;"
                @change="handleLoadDataFile" />
            </div>
          </div>
          
          <!-- Список владельцев -->
          <OwnersList 
            :owners="owners" 
            @remove="handleRemoveOwner" />
        </div>
      </div>
    </div>

    <!-- Модальные окна -->
    <OwnerModal
      v-model="isOwnerModalOpen"
      @submit="handleOwnerSubmit" />
    
    <MarkerModal
      v-model="isMarkerModalOpen"
      @submit="handleMarkerSubmit" />
    
    <AreaModal
      v-model="isAreaModalOpen"
      @submit="handleAreaSubmit" />
  </div>
</template>

<script setup lang="ts">
// Composables
const {
  selectedImage,
  imagePreview,
  removeImage,
  loadImageFromStorage,
  processFile
} = useImageUpload()

const {
  owners,
  isOwnerModalOpen,
  openOwnerModal,
  closeOwnerModal,
  addOwner,
  removeOwner,
  loadOwnersFromStorage,
  saveOwnersToStorage
} = useOwners()

const {
  mapMarkers,
  isMarkerModalOpen,
  openMarkerModal,
  closeMarkerModal,
  addMarker,
  removeMarker,
  updateMarkerPosition,
  updateMarkerSize,
  loadMarkersFromStorage,
  saveMarkersToStorage
} = useMarkers()

const {
  mapAreas,
  isAreaModalOpen,
  openAreaModal,
  closeAreaModal,
  addArea,
  removeArea,
  updateAreaPosition,
  updateAreaSize,
  loadAreasFromStorage,
  saveAreasToStorage
} = useAreas()

const locationName = ref('')
const locationLink = ref('')
const locationLdLink = ref('')

watch(locationName, (newVal) => {
  localStorage.setItem('rolka-map-location-name', newVal)
})
watch(locationLink, (newVal) => {
  localStorage.setItem('rolka-map-location-link', newVal)
})
watch(locationLdLink, (newVal) => {
  localStorage.setItem('rolka-map-location-ld-link', newVal)
})

// Ref для input загрузки данных
const loadDataInput = ref<HTMLInputElement | null>(null)

// Обработчики
const handleFileSelected = (file: File) => {
  processFile(file)
}

const handleOwnerSubmit = (data: { name: string, link: string, image: string | null }) => {
  addOwner(data.name, data.link, data.image)
}

const handleMarkerSubmit = (data: { name: string, image: string }) => {
  addMarker(data.name, data.image)
}

const handleRemoveOwner = (id: string) => {
  removeOwner(id)
}

const handleRemoveMarker = (id: string) => {
  removeMarker(id)
}

const handleMarkerPositionUpdate = (id: string, x: number, y: number) => {
  updateMarkerPosition(id, x, y)
}

const handleMarkerSizeUpdate = (id: string, width: number) => {
  updateMarkerSize(id, width)
}

const handleAreaPositionUpdate = (id: string, x: number, y: number) => {
  updateAreaPosition(id, x, y)
}

const handleAreaSizeUpdate = (id: string, width: number, height: number) => {
  updateAreaSize(id, width, height)
}

const handleRemoveArea = (id: string) => {
  removeArea(id)
}

const handleAreaSubmit = (data: { description: string, color: string }) => {
  addArea(data.description, data.color)
}

// Сохранение всех данных в JSON файл
const saveData = () => {
  // Собираем все данные
  const dataToSave = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    image: {
      name: selectedImage.value?.name || null,
      preview: imagePreview.value || null,
      size: selectedImage.value?.size || null
    },
    owners: owners.value || [],
    markers: mapMarkers.value || [],
    areas: mapAreas.value || [],
    locationName: locationName.value || '',
    locationLink: locationLink.value || '',
    locationLdLink: locationLdLink.value || ''
  }
  
  // Преобразуем в JSON с красивым форматированием
  const jsonString = JSON.stringify(dataToSave, null, 2)
  
  // Создаем Blob и скачиваем файл
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  
  // Генерируем имя файла с датой и временем
  const now = new Date()
  const dateStr = now.toISOString().split('T')[0]
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  const timeStr = `${hours}-${minutes}-${seconds}`
  link.download = `rolka-map-data-${dateStr}-${timeStr}.json`
  
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Функция для открытия диалога выбора файла
const triggerLoadDataInput = () => {
  loadDataInput.value?.click()
}

// Загрузка данных из JSON файла
const handleLoadDataFile = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) {
    alert('Пожалуйста, выберите файл')
    return
  }
  
  // Проверяем расширение файла (некоторые браузеры не определяют тип JSON)
  const fileName = file.name.toLowerCase()
  if (!fileName.endsWith('.json') && !file.type.includes('json')) {
    alert('Пожалуйста, выберите JSON файл (.json)')
    if (loadDataInput.value) {
      loadDataInput.value.value = ''
    }
    return
  }
  
  try {
    // Читаем содержимое файла
    const fileContent = await file.text()
    const data = JSON.parse(fileContent)
    
    // Проверяем версию и структуру данных
    if (!data.version) {
      alert('Некорректный формат файла. Файл должен быть создан через функцию "Сохранить данные"')
      return
    }
    
    // Восстанавливаем изображение
    if (data.image && data.image.preview) {
      imagePreview.value = data.image.preview
      
      // Создаем File объект из base64, если есть имя и размер
      if (data.image.name && data.image.size) {
        const base64Data = data.image.preview.split(',')[1]
        if (base64Data) {
          const byteCharacters = atob(base64Data)
          const byteNumbers = new Array(byteCharacters.length)
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
          }
          const byteArray = new Uint8Array(byteNumbers)
          
          const mimeMatch = data.image.preview.match(/data:([^;]+);base64/)
          const mimeType = mimeMatch ? mimeMatch[1] : 'image/png'
          
          const blob = new Blob([byteArray], { type: mimeType })
          const imageFile = new File([blob], data.image.name, { type: mimeType })
          selectedImage.value = imageFile
        }
      }
      
      // Сохраняем в localStorage
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('rolka-map-image', data.image.preview)
          if (data.image.name) {
            localStorage.setItem('rolka-map-image-name', data.image.name)
          }
          if (data.image.size) {
            localStorage.setItem('rolka-map-image-size', data.image.size.toString())
          }
        } catch (error) {
          console.warn('Failed to save image to localStorage:', error)
        }
      }
    }
    
    // Восстанавливаем владельцев
    if (data.owners && Array.isArray(data.owners)) {
      owners.value = data.owners
      saveOwnersToStorage()
    }
    
    // Восстанавливаем маркеры
    if (data.markers && Array.isArray(data.markers)) {
      mapMarkers.value = data.markers
      saveMarkersToStorage()
    }
    
    // Восстанавливаем области
    if (data.areas && Array.isArray(data.areas)) {
      mapAreas.value = data.areas
      saveAreasToStorage()
    }
    
    // Сбрасываем input, чтобы можно было загрузить тот же файл снова
    if (loadDataInput.value) {
      loadDataInput.value.value = ''
    }

    if (data.locationName) {
      locationName.value = data.locationName
    }
    if (data.locationLink) {
      locationLink.value = data.locationLink
    }
    if (data.locationLdLink) {
      locationLdLink.value = data.locationLdLink
    }
    
    alert('Данные успешно загружены!')
  } catch (error) {
    console.error('Error loading data:', error)
    alert('Ошибка при загрузке данных. Убедитесь, что файл является валидным JSON.')
  }
}

// Загрузка данных при монтировании
onMounted(() => {
  loadImageFromStorage()
  loadOwnersFromStorage()
  loadMarkersFromStorage()
  loadAreasFromStorage()
  
  locationName.value = localStorage.getItem('rolka-map-location-name') || ''
  locationLink.value = localStorage.getItem('rolka-map-location-link') || ''
  locationLdLink.value = localStorage.getItem('rolka-map-location-ld-link') || ''
  
  // Обработка клавиши Escape для закрытия модальных окон
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (isOwnerModalOpen.value) {
        closeOwnerModal()
      }
      if (isMarkerModalOpen.value) {
        closeMarkerModal()
      }
      if (isAreaModalOpen.value) {
        closeAreaModal()
      }
    }
  }
  
  window.addEventListener('keydown', handleEscape)
  
  onUnmounted(() => {
    window.removeEventListener('keydown', handleEscape)
  })
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.image-workspace {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
  max-width: 1600px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.panels-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  width: 100%;
}

.sidebar {
  display: flex;
  flex-direction: column;
}

.control-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  height: fit-content;
}

.panel-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 1.5rem 0;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.control-item {
  margin-bottom: 1.5rem;
}

.control-item:last-child {
  margin-bottom: 0;
}

.control-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.control-input,
.control-select {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.3s ease;
  background: white;
  box-sizing: border-box;
}

.control-input:focus,
.control-select:focus {
  outline: none;
  border-color: #667eea;
}

.control-slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #e2e8f0;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.control-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
}

.control-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
  border: none;
}

.action-button {
  width: 100%;
  padding: 0.75rem 1rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-button:hover {
  background: #5568d3;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
}

.action-button:active {
  transform: translateY(0);
}

@media (max-width: 768px) {
  .image-workspace {
    gap: 1rem;
  }
  
  .panels-row {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}
</style>
