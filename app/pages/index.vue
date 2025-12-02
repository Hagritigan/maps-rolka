<template>
  <div class="container">
    <!-- Форма загрузки (скрыта, если изображение загружено) -->
    <div v-if="!selectedImage" class="image-upload-section">
      <h1 class="title">Загрузка изображения</h1>
      
      <div class="upload-area" 
           :class="{ 'dragover': isDragover }"
           @drop.prevent="handleDrop"
           @dragover.prevent="isDragover = true"
           @dragleave.prevent="isDragover = false"
           @click="triggerFileInput">
        
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="file-input"
          @change="handleFileSelect"
        />
        
        <div class="upload-placeholder">
          <svg class="upload-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p class="upload-text">Нажмите или перетащите изображение сюда</p>
          <p class="upload-hint">PNG, JPG, GIF до 10MB</p>
        </div>
      </div>
    </div>

    <!-- Интерфейс работы с изображением -->
    <div v-if="selectedImage && imagePreview" class="image-workspace">
      <!-- Область с изображением на всю ширину -->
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
            <div
              v-for="marker in mapMarkers"
              :key="marker.id"
              class="map-marker"
              :style="getMarkerStyle(marker)"
              @mousedown.stop="startMarkerDrag(marker, $event)"
              @touchstart.stop="startMarkerDrag(marker, $event)">
              <img :src="marker.image" :alt="marker.name || 'Marker'" class="marker-image" />
              <button 
                @click.stop="removeMarker(marker.id)" 
                class="marker-delete"
                aria-label="Удалить маркер">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          <button @click="removeImage" class="remove-button" aria-label="Удалить изображение">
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

      <!-- Панели управления под изображением -->
      <div class="panels-row">
        <!-- Левая панель -->
        <div class="sidebar sidebar-left">
          <div class="control-panel">
            <h3 class="panel-title">Настройки</h3>
            <div class="control-item">
              <label class="control-label">Параметр 1</label>
              <input type="text" class="control-input" placeholder="Значение" />
            </div>
            <div class="control-item">
              <label class="control-label">Параметр 2</label>
              <input type="range" min="0" max="100" value="50" class="control-slider" />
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
              <button @click="openOwnerModal" class="action-button">Добавить данные о владельце</button>
            </div>
            <div class="control-item">
              <button @click="openMarkerModal" class="action-button">Добавить изображение на карту</button>
            </div>
            <div class="control-item">
              <button class="action-button">Действие 3</button>
            </div>
          </div>
          
          <!-- Список владельцев -->
          <div class="control-panel owners-list-section">
            <h3 class="panel-title">Владельцы ({{ owners.length }})</h3>
            <div v-if="owners.length === 0" class="owners-empty">
              <p class="owners-empty-text">Владельцы не добавлены</p>
            </div>
            <div v-else class="owners-list">
              <div 
                v-for="owner in owners" 
                :key="owner.id" 
                class="owner-item">
                <div class="owner-item-content">
                  <div v-if="owner.image" class="owner-item-image">
                    <img :src="owner.image" :alt="owner.name" />
                  </div>
                  <div class="owner-item-info">
                    <p class="owner-item-name">{{ owner.name }}</p>
                    <a 
                      v-if="owner.link" 
                      :href="owner.link" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      class="owner-item-link">
                      {{ owner.link }}
                    </a>
                  </div>
                </div>
                <button 
                  @click="removeOwner(owner.id)" 
                  class="owner-item-delete"
                  aria-label="Удалить владельца">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Модальное окно для добавления данных о владельце -->
    <div v-if="isOwnerModalOpen" class="modal-overlay" @click.self="closeOwnerModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">Добавить данные о владельце</h2>
          <button @click="closeOwnerModal" class="modal-close" aria-label="Закрыть">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form @submit.prevent="handleOwnerSubmit" class="modal-form">
          <!-- Поле загрузки изображения -->
          <div class="form-group">
            <label class="form-label">Добавить изображение</label>
            <div 
              class="form-upload-area"
              :class="{ 'dragover': isOwnerImageDragover, 'has-image': ownerImagePreview }"
              @drop.prevent="handleOwnerImageDrop"
              @dragover.prevent="isOwnerImageDragover = true"
              @dragleave.prevent="isOwnerImageDragover = false"
              @click="triggerOwnerImageInput">
              <input
                ref="ownerImageInput"
                type="file"
                accept="image/*"
                class="file-input"
                @change="handleOwnerImageSelect"
              />
              
              <div v-if="!ownerImagePreview" class="upload-placeholder-small">
                <svg class="upload-icon-small" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p class="upload-text-small">Нажмите или перетащите изображение</p>
              </div>
              
              <div v-else class="owner-image-preview">
                <img :src="ownerImagePreview" alt="Owner preview" class="preview-image-small" />
                <button @click.stop="removeOwnerImage" class="remove-preview-button" aria-label="Удалить изображение">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Поле имени -->
          <div class="form-group">
            <label for="owner-name" class="form-label">Имя</label>
            <input
              id="owner-name"
              v-model="ownerForm.name"
              type="text"
              class="form-input"
              placeholder="Введите имя"
              required
            />
          </div>

          <!-- Поле ссылки на ЛД -->
          <div class="form-group">
            <label for="owner-link" class="form-label">Ссылка на ЛД</label>
            <input
              id="owner-link"
              v-model="ownerForm.link"
              type="url"
              class="form-input"
              placeholder="https://..."
            />
          </div>

          <!-- Кнопки формы -->
          <div class="modal-actions">
            <button type="button" @click="closeOwnerModal" class="modal-button modal-button-cancel">
              Отмена
            </button>
            <button type="submit" class="modal-button modal-button-submit">
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Модальное окно для добавления изображения-маркера -->
    <div v-if="isMarkerModalOpen" class="modal-overlay" @click.self="closeMarkerModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">Добавить изображение на карту</h2>
          <button @click="closeMarkerModal" class="modal-close" aria-label="Закрыть">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form @submit.prevent="handleMarkerSubmit" class="modal-form">
          <!-- Поле загрузки изображения -->
          <div class="form-group">
            <label class="form-label">Добавить изображение</label>
            <div 
              class="form-upload-area"
              :class="{ 'dragover': isMarkerImageDragover, 'has-image': markerImagePreview }"
              @drop.prevent="handleMarkerImageDrop"
              @dragover.prevent="isMarkerImageDragover = true"
              @dragleave.prevent="isMarkerImageDragover = false"
              @click="triggerMarkerImageInput">
              <input
                ref="markerImageInput"
                type="file"
                accept="image/*"
                class="file-input"
                @change="handleMarkerImageSelect"
              />
              
              <div v-if="!markerImagePreview" class="upload-placeholder-small">
                <svg class="upload-icon-small" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p class="upload-text-small">Нажмите или перетащите изображение</p>
              </div>
              
              <div v-else class="owner-image-preview">
                <img :src="markerImagePreview" alt="Marker preview" class="preview-image-small" />
                <button @click.stop="removeMarkerImage" class="remove-preview-button" aria-label="Удалить изображение">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Поле имени -->
          <div class="form-group">
            <label for="marker-name" class="form-label">Имя (опционально)</label>
            <input
              id="marker-name"
              v-model="markerForm.name"
              type="text"
              class="form-input"
              placeholder="Введите имя"
            />
          </div>

          <!-- Кнопки формы -->
          <div class="modal-actions">
            <button type="button" @click="closeMarkerModal" class="modal-button modal-button-cancel">
              Отмена
            </button>
            <button type="submit" :disabled="!markerImagePreview" class="modal-button modal-button-submit">
              Добавить на карту
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Nuxt 4 автоматически импортирует Vue composables, но явный импорт тоже работает
const fileInput = ref<HTMLInputElement | null>(null)
const selectedImage = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const isDragover = ref(false)

// Интерфейс для владельца
interface Owner {
  id: string
  name: string
  link: string
  image: string | null // base64 изображение
  createdAt: number
}

// Модальное окно для владельца
const isOwnerModalOpen = ref(false)
const ownerImageInput = ref<HTMLInputElement | null>(null)
const ownerImagePreview = ref<string | null>(null)
const ownerImageFile = ref<File | null>(null)
const isOwnerImageDragover = ref(false)
const ownerForm = ref({
  name: '',
  link: ''
})

// Массив владельцев
const owners = ref<Owner[]>([])

// Интерфейс для маркеров на карте
interface MapMarker {
  id: string
  name: string
  image: string // base64 изображение
  x: number // позиция в процентах относительно карты
  y: number
  width: number // размер маркера в пикселях
  createdAt: number
}

// Состояние маркеров на карте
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

// Zoom and Pan states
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

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.type.startsWith('image/')) {
    processFile(file)
  }
}

const handleDrop = (event: DragEvent) => {
  isDragover.value = false
  const file = event.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    processFile(file)
  }
}

const processFile = (file: File) => {
  selectedImage.value = file
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const imageData = e.target?.result as string
    imagePreview.value = imageData
    
    // Сохраняем изображение в localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('rolka-map-image', imageData)
        localStorage.setItem('rolka-map-image-name', file.name)
        localStorage.setItem('rolka-map-image-size', file.size.toString())
      } catch (error) {
        console.warn('Failed to save image to localStorage:', error)
      }
    }
    
    // Сброс zoom и позиции при загрузке нового изображения
    nextTick(() => {
      resetZoom()
    })
  }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  selectedImage.value = null
  imagePreview.value = null
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
  
  // Удаляем изображение из localStorage
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('rolka-map-image')
      localStorage.removeItem('rolka-map-image-name')
      localStorage.removeItem('rolka-map-image-size')
    } catch (error) {
      console.warn('Failed to remove image from localStorage:', error)
    }
  }
  
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Загрузка сохраненного изображения при монтировании
onMounted(() => {
  if (typeof window !== 'undefined') {
    try {
      const savedImage = localStorage.getItem('rolka-map-image')
      const savedName = localStorage.getItem('rolka-map-image-name')
      const savedSize = localStorage.getItem('rolka-map-image-size')
      
      if (savedImage) {
        imagePreview.value = savedImage
        
        // Создаем объект File-like для совместимости
        if (savedName && savedSize) {
          // Создаем File объект из base64
          const base64Data = savedImage.split(',')[1]
          if (base64Data) {
            const byteCharacters = atob(base64Data)
            const byteNumbers = new Array(byteCharacters.length)
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i)
            }
            const byteArray = new Uint8Array(byteNumbers)
            
            // Определяем MIME тип из base64 строки
            const mimeMatch = savedImage.match(/data:([^;]+);base64/)
            const mimeType = mimeMatch ? mimeMatch[1] : 'image/png'
            
            const blob = new Blob([byteArray], { type: mimeType })
            const file = new File([blob], savedName, { type: mimeType })
            
            selectedImage.value = file
            
            // Восстанавливаем zoom и позицию
            nextTick(() => {
              resetZoom()
            })
          }
        }
      }
    } catch (error) {
      console.warn('Failed to load image from localStorage:', error)
    }
    
    // Загружаем сохраненных владельцев
    loadOwnersFromStorage()
    
    // Загружаем сохраненные маркеры
    loadMarkersFromStorage()
    
    // Обработка клавиши Escape для закрытия модальных окон
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isOwnerModalOpen.value) {
          closeOwnerModal()
        }
        if (isMarkerModalOpen.value) {
          closeMarkerModal()
        }
      }
    }
    
    window.addEventListener('keydown', handleEscape)
    
    // Очистка при размонтировании
    onUnmounted(() => {
      window.removeEventListener('keydown', handleEscape)
    })
  }
})

// Zoom functions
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

// Вычисление масштаба для полного размещения изображения по высоте
const calculateFitScale = (): number => {
  if (!imageContainer.value || !imageElement.value) return 1
  
  const containerRect = imageContainer.value.getBoundingClientRect()
  const containerHeight = containerRect.height - 32 // учитываем padding
  const containerWidth = containerRect.width - 32
  
  const imgHeight = imageElement.value.naturalHeight || imageElement.value.height || 0
  const imgWidth = imageElement.value.naturalWidth || imageElement.value.width || 0
  
  if (imgHeight === 0 || imgWidth === 0) return 1
  
  // Вычисляем масштаб, чтобы изображение помещалось по высоте (приоритет)
  const scaleByHeight = containerHeight / imgHeight
  
  // Также проверяем ширину, чтобы изображение не выходило за границы
  const scaleByWidth = containerWidth / imgWidth
  
  // Выбираем минимальный масштаб, чтобы изображение помещалось полностью
  // Это гарантирует, что при максимальном отдалении изображение полностью помещается
  return Math.min(scaleByHeight, scaleByWidth)
}

// Вычисление начального масштаба для отображения
const calculateInitialScale = (): number => {
  const fitScale = calculateFitScale()
  // Если изображение помещается, показываем в натуральную величину или с небольшим уменьшением
  // Если не помещается, показываем так, чтобы помещалось
  return Math.min(1, fitScale)
}

const resetZoom = () => {
  const initialScale = calculateInitialScale()
  const fitScale = calculateFitScale()
  
  scale.value = initialScale
  
  // Минимальный масштаб = масштаб, при котором изображение полностью помещается по высоте
  // Ограничиваем сверху 1, чтобы не превышать натуральный размер
  // Это гарантирует, что при максимальном отдалении изображение полностью видно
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

const handleWheel = (event: WheelEvent) => {
  event.preventDefault()
  
  if (!imageContainer.value || !imageElement.value) return
  
  const delta = -event.deltaY * 0.001
  const newScale = Math.max(minScale.value, Math.min(maxScale.value, scale.value + delta))
  
  // Zoom towards mouse position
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

// Drag functions
const handleMouseDown = (event: MouseEvent) => {
  if (event.button !== 0) return // Only left mouse button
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
  
  imageContainer.value.style.cursor = 'grabbing'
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

// Touch functions
const handleTouchStart = (event: TouchEvent) => {
  if (!imageContainer.value) return
  
  if (event.touches.length === 1) {
    // Single touch - drag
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
    // Two touches - pinch zoom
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
    // Single touch - drag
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
    // Two touches - pinch zoom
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

// Constrain image position within container
const constrainPosition = () => {
  if (!imageContainer.value || !imageElement.value) return
  
  const containerRect = imageContainer.value.getBoundingClientRect()
  const containerWidth = containerRect.width - 32 // учитываем padding
  const containerHeight = containerRect.height - 32
  
  // Используем либо naturalWidth/Height, либо уже отображаемые размеры
  const imgWidth = imageElement.value.naturalWidth || imageElement.value.width || 0
  const imgHeight = imageElement.value.naturalHeight || imageElement.value.height || 0
  
  if (imgWidth === 0 || imgHeight === 0) return
  
  const imageWidth = imgWidth * scale.value
  const imageHeight = imgHeight * scale.value
  
  // Calculate bounds
  const minX = -(imageWidth - containerWidth) / 2
  const maxX = (imageWidth - containerWidth) / 2
  const minY = -(imageHeight - containerHeight) / 2
  const maxY = (imageHeight - containerHeight) / 2
  
  // If image is smaller than container, center it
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
watch(imagePreview, () => {
  nextTick(() => {
    if (imageElement.value) {
      const handleImageLoad = () => {
        // Небольшая задержка, чтобы naturalWidth и naturalHeight были доступны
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
})

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// Функции для модального окна владельца
const openOwnerModal = () => {
  isOwnerModalOpen.value = true
}

const closeOwnerModal = () => {
  isOwnerModalOpen.value = false
  // Очистка формы при закрытии
  ownerForm.value = {
    name: '',
    link: ''
  }
  removeOwnerImage()
}

const triggerOwnerImageInput = () => {
  ownerImageInput.value?.click()
}

const handleOwnerImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.type.startsWith('image/')) {
    processOwnerImage(file)
  }
}

const handleOwnerImageDrop = (event: DragEvent) => {
  isOwnerImageDragover.value = false
  const file = event.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    processOwnerImage(file)
  }
}

const processOwnerImage = (file: File) => {
  ownerImageFile.value = file
  
  const reader = new FileReader()
  reader.onload = (e) => {
    ownerImagePreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

const removeOwnerImage = () => {
  ownerImageFile.value = null
  ownerImagePreview.value = null
  if (ownerImageInput.value) {
    ownerImageInput.value.value = ''
  }
}

const handleOwnerSubmit = () => {
  // Создаем нового владельца
  const newOwner: Owner = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name: ownerForm.value.name,
    link: ownerForm.value.link,
    image: ownerImagePreview.value,
    createdAt: Date.now()
  }
  
  // Добавляем в массив
  owners.value.push(newOwner)
  
  // Сохраняем в localStorage
  saveOwnersToStorage()
  
  // После сохранения закрываем модальное окно
  closeOwnerModal()
}

// Сохранение владельцев в localStorage
const saveOwnersToStorage = () => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('rolka-map-owners', JSON.stringify(owners.value))
    } catch (error) {
      console.warn('Failed to save owners to localStorage:', error)
    }
  }
}

// Загрузка владельцев из localStorage
const loadOwnersFromStorage = () => {
  if (typeof window !== 'undefined') {
    try {
      const savedOwners = localStorage.getItem('rolka-map-owners')
      if (savedOwners) {
        owners.value = JSON.parse(savedOwners)
      }
    } catch (error) {
      console.warn('Failed to load owners from localStorage:', error)
    }
  }
}

// Удаление владельца
const removeOwner = (ownerId: string) => {
  owners.value = owners.value.filter(owner => owner.id !== ownerId)
  saveOwnersToStorage()
}

// Функции для маркеров на карте
const openMarkerModal = () => {
  isMarkerModalOpen.value = true
}

const closeMarkerModal = () => {
  isMarkerModalOpen.value = false
  markerForm.value = {
    name: ''
  }
  removeMarkerImage()
}

const triggerMarkerImageInput = () => {
  markerImageInput.value?.click()
}

const handleMarkerImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.type.startsWith('image/')) {
    processMarkerImage(file)
  }
}

const handleMarkerImageDrop = (event: DragEvent) => {
  isMarkerImageDragover.value = false
  const file = event.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    processMarkerImage(file)
  }
}

const processMarkerImage = (file: File) => {
  markerImageFile.value = file
  
  const reader = new FileReader()
  reader.onload = (e) => {
    markerImagePreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

const removeMarkerImage = () => {
  markerImageFile.value = null
  markerImagePreview.value = null
  if (markerImageInput.value) {
    markerImageInput.value.value = ''
  }
}

const handleMarkerSubmit = () => {
  if (!markerImagePreview.value || !imageContainer.value) return
  
  // Создаем новый маркер с начальной позицией по центру карты
  const newMarker: MapMarker = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name: markerForm.value.name || 'Маркер',
    image: markerImagePreview.value,
    x: 50, // процент от левого края
    y: 50, // процент от верхнего края
    width: 80, // размер по умолчанию
    createdAt: Date.now()
  }
  
  mapMarkers.value.push(newMarker)
  saveMarkersToStorage()
  closeMarkerModal()
}

// Сохранение маркеров в localStorage
const saveMarkersToStorage = () => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('rolka-map-markers', JSON.stringify(mapMarkers.value))
    } catch (error) {
      console.warn('Failed to save markers to localStorage:', error)
    }
  }
}

// Загрузка маркеров из localStorage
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

// Удаление маркера
const removeMarker = (markerId: string) => {
  mapMarkers.value = mapMarkers.value.filter(marker => marker.id !== markerId)
  saveMarkersToStorage()
}

// Получение стилей для маркера с учетом зума и позиции
const getMarkerStyle = (marker: MapMarker) => {
  return {
    left: `${marker.x}%`,
    top: `${marker.y}%`,
    width: `${marker.width}px`,
    transform: 'translate(-50%, -50%)',
    transformOrigin: 'center center'
  }
}

// Начало перетаскивания маркера
const startMarkerDrag = (marker: MapMarker, event: MouseEvent | TouchEvent) => {
  if (!imageContainer.value || !imageElement.value) return
  
  draggingMarker.value = marker
  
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
  
  markerDragStart.value = {
    x: clientX - containerRect.left,
    y: clientY - containerRect.top
  }
  
  event.preventDefault()
  
  // Добавляем обработчики для перетаскивания
  const handleMarkerMove = (e: MouseEvent | TouchEvent) => {
    if (!draggingMarker.value || !imageContainer.value) return
    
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
    
    // Вычисляем позицию в процентах относительно контейнера
    const percentX = (relativeX / containerRect.width) * 100
    const percentY = (relativeY / containerRect.height) * 100
    
    draggingMarker.value.x = Math.max(0, Math.min(100, percentX))
    draggingMarker.value.y = Math.max(0, Math.min(100, percentY))
  }
  
  const handleMarkerEnd = () => {
    if (draggingMarker.value) {
      saveMarkersToStorage()
      draggingMarker.value = null
    }
    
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

/* Рабочая область с изображением */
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

/* Ряд с панелями управления */
.panels-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  width: 100%;
}

/* Боковые панели */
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

/* Центральная область с изображением */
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

.image-info {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 2px solid #e2e8f0;
}

.info-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 1rem 0;
}

.info-item {
  font-size: 0.875rem;
  color: #4a5568;
  margin: 0.5rem 0;
}

.info-item strong {
  color: #2d3748;
}

/* Список владельцев */
.owners-list-section {
  margin-top: 1.5rem;
}

.owners-empty {
  text-align: center;
  padding: 2rem 1rem;
}

.owners-empty-text {
  font-size: 0.875rem;
  color: #718096;
  margin: 0;
}

.owners-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 400px;
  overflow-y: auto;
}

.owner-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f7fafc;
  border-radius: 8px;
  padding: 0.75rem;
  transition: background 0.2s ease;
}

.owner-item:hover {
  background: #edf2f7;
}

.owner-item-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.owner-item-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #e2e8f0;
}

.owner-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.owner-item-info {
  flex: 1;
  min-width: 0;
}

.owner-item-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #2d3748;
  margin: 0 0 0.25rem 0;
  word-break: break-word;
}

.owner-item-link {
  font-size: 0.75rem;
  color: #667eea;
  text-decoration: none;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.owner-item-link:hover {
  color: #5568d3;
  text-decoration: underline;
}

.owner-item-delete {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  color: #718096;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.owner-item-delete:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.owner-item-delete svg {
  width: 18px;
  height: 18px;
}

/* Форма загрузки */
.image-upload-section {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 600px;
  width: 100%;
}

.title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 2rem;
  text-align: center;
  color: #1a202c;
}

.upload-area {
  border: 3px dashed #cbd5e0;
  border-radius: 12px;
  padding: 3rem 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f7fafc;
  position: relative;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-area:hover {
  border-color: #667eea;
  background: #edf2f7;
}

.upload-area.dragover {
  border-color: #667eea;
  background: #e6fffa;
  transform: scale(1.02);
}

.file-input {
  display: none;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.upload-icon {
  width: 64px;
  height: 64px;
  color: #667eea;
}

.upload-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: #2d3748;
  margin: 0;
}

.upload-hint {
  font-size: 0.875rem;
  color: #718096;
  margin: 0;
}

/* Адаптивность */
@media (max-width: 768px) {
  .image-workspace {
    gap: 1rem;
  }
  
  .panels-row {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .image-viewer {
    min-height: 400px;
    padding: 1rem;
  }
  
  .image-container {
    min-height: 400px;
    height: 400px;
  }
}

/* Модальное окно */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 1rem;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0;
}

.modal-close {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: #718096;
  transition: all 0.2s ease;
}

.modal-close:hover {
  background: #f7fafc;
  color: #2d3748;
}

.modal-close svg {
  width: 24px;
  height: 24px;
}

.modal-form {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
}

.form-upload-area {
  border: 2px dashed #cbd5e0;
  border-radius: 12px;
  padding: 2rem 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f7fafc;
  position: relative;
  min-height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-upload-area:hover {
  border-color: #667eea;
  background: #edf2f7;
}

.form-upload-area.dragover {
  border-color: #667eea;
  background: #e6fffa;
}

.form-upload-area.has-image {
  padding: 0;
  min-height: 150px;
}

.upload-placeholder-small {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.upload-icon-small {
  width: 48px;
  height: 48px;
  color: #667eea;
}

.upload-text-small {
  font-size: 0.875rem;
  font-weight: 500;
  color: #718096;
  margin: 0;
}

.owner-image-preview {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 150px;
  border-radius: 12px;
  overflow: hidden;
}

.preview-image-small {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.remove-preview-button {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.remove-preview-button:hover {
  background: rgba(220, 38, 38, 1);
  transform: scale(1.1);
}

.remove-preview-button svg {
  width: 16px;
  height: 16px;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.modal-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-button-cancel {
  background: #f7fafc;
  color: #4a5568;
}

.modal-button-cancel:hover {
  background: #edf2f7;
}

.modal-button-submit {
  background: #667eea;
  color: white;
}

.modal-button-submit:hover {
  background: #5568d3;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.3);
}

.modal-button-submit:active {
  transform: translateY(0);
}

.modal-button-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-button-submit:disabled:hover {
  transform: none;
  box-shadow: none;
}

/* Маркеры на карте */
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

