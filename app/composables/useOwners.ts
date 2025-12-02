import type { Owner } from '~/types'

export const useOwners = () => {
  const owners = ref<Owner[]>([])
  
  const isOwnerModalOpen = ref(false)
  const ownerImageInput = ref<HTMLInputElement | null>(null)
  const ownerImagePreview = ref<string | null>(null)
  const ownerImageFile = ref<File | null>(null)
  const isOwnerImageDragover = ref(false)
  const ownerForm = ref({
    name: '',
    link: ''
  })

  const saveOwnersToStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('rolka-map-owners', JSON.stringify(owners.value))
      } catch (error) {
        console.warn('Failed to save owners to localStorage:', error)
      }
    }
  }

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

  const addOwner = (name: string, link: string, image: string | null) => {
    const newOwner: Owner = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      link,
      image,
      createdAt: Date.now()
    }
    
    owners.value.push(newOwner)
    saveOwnersToStorage()
  }

  const removeOwner = (ownerId: string) => {
    owners.value = owners.value.filter(owner => owner.id !== ownerId)
    saveOwnersToStorage()
  }

  const openOwnerModal = () => {
    isOwnerModalOpen.value = true
  }

  const closeOwnerModal = () => {
    isOwnerModalOpen.value = false
    ownerForm.value = {
      name: '',
      link: ''
    }
    ownerImageFile.value = null
    ownerImagePreview.value = null
    if (ownerImageInput.value) {
      ownerImageInput.value.value = ''
    }
  }

  return {
    owners,
    isOwnerModalOpen,
    ownerImageInput,
    ownerImagePreview,
    ownerImageFile,
    isOwnerImageDragover,
    ownerForm,
    openOwnerModal,
    closeOwnerModal,
    addOwner,
    removeOwner,
    loadOwnersFromStorage,
    saveOwnersToStorage
  }
}

