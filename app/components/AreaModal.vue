<template>
  <div v-if="modelValue" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title">Добавить область на карту</h2>
        <button @click="closeModal" class="modal-close" aria-label="Закрыть">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-group">
          <label for="area-description" class="form-label">Описание области</label>
          <textarea
            id="area-description"
            v-model="form.description"
            class="form-textarea"
            placeholder="Введите описание области"
            rows="4"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Цвет бордера</label>
          <div class="color-picker">
            <div class="color-preview" :style="{ backgroundColor: form.color }"></div>
            <input
              v-model="form.color"
              type="color"
              class="color-input"
              value="#3b82f6" />
            <input
              v-model="form.color"
              type="text"
              class="color-text-input"
              placeholder="#3b82f6"
              pattern="^#[0-9A-Fa-f]{6}$" />
          </div>
          
          <div class="color-palette">
            <button
              v-for="color in colorPalette"
              :key="color"
              type="button"
              class="color-swatch"
              :style="{ backgroundColor: color }"
              :class="{ active: form.color === color }"
              @click="form.color = color"
              :title="color"></button>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" @click="closeModal" class="modal-button modal-button-cancel">
            Отмена
          </button>
          <button type="submit" class="modal-button modal-button-submit">
            Добавить область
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
  submit: [data: { description: string, color: string }]
}>()

const form = ref({
  description: '',
  color: '#3b82f6'
})

const colorPalette = [
  '#3b82f6', // синий
  '#ef4444', // красный
  '#10b981', // зеленый
  '#f59e0b', // оранжевый
  '#8b5cf6', // фиолетовый
  '#ec4899', // розовый
  '#06b6d4', // циан
  '#84cc16', // лайм
  '#f97316', // оранжевый
  '#6366f1', // индиго
]

const closeModal = () => {
  emit('update:modelValue', false)
  form.value = { description: '', color: '#3b82f6' }
}

const handleSubmit = () => {
  emit('submit', {
    description: form.value.description || 'Область',
    color: form.value.color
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
  from { opacity: 0; }
  to { opacity: 1; }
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

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.form-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
  font-family: inherit;
  resize: vertical;
}

.form-textarea:focus {
  outline: none;
  border-color: #667eea;
}

.color-picker {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.color-preview {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  border: 2px solid #e2e8f0;
  flex-shrink: 0;
}

.color-input {
  width: 60px;
  height: 40px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
}

.color-text-input {
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  font-family: monospace;
}

.color-text-input:focus {
  outline: none;
  border-color: #667eea;
}

.color-palette {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
}

.color-swatch {
  width: 100%;
  aspect-ratio: 1;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.color-swatch:hover {
  transform: scale(1.1);
  border-color: #667eea;
}

.color-swatch.active {
  border-color: #667eea;
  border-width: 3px;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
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

