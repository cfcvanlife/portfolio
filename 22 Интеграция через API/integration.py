import os
import requests
import logging
from flask import Flask, request, jsonify

# Настройки из переменных окружения
BITRIX24_TOKEN = os.getenv('BITRIX24_WEBHOOK')
TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

# URL для отправки (в реале это будет ваш вебхук Bitrix24)
BITRIX24_API_URL = 'https://your-domain.bitrix24.com/rest/1.0/'

def send_to_bitrix24(data):
    """Создает задачу в Bitrix24"""
    url = f"{BITRIX24_API_URL}tasks.task.add/?auth={BITRIX24_TOKEN}"
    payload = {
        "fields": {
            "TITLE": f"Новая заявка: {data.get('name', 'Аноним')}",
            "DESCRIPTION": f"Телефон: {data.get('phone', 'Не указан')}\nУслуга: {data.get('service', 'Не указана')}\nКомментарий: {data.get('comment', '')}"
        }
    }
    try:
        response = requests.post(url, json=payload, timeout=10)
        if response.status_code == 200:
            logging.info("Задача создана в Bitrix24")
            return True
        else:
            logging.error(f"Ошибка Bitrix24: {response.text}")
            return False
    except Exception as e:
        logging.error(f"Ошибка сети Bitrix24: {e}")
        return False

def send_telegram_alert(data):
    """Отправляет уведомление в Telegram"""
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    text = (
        "✨ Новая заявка в салон:\n"
        f"Имя: {data.get('name', 'Аноним')}\n"
        f"Телефон: {data.get('phone', 'Не указан')}\n"
        f"Услуга: {data.get('service', 'Не указана')}"
    )
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text
    }
    try:
        response = requests.post(url, json=payload, timeout=10)
        if response.status_code == 200:
            logging.info("Уведомление отправлено в Telegram")
        else:
            logging.error(f"Ошибка Telegram: {response.text}")
    except Exception as e:
        logging.error(f"Ошибка сети Telegram: {e}")

@app.route('/webhook', methods=['POST'])
def handle_webhook():
    """Обработчик входящих заявок с сайта"""
    data = request.json
    if not data:
        return jsonify({"status": "error", "message": "Empty body"}), 400

    # Валидация минимальных полей
    if 'name' not in data or 'phone' not in data:
        return jsonify({"status": "error", "message": "Missing required fields"}), 400

    # 1. Отправляем в Bitrix24
    crm_success = send_to_bitrix24(data)
    
    # 2. Уведомляем админа
    send_telegram_alert(data)

    if crm_success:
        return jsonify({"status": "success", "message": "Lead processed"}), 200
    else:
        return jsonify({"status": "partial", "message": "Saved to queue, failed to send to CRM"}), 202

if __name__ == '__main__':
    app.run(debug=True, port=5000)
