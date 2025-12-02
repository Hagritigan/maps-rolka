# Скрипт для коммита и push с использованием GitHub токена
# Использование: .\commit-and-push.ps1 -Token "YOUR_TOKEN" -RepoUrl "https://github.com/USERNAME/REPO.git"

param(
    [Parameter(Mandatory=$true)]
    [string]$Token,
    
    [Parameter(Mandatory=$false)]
    [string]$RepoUrl = "",
    
    [Parameter(Mandatory=$false)]
    [string]$CommitMessage = "Initial commit"
)

# Настройка Git (если еще не настроено)
Write-Host "Настройка Git..." -ForegroundColor Yellow
$userName = git config user.name
$userEmail = git config user.email

if (-not $userName) {
    Write-Host "Git user.name не настроен. Пожалуйста, настройте его командой:" -ForegroundColor Red
    Write-Host "git config --global user.name 'Ваше имя'" -ForegroundColor Cyan
    exit 1
}

if (-not $userEmail) {
    Write-Host "Git user.email не настроен. Пожалуйста, настройте его командой:" -ForegroundColor Red
    Write-Host "git config --global user.email 'your.email@example.com'" -ForegroundColor Cyan
    exit 1
}

Write-Host "Git настроен: $userName <$userEmail>" -ForegroundColor Green

# Добавление всех файлов
Write-Host "`nДобавление файлов в staging..." -ForegroundColor Yellow
git add .
$status = git status --short

if ($status) {
    Write-Host "Файлы добавлены:" -ForegroundColor Green
    Write-Host $status
} else {
    Write-Host "Нет изменений для коммита" -ForegroundColor Yellow
    exit 0
}

# Создание коммита
Write-Host "`nСоздание коммита..." -ForegroundColor Yellow
git commit -m $CommitMessage

if ($LASTEXITCODE -eq 0) {
    Write-Host "Коммит создан успешно!" -ForegroundColor Green
} else {
    Write-Host "Ошибка при создании коммита" -ForegroundColor Red
    exit 1
}

# Если указан URL репозитория, настройка remote и push
if ($RepoUrl) {
    Write-Host "`nНастройка удаленного репозитория..." -ForegroundColor Yellow
    
    # Извлекаем URL с токеном
    $repoWithToken = $RepoUrl -replace 'https://', "https://$Token@"
    
    # Проверяем, есть ли уже remote
    $remoteUrl = git remote get-url origin 2>$null
    
    if ($remoteUrl) {
        Write-Host "Обновление существующего remote origin..." -ForegroundColor Yellow
        git remote set-url origin $repoWithToken
    } else {
        Write-Host "Добавление нового remote origin..." -ForegroundColor Yellow
        git remote add origin $repoWithToken
    }
    
    Write-Host "`nОтправка изменений на GitHub..." -ForegroundColor Yellow
    git push -u origin master
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`nИзменения успешно отправлены на GitHub!" -ForegroundColor Green
    } else {
        Write-Host "`nОшибка при отправке изменений. Попробуйте команду вручную:" -ForegroundColor Red
        Write-Host "git push -u origin master" -ForegroundColor Cyan
    }
} else {
    Write-Host "`nURL репозитория не указан. Для push выполните:" -ForegroundColor Yellow
    Write-Host "git remote add origin https://YOUR_TOKEN@github.com/USERNAME/REPO.git" -ForegroundColor Cyan
    Write-Host "git push -u origin master" -ForegroundColor Cyan
}

