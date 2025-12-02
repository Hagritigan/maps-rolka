# Инструкция по коммиту с токеном GitHub

## Способ 1: Использование скрипта (рекомендуется)

Выполните команду в PowerShell:

```powershell
.\commit-and-push.ps1 -Token "ВАШ_ТОКЕН" -RepoUrl "https://github.com/USERNAME/REPO.git" -CommitMessage "Initial commit"
```

## Способ 2: Ручные команды

### 1. Настройка Git (если еще не настроено)

```bash
git config --global user.name "Ваше имя"
git config --global user.email "your.email@example.com"
```

### 2. Добавление файлов

```bash
git add .
```

### 3. Создание коммита

```bash
git commit -m "Initial commit"
```

### 4. Настройка удаленного репозитория с токеном

Замените `YOUR_TOKEN` на ваш токен GitHub, а `USERNAME/REPO` на ваш репозиторий:

```bash
git remote add origin https://YOUR_TOKEN@github.com/USERNAME/REPO.git
```

Или, если remote уже существует:

```bash
git remote set-url origin https://YOUR_TOKEN@github.com/USERNAME/REPO.git
```

### 5. Отправка изменений

```bash
git push -u origin master
```

## Способ 3: Использование токена в URL при push

Если вы не хотите сохранять токен в remote URL, можно использовать его только при push:

```bash
git push https://YOUR_TOKEN@github.com/USERNAME/REPO.git master
```

## Важные замечания

⚠️ **Безопасность:**
- Никогда не коммитьте токены в репозиторий
- Не делитесь токенами публично
- Используйте Personal Access Token (PAT) с минимально необходимыми правами

📝 **Создание токена GitHub:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token (classic)
3. Выберите необходимые права (repo для работы с репозиториями)
4. Скопируйте токен и сохраните его безопасно

## Текущий статус репозитория

Для проверки статуса выполните:
```bash
git status
```

Для просмотра изменений:
```bash
git diff
```

