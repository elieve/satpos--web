"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");
// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();
// Create Express app
const app = express();
// Middleware
app.use(cors({ origin: true }));
app.use(express.json());
// API endpoint to receive messages
app.post('/api/send-message', async (req, res) => {
    try {
        const { name, email, whatsapp, message, timestamp, source } = req.body;
        // Validate required fields
        if (!name || !email || !whatsapp || !message) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }
        // Create message object
        const messageData = {
            name,
            email,
            whatsapp,
            message,
            timestamp: timestamp || admin.firestore.FieldValue.serverTimestamp(),
            source: source || 'website',
            status: 'received',
            read: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };
        // Save to Firestore
        const docRef = await db.collection('messages').add(messageData);
        // Log the message
        console.log('New message received:', {
            id: docRef.id,
            name: messageData.name,
            email: messageData.email
        });
        // Here you can add integrations to actually send the message:
        // 1. WhatsApp Business API
        // 2. Email notification
        // 3. Slack/Discord webhook
        // 4. SMS service
        // For now, we'll simulate successful sending
        await simulateMessageSending(messageData);
        res.json({
            success: true,
            message: 'Message received and processed successfully',
            messageId: docRef.id
        });
    }
    catch (error) {
        console.error('Error processing message:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});
// API endpoint to get messages (for admin dashboard)
app.get('/api/messages', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        // Get total count
        const totalSnapshot = await db.collection('messages').count().get();
        const total = totalSnapshot.data().count;
        // Get paginated messages
        const messagesSnapshot = await db.collection('messages')
            .orderBy('createdAt', 'desc')
            .offset(offset)
            .limit(limit)
            .get();
        const messages = messagesSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
        res.json({
            success: true,
            messages,
            total,
            page,
            totalPages: Math.ceil(total / limit)
        });
    }
    catch (error) {
        console.error('Error reading messages:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to read messages'
        });
    }
});
// API endpoint to mark message as read
app.put('/api/messages/:id/read', async (req, res) => {
    try {
        const messageId = req.params.id;
        await db.collection('messages').doc(messageId).update({
            read: true,
            readAt: admin.firestore.FieldValue.serverTimestamp()
        });
        res.json({
            success: true,
            message: 'Message marked as read'
        });
    }
    catch (error) {
        console.error('Error updating message:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update message'
        });
    }
});
// Serve admin dashboard
app.get('/admin', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>SATPOS - Admin Dashboard</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        </head>
        <body class="bg-gray-100">
            <div class="container mx-auto px-4 py-8">
                <h1 class="text-3xl font-bold text-gray-900 mb-8">
                    <i class="fas fa-envelope mr-3 text-blue-600"></i>
                    SATPOS - Pesan Masuk
                </h1>
                
                <div id="messages-container" class="space-y-4">
                    <div class="text-center py-8">
                        <i class="fas fa-spinner fa-spin text-4xl text-blue-600 mb-4"></i>
                        <p class="text-gray-600">Memuat pesan...</p>
                    </div>
                </div>
                
                <div id="pagination" class="mt-8 flex justify-center"></div>
            </div>
            
            <script>
                let currentPage = 1;
                
                async function loadMessages(page = 1) {
                    try {
                        const response = await fetch(\`/api/messages?page=\${page}&limit=10\`);
                        const data = await response.json();
                        
                        if (data.success) {
                            displayMessages(data.messages);
                            displayPagination(data.page, data.totalPages);
                        }
                    } catch (error) {
                        console.error('Error loading messages:', error);
                    }
                }
                
                function displayMessages(messages) {
                    const container = document.getElementById('messages-container');
                    
                    if (messages.length === 0) {
                        container.innerHTML = \`
                            <div class="text-center py-8">
                                <i class="fas fa-inbox text-4xl text-gray-400 mb-4"></i>
                                <p class="text-gray-600">Belum ada pesan masuk</p>
                            </div>
                        \`;
                        return;
                    }
                    
                    container.innerHTML = messages.map(message => {
                        const timestamp = message.timestamp && message.timestamp.seconds 
                            ? new Date(message.timestamp.seconds * 1000).toLocaleString('id-ID')
                            : new Date().toLocaleString('id-ID');
                            
                        return \`
                            <div class="bg-white rounded-lg shadow-md p-6 \${message.read ? 'opacity-75' : 'border-l-4 border-blue-500'}">
                                <div class="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 class="text-lg font-semibold text-gray-900">\${message.name}</h3>
                                        <p class="text-sm text-gray-600">\${message.email}</p>
                                        <p class="text-sm text-gray-600">WhatsApp: \${message.whatsapp}</p>
                                    </div>
                                    <div class="text-right">
                                        <p class="text-sm text-gray-500">\${timestamp}</p>
                                        \${!message.read ? '<span class="inline-block w-3 h-3 bg-blue-500 rounded-full"></span>' : ''}
                                    </div>
                                </div>
                                <div class="bg-gray-50 rounded-lg p-4">
                                    <p class="text-gray-800 whitespace-pre-wrap">\${message.message}</p>
                                </div>
                                <div class="mt-4 flex space-x-2">
                                    <a href="https://wa.me/\${message.whatsapp}" target="_blank" 
                                       class="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition duration-300">
                                        <i class="fab fa-whatsapp mr-2"></i>Balas via WhatsApp
                                    </a>
                                    <a href="mailto:\${message.email}" 
                                       class="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition duration-300">
                                        <i class="fas fa-envelope mr-2"></i>Balas via Email
                                    </a>
                                    \${!message.read ? \`
                                        <button onclick="markAsRead('\${message.id}')" 
                                                class="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-700 transition duration-300">
                                            <i class="fas fa-check mr-2"></i>Tandai Dibaca
                                        </button>
                                    \` : ''}
                                </div>
                            </div>
                        \`;
                    }).join('');
                }
                
                function displayPagination(currentPage, totalPages) {
                    const container = document.getElementById('pagination');
                    
                    if (totalPages <= 1) {
                        container.innerHTML = '';
                        return;
                    }
                    
                    let paginationHTML = '';
                    
                    for (let i = 1; i <= totalPages; i++) {
                        paginationHTML += \`
                            <button onclick="loadMessages(\${i})" 
                                    class="mx-1 px-4 py-2 rounded-lg \${i === currentPage ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'} transition duration-300">
                                \${i}
                            </button>
                        \`;
                    }
                    
                    container.innerHTML = paginationHTML;
                }
                
                async function markAsRead(messageId) {
                    try {
                        const response = await fetch(\`/api/messages/\${messageId}/read\`, {
                            method: 'PUT'
                        });
                        
                        if (response.ok) {
                            loadMessages(currentPage);
                        }
                    } catch (error) {
                        console.error('Error marking message as read:', error);
                    }
                }
                
                // Load messages on page load
                loadMessages();
                
                // Auto-refresh every 30 seconds
                setInterval(() => loadMessages(currentPage), 30000);
            </script>
        </body>
        </html>
    `);
});
// WhatsApp Business API integration
async function sendWhatsAppMessage(messageData) {
    var _a, _b, _c;
    const WHATSAPP_API_URL = ((_a = functions.config().whatsapp) === null || _a === void 0 ? void 0 : _a.api_url) || 'https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages';
    const ACCESS_TOKEN = ((_b = functions.config().whatsapp) === null || _b === void 0 ? void 0 : _b.access_token) || 'YOUR_ACCESS_TOKEN';
    const RECIPIENT_NUMBER = ((_c = functions.config().whatsapp) === null || _c === void 0 ? void 0 : _c.recipient_number) || '6288991568151';
    const messageText = `*Pesan Baru dari Website SATPOS*\n\n` +
        `*Nama:* ${messageData.name}\n` +
        `*Email:* ${messageData.email}\n` +
        `*WhatsApp:* ${messageData.whatsapp}\n\n` +
        `*Pesan:*\n${messageData.message}\n\n` +
        `_Dikirim dari website SATPOS_`;
    try {
        const response = await fetch(WHATSAPP_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: RECIPIENT_NUMBER,
                type: 'text',
                text: {
                    body: messageText
                }
            })
        });
        if (response.ok) {
            const result = await response.json();
            console.log('WhatsApp message sent successfully:', result);
        }
        else {
            const error = await response.text();
            console.error('Failed to send WhatsApp message:', error);
            throw new Error(`WhatsApp API error: ${response.status}`);
        }
    }
    catch (error) {
        console.error('WhatsApp API error:', error);
        throw error;
    }
}
// Email notification integration
async function sendEmailNotification(messageData) {
    // This would require additional email service setup
    // For now, we'll log the email content
    const emailContent = {
        to: 'bayustiadi@ymail.com',
        subject: 'Pesan Baru dari Website SATPOS',
        html: `
            <h2>Pesan Baru dari Website SATPOS</h2>
            <p><strong>Nama:</strong> ${messageData.name}</p>
            <p><strong>Email:</strong> ${messageData.email}</p>
            <p><strong>WhatsApp:</strong> ${messageData.whatsapp}</p>
            <p><strong>Waktu:</strong> ${new Date().toLocaleString('id-ID')}</p>
            <h3>Pesan:</h3>
            <p>${messageData.message.replace(/\n/g, '<br>')}</p>
        `
    };
    console.log('Email notification would be sent:', emailContent);
}
// Process message sending with multiple channels
async function simulateMessageSending(messageData) {
    var _a, _b;
    try {
        // Try to send via WhatsApp Business API first
        if (((_a = functions.config().whatsapp) === null || _a === void 0 ? void 0 : _a.access_token) &&
            ((_b = functions.config().whatsapp) === null || _b === void 0 ? void 0 : _b.access_token) !== 'YOUR_ACCESS_TOKEN') {
            await sendWhatsAppMessage(messageData);
            console.log('Message sent via WhatsApp Business API');
        }
        else {
            console.log('WhatsApp Business API not configured, skipping WhatsApp send');
        }
        // Send email notification
        await sendEmailNotification(messageData);
        console.log('Message processed successfully:', messageData.name);
    }
    catch (error) {
        console.error('Error processing message:', error);
        // Don't throw error to prevent function failure
        // The message is still saved to Firestore
    }
}
// Export the Express app as a Firebase Function
exports.api = functions.https.onRequest(app);
//# sourceMappingURL=index.js.map