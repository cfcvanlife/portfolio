#!/usr/bin/env bash
# backup.sh – резервное копирование сервера

# Папки для резервного копирования
BACKUP_SRC=("/var/www/html" "/etc/nginx" "/home" "/var/mail")
# Место хранения архива
BACKUP_DIR="/backups"
# Текущее время
TIMESTAMP=$(date +'%Y%m%d_%H%M%S')
# Путь к архиву
ARCHIVE_PATH="${BACKUP_DIR}/backup_${TIMESTAMP}.tar.gz"

# Создать каталог, если он не существует
mkdir -p "${BACKUP_DIR}"

# Архивировать данные
if tar -czf "${ARCHIVE_PATH}" "${BACKUP_SRC[@]}"; then
    echo "Бэкап успешно создан: ${ARCHIVE_PATH}"
else
    echo "Ошибка при архивировании" >&2
    exit 1
fi

# Удаляем бэкапы старше 30 дней
find "${BACKUP_DIR}" -type f -name '*.tar.gz' -mtime +30 -delete

# Отправка архива на удалённый сервер (если заданы переменные)
if [[ -n "${REMOTE_HOST}" && -n "${REMOTE_USER}" && -n "${REMOTE_DIR}" ]]; then
    rsync -az "${ARCHIVE_PATH}" "${REMOTE_USER}@${REMOTE_HOST}:${REMOTE_DIR}"
    if [ $? -eq 0 ]; then
        echo "Бэкап успешно отправлен на ${REMOTE_HOST}"
    else
        echo "Ошибка при отправке бэкапа" >&2
    fi
else
    echo "Переменные REMOTE_HOST, REMOTE_USER, REMOTE_DIR не заданы. Бэкап сохранён только локально."
fi

# Конец
