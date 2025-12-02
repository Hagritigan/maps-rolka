// Типы и интерфейсы для приложения

export interface Owner {
  id: string
  name: string
  link: string
  image: string | null // base64 изображение
  createdAt: number
}

export interface MapMarker {
  id: string
  name: string
  image: string // base64 изображение
  x: number // позиция в процентах относительно карты
  y: number
  width: number // размер маркера в пикселях
  createdAt: number
}

