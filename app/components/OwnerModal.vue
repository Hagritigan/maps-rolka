<template>
  <div v-if="modelValue" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">Добавить данные о владельце</h2>
        <button @click="closeModal" class="modal-close" aria-label="Закрыть">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-group">
          <label class="form-label">Добавить изображение</label>
          <div 
            class="form-upload-area"
            :class="{ 'dragover': isImageDragover, 'has-image': imagePreview }"
            @drop.prevent="handleImageDrop"
            @dragover.prevent="isImageDragover = true"
            @dragleave.prevent="isImageDragover = false"
            @click="triggerImageInput">
            <input
              ref="imageInput"
              type="file"
              accept="image/*"
              class="file-input"
              @change="handleImageSelect"
            />
            
            <div v-if="!imagePreview" class="upload-placeholder-small">
              <svg class="upload-icon-small" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p class="upload-text-small">Нажмите или перетащите изображение</p>
            </div>
            
            <div v-else class="owner-image-preview">
              <img :src="imagePreview" alt="Owner preview" class="preview-image-small" />
              <button @click.stop="removeImage" class="remove-preview-button" aria-label="Удалить изображение">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label for="owner-name" class="form-label">Имя</label>
          <input
            id="owner-name"
            v-model="form.name"
            type="text"
            class="form-input"
            placeholder="Введите имя"
            required
          />
        </div>

        <div class="form-group">
          <label for="owner-link" class="form-label">Ссылка на ЛД</label>
          <input
            id="owner-link"
            v-model="form.link"
            type="url"
            class="form-input"
            placeholder="https://..."
          />
        </div>

        <div class="modal-actions">
          <button type="button" @click="closeModal" class="modal-button modal-button-cancel">
            Отмена
          </button>
          <button type="submit" class="modal-button modal-button-submit">
            Сохранить
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [data: { name: string, link: string, image: string | null }]
}>()

const imageInput = ref<HTMLInputElement | null>(null)
const imagePreview = ref<string | null>(null)
const isImageDragover = ref(false)
const form = ref({
  name: '',
  link: ''
})

const closeModal = () => {
  emit('update:modelValue', false)
  form.value = { name: '', link: '' }
  removeImage()
}

const triggerImageInput = () => {
  imageInput.value?.click()
}

const handleImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file && file.type.startsWith('image/')) {
    processImage(file)
  }
}

const handleImageDrop = (event: DragEvent) => {
  isImageDragover.value = false
  const file = event.dataTransfer?.files[0]
  if (file && file.type.startsWith('image/')) {
    processImage(file)
  }
}

const processImage = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    imagePreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

const removeImage = () => {
  imagePreview.value = null
  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

const handleSubmit = () => {
  emit('submit', {
    name: form.value.name,
    link: form.value.link,
    image: imagePreview.value
  })
  closeModal()
}
</script>

<style scoped>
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

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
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

.file-input {
  display: none;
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
</style>

