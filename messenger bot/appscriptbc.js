function sendEmailOnNewEntry(e) {
  // Get the active sheet
  var sheet = e.source.getActiveSheet();
  var range = e.range;
  
  // Column F = 6 (A=1, B=2, C=3, D=4, E=5, F=6)
  // Only trigger when Column F is edited
  if (range.getColumn() == 6) {
    var row = range.getRow();
    var cellValue = range.getValue();
    
    // Get entire row data for context
    var rowData = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];

    var senderName = sheet.getRange(row, 3).getValue(); // Column c = 3
    var listingTitle = sheet.getRange(row, 4).getValue(); // Column d = 4
    var itemURL = sheet.getRange(row, 5).getValue(); // Column e = 5
    var conversation = sheet.getRange(row, 7).getValue(); // Column g = 7


    
    // Email configuration
    var recipient = "tamiz017920@gmail.com";
    var subject = "New Phone number added";
    const body = `
    A tenant has provided their phone number!

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    📋 CONTACT DETAILS
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    👤 Name: ${senderName || 'Unknown'}
    📞 Phone: ${cellValue}
    🏠 Listing: ${listingTitle || 'N/A'}
    🔗 URL: ${itemURL || 'N/A'}

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    💬 CONVERSATION
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    ${conversation || 'No messages'}

    `;

    // Send the email
    MailApp.sendEmail(recipient, subject, body);
  }
}


function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    // Get all data from the sheet
    const lastRow = sheet.getLastRow();
    
    // If sheet is empty (only header), just append
    if (lastRow <= 1) {
      sheet.appendRow([
        new Date(),
        data.conversationID,
        data.senderName,
        data.listingTitle,
        data.marketplaceItemURL,
        data.phone,
        data.messages
      ]);
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, action: 'created' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Get conversationID column (Column B = index 2)
    const conversationIDColumn = 2;
    const searchRange = sheet.getRange(2, conversationIDColumn, lastRow - 1, 1);
    const conversationIDs = searchRange.getValues();
    
    let existingRow = -1;
    
    // Search for existing conversationID
    for (let i = 0; i < conversationIDs.length; i++) {
      // Convert both to string for comparison
      if (String(conversationIDs[i][0]).trim() === String(data.conversationID).trim()) {
        existingRow = i + 2; // +2 because: array is 0-indexed and we skip header row
        break;
      }
    }
    
    if (existingRow > 0) {
      // Update existing row
      // FIX: Changed from 6 to 7 columns to match the data array
      sheet.getRange(existingRow, 1, 1, 7).setValues([[
        new Date(),
        data.conversationID,
        data.senderName,
        data.listingTitle,
        data.marketplaceItemURL,
        data.phone,
        data.messages
      ]]);
      
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, action: 'updated', row: existingRow }))
        .setMimeType(ContentService.MimeType.JSON);
        
    } else {
      // Append new row
      sheet.appendRow([
        new Date(),
        data.conversationID,
        data.senderName,
        data.listingTitle,
        data.marketplaceItemURL,
        data.phone,
        data.messages
      ]);
      
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, action: 'created' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput("Web App is running")
    .setMimeType(ContentService.MimeType.TEXT);
}