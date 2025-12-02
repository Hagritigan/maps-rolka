<template>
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
          @click="$emit('remove', owner.id)" 
          class="owner-item-delete"
          aria-label="Удалить владельца">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Owner } from '~/types'

defineProps<{
  owners: Owner[]
}>()

defineEmits<{
  remove: [id: string]
}>()
</script>

<style scoped>
.owners-list-section {
  margin-top: 1.5rem;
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
</style>

