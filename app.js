// Smart Medication Assistant - JavaScript Implementation

// Application state
let currentView = 'dashboard';
let isVoiceActive = false;
let medicationData = {
    medications: [
        {
            id: 1,
            name: "أسبرين",
            dosage: "100mg",
            times: ["08:00", "20:00"],
            color: "white",
            shape: "round",
            instructions: "مع الطعام"
        },
        {
            id: 2,
            name: "ميتفورمين",
            dosage: "500mg",
            times: ["08:00", "14:00", "20:00"],
            color: "blue",
            shape: "oval",
            instructions: "قبل الطعام بنصف ساعة"
        },
        {
            id: 3,
            name: "أملوديبين",
            dosage: "5mg",
            times: ["08:00"],
            color: "red",
            shape: "round",
            instructions: "في نفس الوقت يومياً"
        },
        {
            id: 4,
            name: "أتورفاستاتين",
            dosage: "20mg",
            times: ["20:00"],
            color: "yellow",
            shape: "oval",
            instructions: "مع العشاء"
        }
    ],
    patient: {
        name: "أحمد محمد",
        age: 72,
        conditions: ["السكري من النوع الثاني", "ضغط الدم المرتفع", "الكوليسترول"],
        emergency_contact: {
            name: "فاطمة أحمد",
            relation: "ابنة",
            phone: "+966501234567"
        }
    },
    adherence_data: {
        today: { taken: 3, total: 6, percentage: 50 },
        week: { taken: 18, total: 42, percentage: 85 },
        month: { taken: 72, total: 84, percentage: 86 }
    }
};

// Voice commands and responses
const voiceCommands = {
    "ما هو دوائي التالي؟": "الدواء التالي هو ميتفورمين 500 ملليغرام في الساعة الثانية ظهراً. قبل الطعام بنصف ساعة.",
    "هل أخذت دوائي؟": "لقد أخذت 3 من 6 جرعات اليوم. الجرعة التالية في خلال 15 دقيقة.",
    "اتصل بابنتي": "جاري الاتصال بفاطمة أحمد على الرقم +966501234567...",
    "عرض جدول الأدوية": "عرض جدول أدوية اليوم. لديك 6 جرعات مجدولة.",
    "تنبيه طوارئ": "تم إرسال تنبيه طوارئ لجهات الاتصال المحفوظة وخدمات الطوارئ.",
    "كم الساعة؟": `الساعة الآن ${new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}`
};

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupNavigation();
    updateClock();
    setInterval(updateClock, 1000);
    updateNextMedicationCountdown();
    setInterval(updateNextMedicationCountdown, 60000);
    
    // Simulate a medication reminder after 5 seconds for demo purposes
    setTimeout(() => {
        showMedicationReminder();
    }, 5000);
    
    console.log('دوائي الذكي - تم تحميل التطبيق بنجاح');
}

// Navigation functionality
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetView = this.getAttribute('data-view');
            switchView(targetView);
        });
    });
}

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Show target view
    document.getElementById(viewName).classList.add('active');
    
    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-view="${viewName}"]`).classList.add('active');
    
    currentView = viewName;
    
    // Load view-specific content
    if (viewName === 'family') {
        updateFamilyDashboard();
    }
}

// Clock functionality
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('ar-SA', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
    
    const clockElement = document.getElementById('currentTime');
    if (clockElement) {
        clockElement.textContent = timeString;
    }
}

// Medication countdown
function updateNextMedicationCountdown() {
    const countdownElement = document.getElementById('nextMedCountdown');
    if (!countdownElement) return;
    
    const now = new Date();
    const nextMedTime = new Date();
    nextMedTime.setHours(14, 0, 0, 0); // 2:00 PM
    
    if (nextMedTime <= now) {
        nextMedTime.setDate(nextMedTime.getDate() + 1);
    }
    
    const timeDiff = nextMedTime - now;
    const minutes = Math.floor(timeDiff / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    let countdownText;
    if (hours > 0) {
        countdownText = `في خلال ${hours} ساعة و ${remainingMinutes} دقيقة`;
    } else {
        countdownText = `في خلال ${remainingMinutes} دقيقة`;
    }
    
    countdownElement.textContent = countdownText;
}

// Voice functionality
function activateVoice() {
    toggleVoice();
}

function toggleVoice() {
    const voiceBtn = document.getElementById('voiceBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceAnimation = document.getElementById('voiceAnimation');
    
    if (!isVoiceActive) {
        isVoiceActive = true;
        voiceBtn.textContent = '🎤 جاري الاستماع...';
        voiceBtn.style.background = 'var(--color-error)';
        if (voiceStatus) voiceStatus.textContent = 'جاري الاستماع... تحدث الآن';
        if (voiceAnimation) voiceAnimation.style.display = 'flex';
        
        // Simulate voice recognition after 3 seconds
        setTimeout(() => {
            stopVoice();
            const commands = Object.keys(voiceCommands);
            const randomCommand = commands[Math.floor(Math.random() * commands.length)];
            simulateVoiceCommand(randomCommand);
        }, 3000);
    } else {
        stopVoice();
    }
}

function stopVoice() {
    isVoiceActive = false;
    const voiceBtn = document.getElementById('voiceBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceAnimation = document.getElementById('voiceAnimation');
    
    if (voiceBtn) {
        voiceBtn.textContent = '🎤 اضغط للتحدث';
        voiceBtn.style.background = 'var(--color-bg-3)';
    }
    if (voiceStatus) voiceStatus.textContent = 'اضغط الزر وقل أمرك بالعربية';
    if (voiceAnimation) voiceAnimation.style.display = 'none';
}

function simulateVoiceCommand(command) {
    const voiceResponse = document.getElementById('voiceResponse');
    const voiceText = document.getElementById('voiceText');
    
    if (voiceText) {
        voiceText.textContent = `سمعت: "${command}"`;
    }
    
    if (voiceResponse) {
        voiceResponse.style.display = 'flex';
        voiceResponse.textContent = 'جاري المعالجة...';
        
        setTimeout(() => {
            const response = voiceCommands[command] || "عذراً، لم أفهم الأمر. يرجى المحاولة مرة أخرى.";
            voiceResponse.textContent = response;
            
            // Simulate text-to-speech
            setTimeout(() => {
                speakResponse(response);
            }, 500);
            
            // Handle specific commands
            if (command === "عرض جدول الأدوية") {
                setTimeout(() => switchView('schedule'), 2000);
            } else if (command === "اتصل بابنتي") {
                setTimeout(() => callContact(), 1000);
            } else if (command === "تنبيه طوارئ") {
                setTimeout(() => handleEmergency(), 1000);
            }
        }, 1500);
    }
}

function speakResponse(text) {
    // Simulate text-to-speech with visual feedback
    const voiceAnimation = document.getElementById('voiceAnimation');
    if (voiceAnimation) {
        voiceAnimation.style.display = 'flex';
        setTimeout(() => {
            voiceAnimation.style.display = 'none';
        }, 3000);
    }
    console.log(`🔊 النطق: ${text}`);
}

// Medication reminder modal
function showMedicationReminder() {
    const modal = document.getElementById('reminderModal');
    if (modal) {
        modal.classList.remove('hidden');
        playReminderSound();
    }
}

function hideMedicationReminder() {
    const modal = document.getElementById('reminderModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function markTaken() {
    hideMedicationReminder();
    updateAdherenceData(true);
    showToast('تم تسجيل أخذ الدواء بنجاح ✓', 'success');
    
    // Update family dashboard
    notifyFamily('تم أخذ دواء ميتفورمين في الوقت المحدد');
}

function snoozeReminder() {
    hideMedicationReminder();
    showToast('تم تأجيل التذكير لمدة 10 دقائق', 'info');
    
    // Show reminder again after 10 minutes (simulated as 10 seconds for demo)
    setTimeout(() => {
        showMedicationReminder();
    }, 10000);
}

function skipMedication() {
    hideMedicationReminder();
    updateAdherenceData(false);
    showToast('تم تسجيل تخطي الجرعة', 'warning');
    
    // Notify family of missed medication
    notifyFamily('تم تخطي جرعة ميتفورمين', 'warning');
}

function updateAdherenceData(taken) {
    if (taken) {
        medicationData.adherence_data.today.taken++;
    }
    
    // Update progress display
    const percentage = Math.round((medicationData.adherence_data.today.taken / medicationData.adherence_data.today.total) * 100);
    medicationData.adherence_data.today.percentage = percentage;
    
    // Update UI
    updateProgressCircles();
}

function updateProgressCircles() {
    const circles = document.querySelectorAll('.circle[data-percentage]');
    circles.forEach(circle => {
        const percentage = medicationData.adherence_data.today.percentage;
        circle.style.background = `conic-gradient(var(--color-primary) 0deg, var(--color-primary) ${percentage * 3.6}deg, var(--color-secondary) ${percentage * 3.6}deg)`;
        const percentageText = circle.querySelector('.percentage');
        if (percentageText) {
            percentageText.textContent = `${percentage}%`;
        }
    });
}

// Smart dispenser functionality
function testDispense() {
    showToast('جاري اختبار الموزع الذكي...', 'info');
    
    setTimeout(() => {
        animateDispense();
        showToast('تم صرف الأدوية بنجاح ✓', 'success');
        logDispenseActivity('اختبار الصرف', 'نجح');
    }, 2000);
}

function animateDispense() {
    const compartments = document.querySelectorAll('.compartment');
    compartments.forEach((compartment, index) => {
        setTimeout(() => {
            compartment.style.transform = 'scale(1.1)';
            compartment.style.background = 'var(--color-bg-3)';
            
            setTimeout(() => {
                compartment.style.transform = 'scale(1)';
                compartment.style.background = 'var(--color-background)';
            }, 500);
        }, index * 200);
    });
}

function refillReminder() {
    showToast('تم إرسال تذكير إعادة التعبئة للأسرة', 'info');
    notifyFamily('تحتاج بعض الأدوية لإعادة التعبئة', 'warning');
}

function logDispenseActivity(action, status) {
    const log = document.querySelector('.dispense-log');
    if (log) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
        
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.innerHTML = `
            <span class="time">${timeString}</span>
            <span class="action">${action}</span>
            <span class="status success">✓</span>
        `;
        
        log.appendChild(logEntry);
    }
}

// Family dashboard functionality
function updateFamilyDashboard() {
    updateAdherenceCircles();
    updateAlerts();
}

function updateAdherenceCircles() {
    const todayCircle = document.querySelector('.adherence-summary .summary-card:nth-child(1) .adherence-circle');
    const weekCircle = document.querySelector('.adherence-summary .summary-card:nth-child(2) .adherence-circle');
    const monthCircle = document.querySelector('.adherence-summary .summary-card:nth-child(3) .adherence-circle');
    
    if (todayCircle) {
        const todayPercentage = medicationData.adherence_data.today.percentage;
        todayCircle.style.background = `conic-gradient(var(--color-primary) 0deg, var(--color-primary) ${todayPercentage * 3.6}deg, var(--color-secondary) ${todayPercentage * 3.6}deg)`;
        todayCircle.textContent = `${todayPercentage}%`;
    }
    
    if (weekCircle) {
        const weekPercentage = medicationData.adherence_data.week.percentage;
        weekCircle.style.background = `conic-gradient(var(--color-primary) 0deg, var(--color-primary) ${weekPercentage * 3.6}deg, var(--color-secondary) ${weekPercentage * 3.6}deg)`;
        weekCircle.textContent = `${weekPercentage}%`;
    }
    
    if (monthCircle) {
        const monthPercentage = medicationData.adherence_data.month.percentage;
        monthCircle.style.background = `conic-gradient(var(--color-primary) 0deg, var(--color-primary) ${monthPercentage * 3.6}deg, var(--color-secondary) ${monthPercentage * 3.6}deg)`;
        monthCircle.textContent = `${monthPercentage}%`;
    }
}

function updateAlerts() {
    // This would typically fetch real-time alerts
    console.log('تحديث التنبيهات في لوحة الأسرة');
}

function generateReport() {
    showToast('جاري إنشاء التقرير الأسبوعي...', 'info');
    
    setTimeout(() => {
        const report = {
            period: 'أسبوعي',
            adherence: medicationData.adherence_data.week.percentage,
            taken: medicationData.adherence_data.week.taken,
            total: medicationData.adherence_data.week.total,
            recommendations: [
                'الالتزام جيد بشكل عام',
                'يُنصح بتذكير إضافي للجرعة المسائية',
                'مراجعة الطبيب الشهر القادم'
            ]
        };
        
        console.log('تقرير أسبوعي:', report);
        showToast('تم إنشاء التقرير وإرساله للطبيب ✓', 'success');
    }, 2000);
}

function sendMessage() {
    showToast('تم إرسال رسالة تشجيع للمريض ✓', 'success');
}

function notifyFamily(message, type = 'info') {
    console.log(`إشعار للأسرة: ${message}`);
    
    // Add to alerts section if on family view
    if (currentView === 'family') {
        addAlert(message, type);
    }
}

function addAlert(message, type) {
    const alertsSection = document.querySelector('.alerts-section');
    if (alertsSection) {
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item ${type}`;
        
        const icon = type === 'warning' ? '⚠️' : 'ℹ️';
        const now = new Date();
        const timeString = now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
        
        alertItem.innerHTML = `
            <span class="alert-icon">${icon}</span>
            <div class="alert-content">
                <p>${message}</p>
                <small>منذ دقيقة واحدة</small>
            </div>
        `;
        
        alertsSection.insertBefore(alertItem, alertsSection.children[1]);
    }
}

// Contact and emergency functionality
function callContact() {
    const contact = medicationData.patient.emergency_contact;
    showToast(`جاري الاتصال بـ ${contact.name}...`, 'info');
    
    setTimeout(() => {
        showToast(`تم الاتصال بـ ${contact.name} بنجاح`, 'success');
    }, 3000);
}

function handleEmergency() {
    showToast('🚨 تم إرسال تنبيه الطوارئ!', 'error');
    
    // Simulate emergency actions
    setTimeout(() => {
        showToast('تم إشعار الأسرة وخدمات الطوارئ', 'info');
        notifyFamily('تم تفعيل تنبيه الطوارئ', 'warning');
    }, 1000);
    
    // Change emergency button appearance temporarily
    const emergencyBtn = document.querySelector('.emergency-btn');
    if (emergencyBtn) {
        emergencyBtn.style.background = 'var(--color-success)';
        emergencyBtn.textContent = '✓ تم الإرسال';
        
        setTimeout(() => {
            emergencyBtn.style.background = 'var(--color-error)';
            emergencyBtn.textContent = '🚨 طوارئ';
        }, 5000);
    }
}

// Audio functionality
function playReminderSound() {
    const audio = document.getElementById('reminderSound');
    if (audio) {
        audio.play().catch(e => {
            console.log('لا يمكن تشغيل الصوت:', e);
        });
    }
    
    // Visual indication of sound
    console.log('🔔 تشغيل تنبيه صوتي');
}

// Utility functions
function showToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--color-surface);
        color: var(--color-text);
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        border-left: 4px solid var(--color-${type === 'error' ? 'error' : (type === 'success' ? 'success' : (type === 'warning' ? 'warning' : 'info'))});
        z-index: 1001;
        max-width: 400px;
        font-size: 16px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after delay
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 4000);
}

// Click outside modal to close
document.addEventListener('click', function(e) {
    const modal = document.getElementById('reminderModal');
    if (modal && e.target === modal) {
        hideMedicationReminder();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideMedicationReminder();
        stopVoice();
    }
    
    // Number keys for quick navigation
    const viewKeys = {
        '1': 'dashboard',
        '2': 'schedule', 
        '3': 'voice',
        '4': 'dispenser',
        '5': 'family'
    };
    
    if (viewKeys[e.key]) {
        switchView(viewKeys[e.key]);
    }
});

// Simulate medication schedule updates
setInterval(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Check for medication times (simplified for demo)
    if ((currentHour === 8 || currentHour === 14 || currentHour === 20) && currentMinute === 0) {
        showMedicationReminder();
    }
}, 60000); // Check every minute

// Export functions for global access
window.switchView = switchView;
window.activateVoice = activateVoice;
window.toggleVoice = toggleVoice;
window.simulateVoiceCommand = simulateVoiceCommand;
window.markTaken = markTaken;
window.snoozeReminder = snoozeReminder;
window.skipMedication = skipMedication;
window.testDispense = testDispense;
window.refillReminder = refillReminder;
window.generateReport = generateReport;
window.sendMessage = sendMessage;
window.callContact = callContact;
window.handleEmergency = handleEmergency;

console.log('دوائي الذكي - تم تحميل جميع الوظائف بنجاح ✓');