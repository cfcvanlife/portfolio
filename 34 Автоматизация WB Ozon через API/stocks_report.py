import os
import csv
import requests
from datetime import datetime
from typing import List, Dict

# ---------------------------
# Конфигурация (из переменных среды)
# ---------------------------
WB_TOKEN = os.getenv('WB_TOKEN')
OZON_TOKEN = os.getenv('OZON_TOKEN')
WB_STOCK_URL = 'https://suppliers-api.wildberries.ru/api/v2/stocks'
OZON_STOCK_URL = 'https://api-seller.ozon.ru/v2/product/info'

# ---------------------------
# Запросы к API
# ---------------------------
def get_wb_stock() -> List[Dict]:
    headers = {'Authorization': f'Bearer {WB_TOKEN}'}
    response = requests.get(WB_STOCK_URL, headers=headers)
    response.raise_for_status()
    data = response.json()
    # Приводим к единому формату
    return [
        {
            'sku': item['sku'],
            'stock': item['stock'],
            'price': item.get('price', 0),
            'marketplace': 'Wildberries'
        }
        for item in data.get('stocks', [])
    ]

def get_ozon_stock() -> List[Dict]:
    headers = {'Client-Id': os.getenv('OZON_CLIENT_ID'), 'Api-Key': OZON_TOKEN}
    # В запросе может потребоваться список SKU; для простоты берём всё
    payload = {'filter': {}}
    response = requests.post(OZON_STOCK_URL, json=payload, headers=headers)
    response.raise_for_status()
    data = response.json()
    return [
        {
            'sku': prod['offer_id'],
            'stock': prod['stock'],
            'price': prod.get('price', 0),
            'marketplace': 'Ozon'
        }
        for prod in data.get('result', [])
    ]

# ---------------------------
# Объединение данных
# ---------------------------
def merge_stock_data(wb: List[Dict], ozon: List[Dict]) -> List[Dict]:
    return wb + ozon

# ---------------------------
# Генерация CSV‑отчёта
# ---------------------------
def generate_csv(data: List[Dict], filename: str):
    fieldnames = ['sku', 'stock', 'price', 'marketplace']
    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)

# ---------------------------
# Основная логика
# ---------------------------
def main():
    try:
        wb_data = get_wb_stock()
        ozon_data = get_ozon_stock()
        all_data = merge_stock_data(wb_data, ozon_data)
        today = datetime.now().strftime('%Y-%m-%d')
        report_file = f'stock_report_{today}.csv'
        generate_csv(all_data, report_file)
        print(f'Отчёт сохранён: {report_file}')
        # Здесь можно добавить отправку письма или загрузку в облако
    except Exception as e:
        print(f'Ошибка при формировании отчёта: {e}')

if __name__ == '__main__':
    main()
