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

export interface MapArea {
  id: string
  description: string // описание области
  color: string // цвет бордера (hex)
  x: number // позиция центра в процентах относительно карты
  y: number
  width: number // ширина области в пикселях
  height: number // высота области в пикселях
  createdAt: number
}

