// Main JavaScript for SATPOS Landing Page

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            
            // Toggle icon
            const icon = mobileMenuBtn.querySelector('i');
            if (mobileMenu.classList.contains('hidden')) {
                icon.className = 'fas fa-bars text-xl';
            } else {
                icon.className = 'fas fa-times text-xl';
            }
        });
    }

    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80; // Account for fixed navbar
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                    mobileMenu.classList.add('hidden');
                    const icon = mobileMenuBtn.querySelector('i');
                    icon.className = 'fas fa-bars text-xl';
                }
            }
        });
    });

    // Download buttons functionality
    const downloadButtons = document.querySelectorAll('button');
    downloadButtons.forEach(button => {
        const buttonText = button.textContent.toLowerCase();
        if (buttonText.includes('download') || button.classList.contains('download-btn')) {
            button.addEventListener('click', function() {
                const text = this.textContent.toLowerCase();
                
                if (text.includes('.exe') || text.includes('desktop')) {
                    handleDesktopDownload();
                } else if (text.includes('.apk') || text.includes('monitor')) {
                    handleMobileDownload();
                } else {
                    // Generic download - show options
                    showDownloadModal();
                }
            });
        }
    });

    // Contact form submission
    const contactForm = document.querySelector('#contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactForm(this);
        });
    }

    // Pricing buttons
    const pricingButtons = document.querySelectorAll('#pricing button');
    pricingButtons.forEach(button => {
        button.addEventListener('click', function() {
            const planName = this.closest('.rounded-2xl').querySelector('h3').textContent;
            handlePricingSelection(planName);
        });
    });

    // Navbar background on scroll
    const navbar = document.querySelector('nav');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('bg-white/95', 'backdrop-blur-sm');
        } else {
            navbar.classList.remove('bg-white/95', 'backdrop-blur-sm');
        }
    });

    // Counter animation for stats (if any)
    const counters = document.querySelectorAll('[data-count]');
    const observerOptions = {
        threshold: 0.7
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    counters.forEach(counter => {
        observer.observe(counter);
    });

    // Initialize donasi functionality
    initializeDonasi();
});

// Download handlers
function handleDesktopDownload() {
    // Show loading state
    showNotification('Mempersiapkan download SATPOS Desktop...', 'info');
    
    // Direct download from src/exe folder
    const downloadUrl = '/src/exe/SATPOS-Desktop-v3.5.1.exe';
    
    // Check if file exists first
    fetch(downloadUrl, { method: 'HEAD' })
        .then(response => {
            if (response.ok) {
                // File exists, proceed with download
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = 'SATPOS-Desktop-v3.5.1.exe';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                
                showNotification('Download SATPOS Desktop dimulai!', 'success');
                trackEvent('download', 'desktop', 'SATPOS-Desktop-v3.5.1.exe');
            } else {
                // File not found
                showNotification('File SATPOS Desktop akan segera tersedia untuk download.', 'info');
                trackEvent('download', 'desktop_not_available');
            }
        })
        .catch(() => {
            // Fallback - try direct download anyway
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = 'SATPOS-Desktop-v3.5.1.exe';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            showNotification('Download SATPOS Desktop dimulai!', 'success');
            trackEvent('download', 'desktop', 'SATPOS-Desktop-v3.5.1.exe');
        });
}

function handleMobileDownload() {
    // Show loading state
    showNotification('Mempersiapkan download SATPOS Monitor...', 'info');
    
    // Direct download from src/apk folder
    const downloadUrl = '/src/apk/SATPOS-Monitor-v3.5.1.apk';
    
    // Check if file exists first
    fetch(downloadUrl, { method: 'HEAD' })
        .then(response => {
            if (response.ok) {
                // File exists, proceed with download
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = 'SATPOS-Monitor-v3.5.1.apk';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                
                showNotification('Download SATPOS Monitor dimulai!', 'success');
                trackEvent('download', 'mobile', 'SATPOS-Monitor-v3.5.1.apk');
            } else {
                // File not found
                showNotification('File SATPOS Monitor akan segera tersedia untuk download.', 'info');
                trackEvent('download', 'mobile_not_available');
            }
        })
        .catch(() => {
            // Fallback - try direct download anyway
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = 'SATPOS-Monitor-v3.5.1.apk';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            showNotification('Download SATPOS Monitor dimulai!', 'success');
            trackEvent('download', 'mobile', 'SATPOS-Monitor-v3.5.1.apk');
        });
}

function showDownloadModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 class="text-2xl font-bold text-gray-900 mb-6 text-center">Pilih Platform</h3>
            <div class="space-y-4">
                <button onclick="handleDesktopDownload(); this.closest('.fixed').remove();" 
                        class="w-full bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition duration-300 flex items-center justify-center">
                    <i class="fas fa-desktop text-2xl mr-4"></i>
                    <div class="text-left">
                        <div class="font-semibold">SATPOS Desktop</div>
                        <div class="text-sm text-blue-100">Windows 10/11 | 50MB</div>
                    </div>
                </button>
                <button onclick="handleMobileDownload(); this.closest('.fixed').remove();" 
                        class="w-full bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition duration-300 flex items-center justify-center">
                    <i class="fas fa-mobile-alt text-2xl mr-4"></i>
                    <div class="text-left">
                        <div class="font-semibold">SATPOS Monitor</div>
                        <div class="text-sm text-green-100">Android 7.0+ | 15MB</div>
                    </div>
                </button>
            </div>
            <button onclick="this.closest('.fixed').remove()" 
                    class="w-full mt-4 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition duration-300">
                Batal
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Contact form handler with multiple sending options
function handleContactForm(form) {
    const formData = new FormData(form);
    const data = {
        name: form.querySelector('input[type="text"]').value,
        email: form.querySelector('input[type="email"]').value,
        whatsapp: form.querySelector('input[type="tel"]').value,
        message: form.querySelector('textarea').value
    };
    
    // Validate form
    if (!data.name || !data.email || !data.whatsapp || !data.message) {
        showNotification('Mohon lengkapi semua field', 'error');
        return;
    }
    
    // Format WhatsApp number
    const formattedWhatsApp = formatWhatsAppNumber(data.whatsapp);
    if (!formattedWhatsApp) {
        showNotification('Format nomor WhatsApp tidak valid', 'error');
        return;
    }
    
    // Show sending options modal
    showSendingOptionsModal(data, formattedWhatsApp, form);
}

// Show modal with different sending options
function showSendingOptionsModal(data, formattedWhatsApp, form) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 class="text-2xl font-bold text-gray-900 mb-6 text-center">Pilih Metode Pengiriman</h3>
            <div class="space-y-4">
                <button onclick="sendViaWhatsApp(${JSON.stringify(data).replace(/"/g, '&quot;')}, '${formattedWhatsApp}', this.closest('.fixed')); resetContactForm()" 
                        class="w-full bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition duration-300 flex items-center">
                    <i class="fab fa-whatsapp text-2xl mr-4"></i>
                    <div class="text-left">
                        <div class="font-semibold">WhatsApp</div>
                        <div class="text-sm text-green-100">Buka WhatsApp dengan pesan siap kirim</div>
                    </div>
                </button>
                
                <button onclick="sendViaEmail(${JSON.stringify(data).replace(/"/g, '&quot;')}, this.closest('.fixed')); resetContactForm()" 
                        class="w-full bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition duration-300 flex items-center">
                    <i class="fas fa-envelope text-2xl mr-4"></i>
                    <div class="text-left">
                        <div class="font-semibold">Email</div>
                        <div class="text-sm text-blue-100">Kirim via email client Anda</div>
                    </div>
                </button>
                
                <button onclick="sendDirectMessage(${JSON.stringify(data).replace(/"/g, '&quot;')}, '${formattedWhatsApp}', this.closest('.fixed')); resetContactForm()" 
                        class="w-full bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition duration-300 flex items-center">
                    <i class="fas fa-paper-plane text-2xl mr-4"></i>
                    <div class="text-left">
                        <div class="font-semibold">Kirim Langsung</div>
                        <div class="text-sm text-purple-100">Kirim langsung ke server (Beta)</div>
                    </div>
                </button>
            </div>
            <button onclick="this.closest('.fixed').remove()" 
                    class="w-full mt-4 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition duration-300">
                Batal
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Send via WhatsApp (existing method)
function sendViaWhatsApp(data, formattedWhatsApp, modal) {
    // Create WhatsApp message
    const whatsappMessage = `*Pesan dari Website SATPOS*\n\n` +
                           `*Nama:* ${data.name}\n` +
                           `*Email:* ${data.email}\n` +
                           `*WhatsApp:* wa.me/${formattedWhatsApp}\n\n` +
                           `*Pesan:*\n${data.message}\n\n` +
                           `_Dikirim dari website SATPOS_`;
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappURL = `https://wa.me/6288991568151?text=${encodedMessage}`;
    
    // Open WhatsApp
    window.open(whatsappURL, '_blank');
    
    // Show success message
    showNotification('Membuka WhatsApp dengan pesan siap kirim...', 'success');
    
    // Close modal
    modal.remove();
    
    // Track event
    trackEvent('contact', 'whatsapp_redirect', data.email);
}

// Send via Email
function sendViaEmail(data, modal) {
    const subject = encodeURIComponent('Pesan dari Website SATPOS');
    const body = encodeURIComponent(
        `Pesan dari Website SATPOS\n\n` +
        `Nama: ${data.name}\n` +
        `Email: ${data.email}\n` +
        `WhatsApp: ${data.whatsapp}\n\n` +
        `Pesan:\n${data.message}\n\n` +
        `Dikirim dari website SATPOS`
    );
    
    const emailURL = `mailto:bayustiadi@ymail.com?subject=${subject}&body=${body}`;
    
    // Open email client
    window.location.href = emailURL;
    
    // Show success message
    showNotification('Membuka email client dengan pesan siap kirim...', 'success');
    
    // Close modal
    modal.remove();
    
    // Track event
    trackEvent('contact', 'email_redirect', data.email);
}

// Send direct message (server-side integration)
async function sendDirectMessage(data, formattedWhatsApp, modal) {
    try {
        // Show loading state
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50';
        loadingDiv.innerHTML = `
            <div class="bg-white rounded-2xl p-8 text-center">
                <i class="fas fa-spinner fa-spin text-4xl text-blue-600 mb-4"></i>
                <h3 class="text-xl font-bold text-gray-900 mb-2">Mengirim Pesan...</h3>
                <p class="text-gray-600">Mohon tunggu sebentar</p>
            </div>
        `;
        document.body.appendChild(loadingDiv);
        
        // Prepare message data
        const messageData = {
            name: data.name,
            email: data.email,
            whatsapp: formattedWhatsApp,
            message: data.message,
            timestamp: new Date().toISOString(),
            source: 'website'
        };
        
        // Send via Firebase Functions API
        const response = await fetch('/api/send-message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(messageData)
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Pesan berhasil dikirim langsung!', 'success');
            trackEvent('contact', 'direct_send_success', data.email);
        } else {
            throw new Error('Server error');
        }
        
    } catch (error) {
        console.error('Direct send failed:', error);
        
        // Fallback to WhatsApp
        showNotification('Pengiriman langsung gagal, menggunakan WhatsApp...', 'warning');
        setTimeout(() => {
            sendViaWhatsApp(data, formattedWhatsApp, modal);
        }, 1000);
        
        trackEvent('contact', 'direct_send_failed', data.email);
    } finally {
        // Remove loading screen
        const loadingDiv = document.querySelector('.fixed.inset-0.bg-black.bg-opacity-75');
        if (loadingDiv) {
            loadingDiv.remove();
        }
        
        // Close modal
        modal.remove();
    }
}

// Reset contact form
function resetContactForm() {
    const contactForm = document.querySelector('#contact-form');
    if (contactForm) {
        contactForm.reset();
        
        // Reset button state
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Kirim Pesan';
            submitBtn.disabled = false;
        }
    }
}

// Format WhatsApp number function
function formatWhatsAppNumber(phoneNumber) {
    // Remove all non-digit characters
    let cleanNumber = phoneNumber.replace(/\D/g, '');
    
    // Handle different Indonesian phone number formats
    if (cleanNumber.startsWith('08')) {
        // Convert 08xxxxxxxxx to 628xxxxxxxxx
        cleanNumber = '62' + cleanNumber.substring(1);
    } else if (cleanNumber.startsWith('8')) {
        // Convert 8xxxxxxxxx to 628xxxxxxxxx
        cleanNumber = '62' + cleanNumber;
    } else if (cleanNumber.startsWith('628')) {
        // Already in correct format
        cleanNumber = cleanNumber;
    } else if (cleanNumber.startsWith('62')) {
        // Check if it's 62 followed by 8
        if (cleanNumber.substring(2, 3) === '8') {
            cleanNumber = cleanNumber;
        } else {
            return null; // Invalid format
        }
    } else {
        return null; // Invalid format
    }
    
    // Validate length (Indonesian mobile numbers should be 10-13 digits after country code)
    if (cleanNumber.length < 12 || cleanNumber.length > 15) {
        return null;
    }
    
    return cleanNumber;
}

// Pricing selection handler
function handlePricingSelection(planName) {
    if (planName.toLowerCase() === 'gratis') {
        showDownloadModal();
    } else if (planName.toLowerCase() === 'pro') {
        showNotification('Mengarahkan ke halaman pembayaran...', 'info');
        // In real implementation, redirect to payment page
        setTimeout(() => {
            trackEvent('pricing', 'pro_selected');
        }, 1000);
    } else if (planName.toLowerCase() === 'enterprise') {
        showNotification('Mengarahkan ke kontak sales...', 'info');
        // Scroll to contact section
        setTimeout(() => {
            document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
            trackEvent('pricing', 'enterprise_selected');
        }, 1000);
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm transform translate-x-full transition-transform duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        type === 'warning' ? 'bg-yellow-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                type === 'warning' ? 'fa-exclamation-triangle' :
                'fa-info-circle'
            } mr-3"></i>
            <span class="flex-1">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-3 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

// Counter animation
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString('id-ID');
    }, 16);
}

// Analytics tracking (placeholder)
function trackEvent(category, action, label = '') {
    // In real implementation, this would send to Google Analytics, etc.
    console.log('Event tracked:', { category, action, label });
    
    // Example: gtag('event', action, { event_category: category, event_label: label });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add some interactive features
window.addEventListener('load', function() {
    // Add loading animation completion
    document.body.classList.add('loaded');
    
    // Initialize any additional features
    initializeFeatures();
});

function initializeFeatures() {
    // Add hover effects to cards
    const cards = document.querySelectorAll('.card-hover, [class*="hover:shadow"]');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Add parallax effect to hero section (subtle)
    const hero = document.querySelector('#home');
    if (hero) {
        window.addEventListener('scroll', debounce(function() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        }, 10));
    }
}

// Donasi functionality
function initializeDonasi() {
    const copyAccountBtn = document.getElementById('copy-account-btn');
    const openFacebookBtn = document.getElementById('open-facebook-btn');
    const statusMessage = document.getElementById('status-message');
    
    if (copyAccountBtn) {
        copyAccountBtn.addEventListener('click', function() {
            copyAccountNumber();
        });
    }
    
    if (openFacebookBtn) {
        openFacebookBtn.addEventListener('click', function() {
            openFacebookLink();
        });
    }
}

function copyAccountNumber() {
    const accountNumber = '1067 0101 0795 505';
    const statusMessage = document.getElementById('status-message');
    
    try {
        // Try using the modern clipboard API
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(accountNumber).then(() => {
                showStatusMessage('✅ Nomor rekening berhasil di copy!', 'success');
            }).catch(() => {
                // Fallback to older method
                fallbackCopyTextToClipboard(accountNumber);
            });
        } else {
            // Fallback for older browsers
            fallbackCopyTextToClipboard(accountNumber);
        }
    } catch (error) {
        showStatusMessage('❌ Copy failed: ' + error.message, 'error');
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showStatusMessage('✅ Nomor rekening berhasil di copy!', 'success');
        } else {
            showStatusMessage('❌ Copy failed', 'error');
        }
    } catch (err) {
        showStatusMessage('❌ Copy failed: ' + err.message, 'error');
    }
    
    document.body.removeChild(textArea);
}

function openFacebookLink() {
    const url = 'https://www.facebook.com/bayu.satrio.897971';
    
    try {
        // Open in new tab/window
        const newWindow = window.open(url, '_blank');
        
        if (newWindow) {
            showStatusMessage('📘 Neural link established to Facebook!', 'success');
            // Track the event
            trackEvent('donasi', 'facebook_opened', url);
        } else {
            // Fallback if popup blocked
            window.location.href = url;
            showStatusMessage('📘 Backup protocol: Browser launched!', 'info');
        }
    } catch (error) {
        showStatusMessage('❌ Neural link failed: ' + error.message, 'error');
    }
}

function showStatusMessage(message, type = 'success') {
    const statusMessage = document.getElementById('status-message');
    
    if (statusMessage) {
        statusMessage.innerHTML = message;
        statusMessage.className = `text-center font-bold py-2 min-h-[2rem] flex items-center justify-center ${
            type === 'success' ? 'text-green-400' :
            type === 'error' ? 'text-red-400' :
            type === 'info' ? 'text-cyan-400' :
            'text-green-400'
        }`;
        
        // Clear message after 3 seconds
        setTimeout(() => {
            statusMessage.innerHTML = '';
            statusMessage.className = 'text-center text-green-400 font-bold py-2 min-h-[2rem] flex items-center justify-center';
        }, 3000);
    }
    
    // Also show main notification
    showNotification(message, type);
}

// Export functions for global access
window.SATPOS = {
    showNotification,
    handleDesktopDownload,
    handleMobileDownload,
    showDownloadModal,
    trackEvent,
    copyAccountNumber,
    openFacebookLink,
    initializeDonasi
};
