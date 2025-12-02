export const useImageUpload = () => {
  const selectedImage = ref<File | null>(null)
  const imagePreview = ref<string | null>(null)
  const isDragover = ref(false)
  const fileInput = ref<HTMLInputElement | null>(null)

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
    }
    reader.readAsDataURL(file)
  }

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

  const removeImage = () => {
    selectedImage.value = null
    imagePreview.value = null
    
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

  const loadImageFromStorage = () => {
    if (typeof window !== 'undefined') {
      try {
        const savedImage = localStorage.getItem('rolka-map-image')
        const savedName = localStorage.getItem('rolka-map-image-name')
        const savedSize = localStorage.getItem('rolka-map-image-size')
        
        if (savedImage && savedName && savedSize) {
          imagePreview.value = savedImage
          
          // Создаем File объект из base64
          const base64Data = savedImage.split(',')[1]
          if (base64Data) {
            const byteCharacters = atob(base64Data)
            const byteNumbers = new Array(byteCharacters.length)
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i)
            }
            const byteArray = new Uint8Array(byteNumbers)
            
            const mimeMatch = savedImage.match(/data:([^;]+);base64/)
            const mimeType = mimeMatch ? mimeMatch[1] : 'image/png'
            
            const blob = new Blob([byteArray], { type: mimeType })
            const file = new File([blob], savedName, { type: mimeType })
            
            selectedImage.value = file
          }
        }
      } catch (error) {
        console.warn('Failed to load image from localStorage:', error)
      }
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return {
    selectedImage,
    imagePreview,
    isDragover,
    fileInput,
    triggerFileInput,
    handleFileSelect,
    handleDrop,
    processFile,
    removeImage,
    loadImageFromStorage,
    formatFileSize
  }
}

