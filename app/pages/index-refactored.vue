<template>
  <div class="container">
    <!-- Форма загрузки -->
    <ImageUploader 
      v-if="!selectedImage" 
      @file-selected="handleFileSelected" />

    <!-- Интерфейс работы с изображением -->
    <div v-if="selectedImage && imagePreview" class="image-workspace">
      <!-- Область с изображением на всю ширину -->
      <ImageViewer
        :image-preview="imagePreview"
        :markers="mapMarkers"
        @remove-image="removeImage"
        @update-marker-position="updateMarkerPosition"
        @remove-marker="removeMarker"
        @reset-zoom="resetZoomCallback" />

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
              <button @click="openOwnerModal" class="action-button">
                Добавить данные о владельце
              </button>
            </div>
            <div class="control-item">
              <button @click="openMarkerModal" class="action-button">
                Добавить изображение на карту
              </button>
            </div>
          </div>
          
          <!-- Список владельцев -->
          <OwnersList 
            :owners="owners" 
            @remove="removeOwner" />
        </div>
      </div>
    </div>

    <!-- Модальные окна -->
    <OwnerModal
      v-model:open="isOwnerModalOpen"
      @submit="handleOwnerSubmit" />
    
    <MarkerModal
      v-model:open="isMarkerModalOpen"
      @submit="handleMarkerSubmit" />
  </div>
</template>

<script setup lang="ts">
// Composables
const {
  selectedImage,
  imagePreview,
  triggerFileInput,
  handleFileSelect,
  handleDrop,
  removeImage,
  loadImageFromStorage,
  formatFileSize
} = useImageUpload()

const {
  owners,
  isOwnerModalOpen,
  openOwnerModal,
  closeOwnerModal,
  addOwner,
  removeOwner,
  loadOwnersFromStorage
} = useOwners()

const {
  mapMarkers,
  isMarkerModalOpen,
  openMarkerModal,
  closeMarkerModal,
  addMarker,
  removeMarker,
  updateMarkerPosition,
  loadMarkersFromStorage
} = useMarkers()

// Обработчики
const handleFileSelected = (file: File) => {
  // Обработка загруженного файла через composable
}

const handleOwnerSubmit = (data: { name: string, link: string, image: string | null }) => {
  addOwner(data.name, data.link, data.image)
  closeOwnerModal()
}

const handleMarkerSubmit = (data: { name: string, image: string }) => {
  addMarker(data.name, data.image)
  closeMarkerModal()
}

const resetZoomCallback = () => {
  // Callback для reset zoom
}

// Загрузка данных при монтировании
onMounted(() => {
  loadImageFromStorage()
  loadOwnersFromStorage()
  loadMarkersFromStorage()
})
</script>

<style scoped>
/* Основные стили остаются в index.vue или выносятся в глобальные */
</style>

