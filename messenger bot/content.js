const REPLY_TEXT = "Hi, thanks for messaging, we will contact soon";
const inbox = 'https://www.facebook.com/messages';
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbzaAorfAhwtM35GlnsPvOzNLKwYiuw_Th2ZXY0Lok6eyIBaNQQZZKzFJ8u4fS4jgjVzZg/exec';

// Message templates for dynamic generation
const messageTemplates = {
    greetings: [
        "Hi",
        "Hey",
        "Hello",
        "Hi there",
        "Hey there",
        "Good day",
        "Thanks for reaching out"
    ],
    questions: [
        "are you still interested in the listing?",
        "is this property still on your radar?",
        "would you like more details about this?",
        "are you available for a quick chat?",
        "do you have any questions about the listing?",
        "would this still work for you?",
        "are you looking to move forward?"
    ],
    requests: [
        "Please share your phone number so we can connect.",
        "Drop your number and we will reach out shortly.",
        "Send over your contact number when you get a chance.",
        "Share your phone number for a faster response.",
        "Leave your number and we will be in touch.",
        "Feel free to share your number so we can chat.",
        "Let us know your number and we will call you."
    ],
    connectors: [
        "If so,",
        "If you are,",
        "When ready,",
        "Once you decide,",
        ""
    ]
};

// Generate dynamic message to avoid fingerprinting
function generateMessage() {
    const greeting = messageTemplates.greetings[Math.floor(Math.random() * messageTemplates.greetings.length)];
    const question = messageTemplates.questions[Math.floor(Math.random() * messageTemplates.questions.length)];
    const request = messageTemplates.requests[Math.floor(Math.random() * messageTemplates.requests.length)];
    const connector = messageTemplates.connectors[Math.floor(Math.random() * messageTemplates.connectors.length)];
    
    const formats = [
        `${greeting}! ${question.charAt(0).toUpperCase() + question.slice(1)} ${connector ? connector + ' ' : ''}${request.toLowerCase().replace(/^\w/, c => connector ? c : c.toUpperCase())}`,
        `${greeting}, ${question} ${request}`,
        `${greeting}. ${question.charAt(0).toUpperCase() + question.slice(1)} ${request}`,
        `${greeting}, ${request.toLowerCase()}`
    ];
    
    // Pick a random format
    let message = formats[Math.floor(Math.random() * formats.length)];
    
    // Clean up double punctuation
    message = message
        .replace(/([.!?,])\s*([.!?,])/g, '$1')  // Remove consecutive punctuation
        .replace(/\s+/g, ' ')                    // Remove extra spaces
        .trim();
    
    return message;
}

// Human-like delay with Gaussian distribution
function humanDelay(min, max) {
    const u1 = Math.random();
    const u2 = Math.random();
    const gaussian = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const normalized = Math.min(Math.max((gaussian + 3) / 6, 0), 1);
    return Math.floor(min + normalized * (max - min));
}

// Random sleep with variance
function sleep(ms) {
    const variance = 0.5 + Math.random(); // 0.5 to 1.5
    const delay = Math.floor(ms * variance);
    // 10% chance of extra "thinking" time
    const thinkingTime = Math.random() < 0.1 ? Math.floor(Math.random() * 5000) : 0;
    return delay + thinkingTime;
}

// Simulate human typing character by character
async function typeMessage(element, text) {
    element.focus();
    
    for (let i = 0; i < text.length; i++) {
        document.execCommand('insertText', false, text[i]);
        
        // Random delay between keystrokes (50-150ms)
        const typingDelay = 50 + Math.floor(Math.random() * 100);
        await new Promise(resolve => setTimeout(resolve, typingDelay));
        
        // 5% chance of longer pause (simulating thinking)
        if (Math.random() < 0.05) {
            await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        }
    }
    
    element.dispatchEvent(new Event('input', { bubbles: true }));
}

// // Check if within working hours (8 AM - 11 PM)
// function isWorkingHours() {
//     const hour = new Date().getHours();
//     return hour >= 8 && hour <= 23;
// }

// Function to check if last message is from me
function isLastMessageFromMe(lastSender) {
    return lastSender === 'You sent';
}



// Function to send data to Google Sheets
async function sendToGoogleSheet(data) {
    try {
        const response = await fetch(GOOGLE_SHEET_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        // console.log('Data sent to Google Sheet successfully!');
        return true;
    } catch (error) {
        // console.error('Error sending data to Google Sheet:', error);
        return false;
    }
}

// Redirecting to inbox
async function redirectToInbox() {
    if (location.pathname.startsWith("/messages")) {
        // console.log("Yes, this is a messages page");
    } else {
        // console.log("No, this is not a messages page");
        window.location = inbox;
        await new Promise(resolve => setTimeout(resolve, sleep(4000)));
        // console.log('redirect to inbox');
    }

    // Marketplace button
    const spans = document.querySelectorAll('span');

    for (const span of spans) {
        if (span.textContent.trim() === 'Marketplace') {
            const clickable = span.closest('a[role="link"], div[role="button"]');
            if (clickable) {
                // Human-like click delay
                await new Promise(resolve => setTimeout(resolve, humanDelay(300, 800)));
                clickable.click();
                // console.log('Marketplace conversation clicked!');
                await new Promise(resolve => setTimeout(resolve, sleep(2000)));
                break;
            }
        }
    }
}

async function getMarketplaceSection() {
    const headers = document.querySelectorAll('header');
    for (const header of headers) {
        if (header.textContent.includes('Marketplace')) {
            return header.parentElement;
        }
    }
    return null;
}

async function sendReply(msg) {
    const messageBox = document.querySelector('div[role="textbox"][contenteditable="true"].xzsf02u.x1a2a7pz.x1n2onr6.x14wi4xw.x1iyjqo2.x19gmnou.xisnujt.xeuugli.x1odjw0f.notranslate');
    const textToSend = msg || generateMessage();

    if (messageBox) {
        const pTag = messageBox.querySelector('p');
        
        // Simulate clicking into the text box first
        messageBox.click();
        await new Promise(resolve => setTimeout(resolve, humanDelay(300, 800)));
        
        // Focus on the paragraph
        pTag.focus();
        await new Promise(resolve => setTimeout(resolve, humanDelay(200, 500)));
        
        // Type the message like a human
        await typeMessage(pTag, textToSend);
        
        // Wait before clicking send (like reviewing the message)
        await new Promise(resolve => setTimeout(resolve, humanDelay(1000, 3000)));
        
        const sendButton = document.querySelector('svg.xsrhx6k[height="20px"][width="20px"]');
        if (sendButton) {
            sendButton.parentElement.click();
            await new Promise(resolve => setTimeout(resolve, humanDelay(1500, 3000)));
        }
    }
}

// Function to extract phone numbers from conversation
async function extractPhoneNumbers(conversation) {
    const phonePatterns = [
        /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
        /\b\d{3}[-.\s]?\d{4}[-.\s]?\d{3}\b/g,
        /\(\d{3}\)[-.\s]?\d{3}[-.\s]?\d{4}/g,                    // (484) 555-1234
        /\+1[-.\s]?\(\d{3}\)[-.\s]?\d{3}[-.\s]?\d{4}/g,          // +1 (484) 555-1234
        /\+1[-.\s]?\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/g,              // +1 484 555 1234
        /\b\d{10,11}\b/g,
        /\+\d{1,3}[-.\s]?\d{3,4}[-.\s]?\d{3,4}[-.\s]?\d{3,4}/g,
        /\b\d{5}[-.\s]?\d{5}\b/g,
    ];
    
    let phoneNumbers = [];
    
    for (const pattern of phonePatterns) {
        const matches = conversation.match(pattern);
        if (matches) {
            phoneNumbers.push(...matches);
        }
    }
    
    phoneNumbers = [...new Set(phoneNumbers)];
    // console.log('Extracted phone numbers:', phoneNumbers);
    
    return phoneNumbers;
}

async function printMessagesWithSender() {
    const rows = document.querySelectorAll('div[role="row"]');
    let messages = '';
    let lastSender = '';
    
    rows.forEach((row, index) => {
        const senderSpan = row.querySelector('span.html-span.xzpqnlu');
        const sender = senderSpan ? senderSpan.textContent.trim() : '';
        
        const messageDiv = row.querySelector('div[dir="auto"].html-div.xexx8yu.xyri2b.x18d9i69.x1c1uobl.x1gslohp');
        let message = messageDiv ? messageDiv.textContent.trim() : '';
        
        if (message) {
            messages += `[${sender || 'Unknown'}]: ${message}\n`;
            lastSender = sender || 'Unknown';
        }
    });
    return { messages, lastSender };
}

async function dataMaking() {
    let senderName = '';
    let listingTitle = '';
    let itemURL = '';
    let conversationID = '';

    const { messages, lastSender } = await printMessagesWithSender();
    let conversationes = messages;
    // console.log('Conversation messages:\n', conversationes);
    let phone = await extractPhoneNumbers(conversationes);

    const conversationDiv = document.querySelector('div[aria-label^="Conversation titled"]');
    if (conversationDiv) {
        const title = conversationDiv.getAttribute('aria-label').replace('Conversation titled ', '');
        // console.log(title);
        senderName = title.split(' · ')[0];
        listingTitle = title.split(' · ')[1];
        // console.log('Sender Name:', senderName);
        // console.log('Listing Title:', listingTitle);
    }

    const marketplaceItemLink = document.querySelector('a[href*="marketplace/item"]');
    if (marketplaceItemLink) {
        itemURL = marketplaceItemLink.href.split('?')[0];
        // console.log('Marketplace item URL:', itemURL);
    }

    conversationID = location.pathname.split('/t/')[1];
    conversationID = conversationID.replace(/[^0-9]/g, '');
    // console.log('Conversation ID:', conversationID);

    if (listingTitle){
        await sendToGoogleSheet({
            conversationID: conversationID,
            senderName: senderName,
            listingTitle: listingTitle,
            marketplaceItemURL: itemURL,
            phone: phone[0] || '',
            messages: conversationes
        });
    }else{
        // console.log('this is not a marketplace message');
    }

}

async function replyToUnread(retryCount = 0) {
    const MAX_RETRIES = 3;
    // console.log('======================= start =======================');
    await new Promise(resolve => setTimeout(resolve, sleep(4000)));

    let marketplaceSection = await getMarketplaceSection();

    if (!marketplaceSection) {
        // console.log('Marketplace section not found');
        await redirectToInbox();
        await new Promise(resolve => setTimeout(resolve, sleep(2000)));
        marketplaceSection = await getMarketplaceSection();
        
        if (!marketplaceSection) {
            if (retryCount < MAX_RETRIES) {
                // console.log(`Retry ${retryCount + 1}/${MAX_RETRIES}...`);
                return replyToUnread(retryCount + 1);
            } else {
                // console.log('Max retries reached, skipping this iteration...');
                return;
            }
        }
    }

    
    let phone = [];
    let shouldSaveData = true;

    const unreadMsg = marketplaceSection.querySelectorAll('span[data-visualcompletion="ignore"]');
    // console.log('Unread messages in Marketplace:', unreadMsg.length);
    if (unreadMsg.length > 0) {
        await new Promise(resolve => setTimeout(resolve, humanDelay(500, 1500)));
        unreadMsg[0].parentElement.parentElement.parentElement.click();
        // console.log('Unread message clicked!');
        await new Promise(resolve => setTimeout(resolve, humanDelay(500, 1500)));
    }

    async function replyMessage() {
        // Human-like delay before clicking
        const { messages, lastSender } = await printMessagesWithSender();
        let conversationes = messages;
        // console.log('Conversation messages:\n', conversationes);

        const lastMessageFromMe = isLastMessageFromMe(lastSender);
        // console.log('Last sender:', lastSender);
        // console.log('Last message from me:', lastMessageFromMe);

        phone = await extractPhoneNumbers(conversationes);
        // console.log('Phone number in conversation:', phone[0]);

        if (phone.length === 0 && !lastMessageFromMe) {
            await sendReply();
        } else if (phone.length > 0 && !lastMessageFromMe) {
            await sendReply('We have received your message. Our team will get back to you shortly.');
            // console.log('Phone number found, reply sent.');
        } else {
            // console.log('Last message is from me, no reply sent.');
            shouldSaveData = false;
        }
    }

    await replyMessage();

    if (shouldSaveData) {
        await new Promise(resolve => setTimeout(resolve, sleep(100)));
        await dataMaking();
    }

    await new Promise(resolve => setTimeout(resolve, sleep(2000)));
    // console.log('======================= end =======================');
}

async function replyToUnreadLoop() {
    let count = 0;
    while (true) {
        try {
            if(count<100){
                count++;
                await replyToUnread();
            }else{
                count = 0;
                await redirectToInbox();
            }

            // Wait before next iteration
            await new Promise(resolve => setTimeout(resolve, sleep(5000)));
        } catch (error) {
            // console.error('Error in loop:');
            await new Promise(resolve => setTimeout(resolve, sleep(6000)));

            window.location = inbox;
            await new Promise(resolve => setTimeout(resolve, sleep(4000)));
            // console.log('redirect to inbox');
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, sleep(5000)));
        }
    }
}

replyToUnreadLoop();