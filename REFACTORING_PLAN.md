# План рефакторинга index.vue

## Структура компонентов

```
app/
├── components/
│   ├── ImageUploader.vue          ✅ Создан
│   ├── ImageViewer.vue            ⏳ Нужен (визуализатор с зумом)
│   ├── MapMarker.vue              ⏳ Нужен (один маркер)
│   ├── OwnersList.vue             ✅ Создан
│   ├── OwnerModal.vue             ⏳ Нужен
│   └── MarkerModal.vue            ⏳ Нужен
├── composables/
│   ├── useImageUpload.ts          ✅ Создан
│   ├── useImageZoom.ts            ⏳ Нужен (логика зума/панорамирования)
│   ├── useOwners.ts               ⏳ Нужен (логика владельцев)
│   └── useMarkers.ts              ⏳ Нужен (логика маркеров)
└── types/
    └── index.ts                   ✅ Создан
```

## Что уже сделано

1. ✅ Создан `types/index.ts` с интерфейсами Owner и MapMarker
2. ✅ Создан `composables/useImageUpload.ts` для логики загрузки
3. ✅ Создан `components/ImageUploader.vue` - компонент загрузки
4. ✅ Создан `components/OwnersList.vue` - список владельцев

## Что нужно сделать

### Composables (логика)

1. **useImageZoom.ts** - Вся логика зума и панорамирования
   - Состояния: scale, translateX, translateY, isDragging
   - Функции: zoomIn, zoomOut, resetZoom, handleWheel, drag handlers
   - ~200 строк

2. **useOwners.ts** - Логика работы с владельцами
   - Состояние: owners array
   - Функции: addOwner, removeOwner, save/load из localStorage
   - Модальное окно: isOpen, form, image upload
   - ~150 строк

3. **useMarkers.ts** - Логика работы с маркерами
   - Состояние: markers array, dragging
   - Функции: addMarker, removeMarker, drag handlers
   - Модальное окно: isOpen, form, image upload
   - ~150 строк

### Компоненты (UI)

1. **ImageViewer.vue** - Визуализатор карты
   - Принимает: imagePreview, scale, translate
   - События: wheel, drag, zoom controls
   - Включает: MapMarker компоненты
   - ~300 строк

2. **MapMarker.vue** - Отдельный маркер
   - Props: marker (MapMarker)
   - События: drag, delete
   - ~100 строк

3. **OwnerModal.vue** - Модальное окно владельца
   - Форма: имя, ссылка, изображение
   - События: submit, cancel
   - ~200 строк

4. **MarkerModal.vue** - Модальное окно маркера
   - Форма: имя (опционально), изображение
   - События: submit, cancel
   - ~150 строк

### Обновление index.vue

После создания всех компонентов, index.vue станет простым:
- Использование composables для логики
- Использование компонентов для UI
- Минимальная логика связи

Ожидаемый размер: ~200 строк вместо 1964

