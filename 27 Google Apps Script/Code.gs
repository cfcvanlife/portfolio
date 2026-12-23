/ **
 * Демо-скрипт для автоматизации отправки счетов из Google Таблицы.
 * Бизнес вымышленный. Не содержит реальных ключей.
 * **/

const SHEET_NAME = 'Zayavki';
const TEMPLATE_ID = 'TEMPLATE_ID_PLACEHOLDER'; // Получаеться из расширений или переменной среды

/**
 * Главная функция для запуска по кнопке.
 * **/
function sendInvoices() {
  const sheet = getActiveSheet();
  const data = getSheetData(sheet);
  const maxRow = data.length - 1; // Пропускаем заголовок

  // Ищем строки со статусом 'Не отправлено'
  const rowsToSend = [];
  for (let i = 2; i <= maxRow; i++) {
    if (data[i - 1][0] === 'Не отправлено') {
      rowsToSend.push(i);
    }
  }

  if (rowsToSend.length === 0) {
    console.log('Нет новых заявок для отправки.');
    return;
  }

  // Генерируем и отправляем письма
  rowsToSend.forEach(rowIndex => {
    const clientName = data[rowIndex - 1][1];
    const clientEmail = data[rowIndex - 1][2];
    const price = Number(data[rowIndex - 1][4]);
    
    // Формируем тело письма
    const htmlBody = `<div style="font-family: Arial, sans-serif;">
      <h2>Счет на оплату</h2>
      <p><strong>Клиент:</strong> ${clientName}</p>
      <p><strong>Сумма:</strong> ${price} руб.</p>
      <p>Приложение: счет в PDF.</p>
      <p>С уважением,<br>Агентство «Конфетти»</p>
    </div>`;

    // Создаем простой PDF-заглушку (в реальном проекте используется более сложный метод генерации)
    const output = createInvoicePdf(clientName, price);
    
    try {
      MailApp.sendEmail({
        to: clientEmail,
        subject: `Счет от «Конфетти» для ${clientName}`,
        body: 'Здравствуйте, отчет во вложении.',
        htmlBody: htmlBody,
        attachments: [output]
      });
      
      // Обновляем статус
      sheet.getRange(rowIndex, 5).setValue('Отправлено');
      console.log(`Отправлено для строки: ${rowIndex}`);
      
    } catch (error) {
      console.error(`Ошибка отправки для строки ${rowIndex}:`, error);
    }
  });
}

/**
 * Читает данные из листа.
 * **/
function getSheetData(sheet) {
  const range = sheet.getDataRange();
  const values = range.getValues();
  return values;
}

/**
 * Генерирует PDF-файл со счётом (упрощенная заглушка).
 * **/
function createInvoicePdf(name, price) {
  const html = `<html>
    <body style="padding: 20px; font-family: sans-serif;">
      <h1>Счет</h1>
      <table border="1" cellpadding="5" style="width:100%;">
        <tr><td>Клиент</td><td>${name}</td></tr>
        <tr><td>Услуга</td><td>Организация праздника</td></tr>
        <tr><td>Сумма</td><td>${price} руб.</td></tr>
      </table>
      <p style="margin-top:20px; font-size:12px;">Демо-документ. Вымышленное агентство.</p>
    </body>
  </html>`;
  
  const blob = Utilities.newBlob(html, 'text/html', 'invoice.html');
  const doc = DriveApp.createFile(blob).getParents().next().removeFile(blob.getFile);
  
  // Конвертация HTML в PDF через DocumentApp (упрощенно, для демо)
  const doc2 = DocumentApp.create('temp_invoice');
  doc2.getBody().appendParagraph('Счет').setHeading(DocumentApp.BodyElementType.HEADING1);
  doc2.getBody().appendParagraph(`Клиент: ${name}`);
  doc2.getBody().appendParagraph(`Сумма: ${price} руб.`);
  
  const pdfBlob = doc2.getAs('application/pdf').setName('invoice.pdf');
  DriveApp.getFileById(doc2.getId()).setTrashed(true); // Удаляем временный doc
  
  return pdfBlob;
}
