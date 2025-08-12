const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store messages in a JSON file (in production, use a proper database)
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Ensure messages file exists
async function initializeMessagesFile() {
    try {
        await fs.access(MESSAGES_FILE);
    } catch (error) {
        // File doesn't exist, create it
        await fs.writeFile(MESSAGES_FILE, JSON.stringify([], null, 2));
    }
}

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
            id: Date.now().toString(),
            name,
            email,
            whatsapp,
            message,
            timestamp: timestamp || new Date().toISOString(),
            source: source || 'website',
            status: 'received',
            read: false
        };
        
        // Read existing messages
        let messages = [];
        try {
            const data = await fs.readFile(MESSAGES_FILE, 'utf8');
            messages = JSON.parse(data);
        } catch (error) {
            console.log('Creating new messages file');
        }
        
        // Add new message
        messages.unshift(messageData); // Add to beginning of array
        
        // Keep only last 1000 messages to prevent file from growing too large
        if (messages.length > 1000) {
            messages = messages.slice(0, 1000);
        }
        
        // Save messages
        await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
        
        // Log the message (in production, you might want to send to WhatsApp API, email, etc.)
        console.log('New message received:', {
            id: messageData.id,
            name: messageData.name,
            email: messageData.email,
            timestamp: messageData.timestamp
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
            messageId: messageData.id
        });
        
    } catch (error) {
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
        const data = await fs.readFile(MESSAGES_FILE, 'utf8');
        const messages = JSON.parse(data);
        
        // Return messages with pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        
        const paginatedMessages = messages.slice(startIndex, endIndex);
        
        res.json({
            success: true,
            messages: paginatedMessages,
            total: messages.length,
            page,
            totalPages: Math.ceil(messages.length / limit)
        });
        
    } catch (error) {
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
        
        const data = await fs.readFile(MESSAGES_FILE, 'utf8');
        const messages = JSON.parse(data);
        
        const messageIndex = messages.findIndex(msg => msg.id === messageId);
        if (messageIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Message not found'
            });
        }
        
        messages[messageIndex].read = true;
        messages[messageIndex].readAt = new Date().toISOString();
        
        await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
        
        res.json({
            success: true,
            message: 'Message marked as read'
        });
        
    } catch (error) {
        console.error('Error updating message:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update message'
        });
    }
});

// Simulate message sending (replace with actual integrations)
async function simulateMessageSending(messageData) {
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Here you would integrate with:
    
    // 1. WhatsApp Business API
    // await sendWhatsAppMessage(messageData);
    
    // 2. Email notification
    // await sendEmailNotification(messageData);
    
    // 3. Slack/Discord webhook
    // await sendSlackNotification(messageData);
    
    console.log('Message processed:', messageData.name);
}

// Example WhatsApp Business API integration (commented out)
/*
async function sendWhatsAppMessage(messageData) {
    const WHATSAPP_API_URL = 'https://graph.facebook.com/v17.0/YOUR_PHONE_NUMBER_ID/messages';
    const ACCESS_TOKEN = 'YOUR_ACCESS_TOKEN';
    
    const messageText = `*Pesan Baru dari Website SATPOS*\n\n` +
                       `*Nama:* ${messageData.name}\n` +
                       `*Email:* ${messageData.email}\n` +
                       `*WhatsApp:* ${messageData.whatsapp}\n\n` +
                       `*Pesan:*\n${messageData.message}`;
    
    try {
        const response = await fetch(WHATSAPP_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: '6288991568151', // Your WhatsApp number
                type: 'text',
                text: {
                    body: messageText
                }
            })
        });
        
        if (response.ok) {
            console.log('WhatsApp message sent successfully');
        } else {
            console.error('Failed to send WhatsApp message');
        }
    } catch (error) {
        console.error('WhatsApp API error:', error);
    }
}
*/

// Example email notification integration (commented out)
/*
const nodemailer = require('nodemailer');

async function sendEmailNotification(messageData) {
    const transporter = nodemailer.createTransporter({
        service: 'gmail', // or your email service
        auth: {
            user: 'your-email@gmail.com',
            pass: 'your-app-password'
        }
    });
    
    const mailOptions = {
        from: 'your-email@gmail.com',
        to: 'bayustiadi@ymail.com',
        subject: 'Pesan Baru dari Website SATPOS',
        html: `
            <h2>Pesan Baru dari Website SATPOS</h2>
            <p><strong>Nama:</strong> ${messageData.name}</p>
            <p><strong>Email:</strong> ${messageData.email}</p>
            <p><strong>WhatsApp:</strong> ${messageData.whatsapp}</p>
            <p><strong>Waktu:</strong> ${new Date(messageData.timestamp).toLocaleString('id-ID')}</p>
            <h3>Pesan:</h3>
            <p>${messageData.message.replace(/\n/g, '<br>')}</p>
        `
    };
    
    try {
        await transporter.sendMail(mailOptions);
        console.log('Email notification sent successfully');
    } catch (error) {
        console.error('Email sending error:', error);
    }
}
*/

// Serve admin dashboard (simple HTML page to view messages)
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
                    
                    container.innerHTML = messages.map(message => \`
                        <div class="bg-white rounded-lg shadow-md p-6 \${message.read ? 'opacity-75' : 'border-l-4 border-blue-500'}">
                            <div class="flex justify-between items-start mb-4">
                                <div>
                                    <h3 class="text-lg font-semibold text-gray-900">\${message.name}</h3>
                                    <p class="text-sm text-gray-600">\${message.email}</p>
                                    <p class="text-sm text-gray-600">WhatsApp: \${message.whatsapp}</p>
                                </div>
                                <div class="text-right">
                                    <p class="text-sm text-gray-500">\${new Date(message.timestamp).toLocaleString('id-ID')}</p>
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
                    \`).join('');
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

// Initialize messages file and start server
initializeMessagesFile().then(() => {
    app.listen(PORT, () => {
        console.log(`SATPOS Server running on http://localhost:${PORT}`);
        console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
    });
});
