// ============================================
// نظام الحجز المتطور مع محاكاة الباك إند
// ============================================

// قاعدة بيانات محلية للتخزين المؤقت (محاكاة للباك إند)
// في بداية الملف، قبل أي كود آخر
(function() {
    // التأكد من التعرف على اللغة العربية
    if (document.body.classList.contains('arabic') || 
        document.documentElement.lang === 'ar' || 
        document.documentElement.dir === 'rtl') {
        console.log('🌐 اللغة العربية نشطة');
    }
})();

// ============================================
// نظام الحجز المتطور مع محاكاة الباك إند
// ============================================

// ... باقي الكود كما هو ...
let bookingDatabase = JSON.parse(localStorage.getItem('lovingHomesBookings')) || [];
let currentBookingData = null;

// انتظار تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ نظام الحجز المتطور جاهز');
    createBookingPopup();
    setupBookingButtons();
    setupContactFormHandlers();
    loadPreviousBookings();
    
    // إضافة مستمع لنماذج الحجز السريع في صفحة اتصل بنا
    const quickBookingForms = document.querySelectorAll('#quickBooking, #contactForm');
    quickBookingForms.forEach(form => {
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                handleQuickBookingSubmit(this);
            });
        }
    });
});

// إنشاء نافذة الحجز
function createBookingPopup() {
    if (document.getElementById('loving-booking-popup')) return;
    
    const isArabic = document.body.classList.contains('arabic');
    
    const popup = document.createElement('div');
    popup.id = 'loving-booking-popup';
    popup.style.cssText = `
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 999999;
        justify-content: center;
        align-items: center;
    `;
    
    popup.innerHTML = `
        <div style="
            background: white;
            width: 90%;
            max-width: 500px;
            border-radius: 20px;
            padding: 30px;
            position: relative;
            direction: ${isArabic ? 'rtl' : 'ltr'};
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        ">
            <!-- زر الإغلاق -->
            <div onclick="closeLovingPopup()" style="
                position: absolute;
                top: 15px;
                ${isArabic ? 'left' : 'right'}: 15px;
                width: 35px;
                height: 35px;
                background: #f0f0f0;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 20px;
                color: #666;
            ">✕</div>
            
            <!-- العنوان -->
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="
                    width: 70px;
                    height: 70px;
                    background: #C6A43F;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 10px;
                ">
                    <i class="fas fa-paw" style="font-size: 30px; color: #1A2E40;"></i>
                </div>
                <h2 style="color: #B76E63; margin: 0;" id="popup-title">${isArabic ? 'تأكيد الحجز' : 'Confirm Booking'}</h2>
            </div>
            
            <!-- معلومات الباقة -->
            <div style="background: #F5F0E8; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span style="color: #1A2E40;">${isArabic ? 'الباقة:' : 'Package:'}</span>
                    <span style="font-weight: bold;" id="popup-package">-</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: #1A2E40;">${isArabic ? 'السعر:' : 'Price:'}</span>
                    <span style="font-weight: bold; color: #C6A43F;" id="popup-price">-</span>
                </div>
            </div>
            
            <!-- حقول مسبقة الملء من الباك إند المحاكي -->
            <div style="margin-bottom: 15px;">
                <input type="text" id="popup-name" placeholder="${isArabic ? 'الاسم الكامل *' : 'Full Name *'}" style="
                    width: 100%;
                    padding: 12px;
                    margin-bottom: 10px;
                    border: 2px solid #eee;
                    border-radius: 8px;
                    font-size: 15px;
                " value="${getLastBookingField('name') || ''}">
                
                <input type="email" id="popup-email" placeholder="${isArabic ? 'البريد الإلكتروني *' : 'Email *'}" style="
                    width: 100%;
                    padding: 12px;
                    margin-bottom: 10px;
                    border: 2px solid #eee;
                    border-radius: 8px;
                    font-size: 15px;
                " value="${getLastBookingField('email') || ''}">
                
                <input type="text" id="popup-dog" placeholder="${isArabic ? 'اسم الكلب *' : 'Dog Name *'}" style="
                    width: 100%;
                    padding: 12px;
                    border: 2px solid #eee;
                    border-radius: 8px;
                    font-size: 15px;
                " value="${getLastBookingField('dog') || ''}">
            </div>
            
            <!-- التاريخ -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                <div>
                    <input type="date" id="popup-checkin" placeholder="${isArabic ? 'من' : 'From'}" style="
                        width: 100%;
                        padding: 12px;
                        border: 2px solid #eee;
                        border-radius: 8px;
                    " value="${getLastBookingField('checkin') || ''}">
                </div>
                <div>
                    <input type="date" id="popup-checkout" placeholder="${isArabic ? 'إلى' : 'To'}" style="
                        width: 100%;
                        padding: 12px;
                        border: 2px solid #eee;
                        border-radius: 8px;
                    " value="${getLastBookingField('checkout') || ''}">
                </div>
            </div>
            
            <!-- الإجمالي -->
            <div style="
                background: #1A2E40;
                color: white;
                padding: 15px;
                border-radius: 10px;
                margin-bottom: 20px;
                display: flex;
                justify-content: space-between;
            ">
                <span>${isArabic ? 'الإجمالي:' : 'Total:'}</span>
                <span style="color: #C6A43F; font-weight: bold; font-size: 20px;" id="popup-total">$0</span>
            </div>
            
            <!-- أزرار -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <button onclick="closeLovingPopup()" style="
                    padding: 14px;
                    background: #f0f0f0;
                    border: none;
                    border-radius: 8px;
                    font-weight: bold;
                    color: #666;
                    cursor: pointer;
                ">${isArabic ? 'إلغاء' : 'Cancel'}</button>
                
                <button onclick="confirmLovingBooking()" style="
                    padding: 14px;
                    background: #C6A43F;
                    border: none;
                    border-radius: 8px;
                    font-weight: bold;
                    color: #1A2E40;
                    cursor: pointer;
                ">${isArabic ? 'تأكيد' : 'Confirm'}</button>
            </div>
            
            <!-- رابط عرض الحجوزات السابقة -->
            <div style="text-align: center; margin-top: 15px;">
                <span onclick="showPreviousBookings()" style="
                    color: #B76E63;
                    cursor: pointer;
                    font-size: 0.9rem;
                    text-decoration: underline;
                ">${isArabic ? 'عرض حجوزاتي السابقة' : 'View my previous bookings'}</span>
            </div>
        </div>
    `;
    
    document.body.appendChild(popup);
    
    popup.addEventListener('change', function(e) {
        if (e.target.id === 'popup-checkin' || e.target.id === 'popup-checkout') {
            updatePopupTotal();
        }
    });
}

// الحصول على آخر حقل من قاعدة البيانات المحلية
function getLastBookingField(field) {
    if (bookingDatabase.length > 0) {
        const lastBooking = bookingDatabase[bookingDatabase.length - 1];
        switch(field) {
            case 'name': return lastBooking.name || '';
            case 'email': return lastBooking.email || '';
            case 'dog': return lastBooking.dog || '';
            case 'checkin': return lastBooking.checkin || '';
            case 'checkout': return lastBooking.checkout || '';
            default: return '';
        }
    }
    return '';
}

// تفعيل أزرار الحجز
function setupBookingButtons() {
    const buttons = document.querySelectorAll('.book-package, a[href="#"], .btn-primary');
    
    buttons.forEach(button => {
        if (button.classList.contains('book-package') || 
            button.textContent.toLowerCase().includes('book') || 
            button.textContent.includes('احجز') || 
            button.textContent.includes('حجز')) {
            
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                let packageName = 'باقة';
                let packagePrice = '$300';
                
                const card = this.closest('.package-card');
                if (card) {
                    const title = card.querySelector('h3');
                    if (title) packageName = title.textContent;
                    
                    const price = card.querySelector('.package-price');
                    if (price) packagePrice = price.textContent;
                }
                
                openLovingPopup(packageName, packagePrice);
            });
        }
    });
}

// فتح النافذة
function openLovingPopup(packageName, packagePrice) {
    const popup = document.getElementById('loving-booking-popup');
    if (!popup) {
        createBookingPopup();
        setTimeout(() => openLovingPopup(packageName, packagePrice), 100);
        return;
    }
    
    document.getElementById('popup-package').textContent = packageName;
    document.getElementById('popup-price').textContent = packagePrice;
    document.getElementById('popup-total').textContent = packagePrice;
    
    popup.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// إغلاق النافذة
function closeLovingPopup() {
    const popup = document.getElementById('loving-booking-popup');
    if (popup) {
        popup.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// تحديث الإجمالي
function updatePopupTotal() {
    const priceText = document.getElementById('popup-price').textContent;
    const price = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
    
    const checkin = document.getElementById('popup-checkin').value;
    const checkout = document.getElementById('popup-checkout').value;
    
    if (checkin && checkout) {
        const days = Math.ceil((new Date(checkout) - new Date(checkin)) / (1000 * 60 * 60 * 24));
        if (days > 0) {
            document.getElementById('popup-total').textContent = '$' + (price * days);
            return;
        }
    }
    
    document.getElementById('popup-total').textContent = '$' + price;
}

// تأكيد الحجز (مع حفظ في الباك إند المحاكي)
function confirmLovingBooking() {
    const isArabic = document.body.classList.contains('arabic');
    
    const name = document.getElementById('popup-name').value.trim();
    const email = document.getElementById('popup-email').value.trim();
    const dog = document.getElementById('popup-dog').value.trim();
    
    if (!name || !email || !dog) {
        alert(isArabic ? 'الرجاء تعبئة جميع الحقول المطلوبة' : 'Please fill all required fields');
        return;
    }
    
    if (!email.includes('@')) {
        alert(isArabic ? 'البريد الإلكتروني غير صحيح' : 'Invalid email');
        return;
    }
    
    const booking = {
        id: Date.now(),
        package: document.getElementById('popup-package').textContent,
        price: document.getElementById('popup-price').textContent,
        total: document.getElementById('popup-total').textContent,
        name: name,
        email: email,
        dog: dog,
        checkin: document.getElementById('popup-checkin').value,
        checkout: document.getElementById('popup-checkout').value,
        date: new Date().toLocaleString(),
        status: 'pending'
    };
    
    // حفظ في قاعدة البيانات المحلية (محاكاة الباك إند)
    bookingDatabase.push(booking);
    localStorage.setItem('lovingHomesBookings', JSON.stringify(bookingDatabase));
    
    closeLovingPopup();
    showSuccessMessage(booking);
    
    // تخزين البيانات الحالية للاستخدام لاحقاً
    currentBookingData = booking;
    
    console.log('✅ تم حفظ الحجز في قاعدة البيانات المحلية:', booking);
}

// رسالة النجاح
function showSuccessMessage(booking) {
    const isArabic = document.body.classList.contains('arabic');
    
    const msg = document.createElement('div');
    msg.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 30px;
        border-radius: 20px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        z-index: 1000000;
        max-width: 400px;
        width: 90%;
        text-align: center;
        direction: ${isArabic ? 'rtl' : 'ltr'};
        animation: slideIn 0.3s;
    `;
    
    msg.innerHTML = `
        <div style="
            width: 70px;
            height: 70px;
            background: #C6A43F;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 20px;
        ">
            <i class="fas fa-check" style="font-size: 30px; color: #1A2E40;"></i>
        </div>
        
        <h2 style="color: #B76E63; margin: 0 0 10px;">${isArabic ? 'تم الحجز بنجاح!' : 'Booking Confirmed!'}</h2>
        
        <p style="color: #666; margin-bottom: 20px;">
            ${isArabic ? 'شكراً ' + booking.name : 'Thank you ' + booking.name}
        </p>
        
        <div style="background: #F5F0E8; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between;">
                <span>${isArabic ? 'رقم الحجز:' : 'Booking ID:'}</span>
                <span style="font-weight: bold;">#${booking.id.toString().slice(-6)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>${isArabic ? 'الباقة' : 'Package'}:</span>
                <span style="font-weight: bold;">${booking.package}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                <span>${isArabic ? 'الإجمالي' : 'Total'}:</span>
                <span style="color: #C6A43F; font-weight: bold;">${booking.total}</span>
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <button onclick="this.parentElement.parentElement.remove()" style="
                padding: 12px;
                background: #1A2E40;
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                cursor: pointer;
            ">${isArabic ? 'تم' : 'OK'}</button>
            
            <button onclick="showBookingDetails('${booking.id}'); this.parentElement.parentElement.remove();" style="
                padding: 12px;
                background: #B76E63;
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                cursor: pointer;
            ">${isArabic ? 'عرض التفاصيل' : 'View Details'}</button>
        </div>
    `;
    
    document.body.appendChild(msg);
    
    setTimeout(() => msg.remove(), 7000);
}

// عرض تفاصيل الحجز في نافذة منبثقة (لصفحة اتصل بنا)
function showBookingDetails(bookingId) {
    const isArabic = document.body.classList.contains('arabic');
    const booking = bookingDatabase.find(b => b.id == bookingId) || 
                    (currentBookingData && currentBookingData.id == bookingId ? currentBookingData : null);
    
    if (!booking) {
        alert(isArabic ? 'الحجز غير موجود' : 'Booking not found');
        return;
    }
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 1000001;
        display: flex;
        justify-content: center;
        align-items: center;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            width: 90%;
            max-width: 500px;
            border-radius: 20px;
            padding: 30px;
            position: relative;
            direction: ${isArabic ? 'rtl' : 'ltr'};
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        ">
            <div onclick="this.parentElement.parentElement.remove()" style="
                position: absolute;
                top: 15px;
                ${isArabic ? 'left' : 'right'}: 15px;
                width: 35px;
                height: 35px;
                background: #f0f0f0;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 20px;
                color: #666;
            ">✕</div>
            
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="
                    width: 70px;
                    height: 70px;
                    background: #B76E63;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 10px;
                ">
                    <i class="fas fa-calendar-check" style="font-size: 30px; color: white;"></i>
                </div>
                <h2 style="color: #1A2E40; margin: 0;">${isArabic ? 'تفاصيل الحجز' : 'Booking Details'}</h2>
                <p style="color: #666; font-size: 0.9rem;">${isArabic ? 'رقم الحجز:' : 'Booking ID:'} #${booking.id.toString().slice(-6)}</p>
            </div>
            
            <div style="background: #F5F0E8; padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #B76E63; margin-top: 0; margin-bottom: 15px;">${isArabic ? 'معلومات العميل' : 'Customer Information'}</h3>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'الاسم:' : 'Name:'}</span>
                    <span>${booking.name}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'البريد:' : 'Email:'}</span>
                    <span>${booking.email}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'اسم الكلب:' : 'Dog Name:'}</span>
                    <span>${booking.dog}</span>
                </div>
            </div>
            
            <div style="background: #F5F0E8; padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                <h3 style="color: #B76E63; margin-top: 0; margin-bottom: 15px;">${isArabic ? 'معلومات الحجز' : 'Booking Information'}</h3>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'الباقة:' : 'Package:'}</span>
                    <span>${booking.package}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'السعر:' : 'Price:'}</span>
                    <span>${booking.price}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'تاريخ الوصول:' : 'Check-in:'}</span>
                    <span>${booking.checkin || isArabic ? 'غير محدد' : 'Not set'}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span style="color: #1A2E40; font-weight: 500;">${isArabic ? 'تاريخ المغادرة:' : 'Check-out:'}</span>
                    <span>${booking.checkout || isArabic ? 'غير محدد' : 'Not set'}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-top: 15px; padding-top: 15px; border-top: 1px solid #ddd;">
                    <span style="color: #1A2E40; font-weight: 600;">${isArabic ? 'الإجمالي:' : 'Total:'}</span>
                    <span style="color: #C6A43F; font-weight: bold; font-size: 1.2rem;">${booking.total}</span>
                </div>
            </div>
            
            <div style="background: #F5F0E8; padding: 15px; border-radius: 15px;">
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: #1A2E40;">${isArabic ? 'حالة الحجز:' : 'Booking Status:'}</span>
                    <span style="color: #C6A43F; font-weight: 500;">${booking.status === 'pending' ? (isArabic ? 'قيد الانتظار' : 'Pending') : booking.status}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 5px;">
                    <span style="color: #1A2E40;">${isArabic ? 'تاريخ الحجز:' : 'Booking Date:'}</span>
                    <span>${booking.date || new Date().toLocaleString()}</span>
                </div>
            </div>
            
            <button onclick="this.parentElement.parentElement.remove()" style="
                width: 100%;
                padding: 15px;
                margin-top: 20px;
                background: #1A2E40;
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                cursor: pointer;
            ">${isArabic ? 'إغلاق' : 'Close'}</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// عرض الحجوزات السابقة
function showPreviousBookings() {
    const isArabic = document.body.classList.contains('arabic');
    
    if (bookingDatabase.length === 0) {
        alert(isArabic ? 'لا توجد حجوزات سابقة' : 'No previous bookings found');
        return;
    }
    
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.7);
        z-index: 1000001;
        display: flex;
        justify-content: center;
        align-items: center;
    `;
    
    let bookingsHTML = '';
    bookingDatabase.slice().reverse().forEach(booking => {
        bookingsHTML += `
            <div style="
                background: #F5F0E8;
                padding: 15px;
                border-radius: 10px;
                margin-bottom: 10px;
                cursor: pointer;
                transition: all 0.3s ease;
            " onclick="showBookingDetails('${booking.id}'); this.closest('.modal-container').remove();">
                <div style="display: flex; justify-content: space-between;">
                    <span style="font-weight: bold;">#${booking.id.toString().slice(-6)}</span>
                    <span style="color: #C6A43F;">${booking.total}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 5px; font-size: 0.9rem;">
                    <span>${booking.name}</span>
                    <span>${booking.package}</span>
                </div>
                <div style="font-size: 0.8rem; color: #666; margin-top: 5px;">
                    ${booking.date || ''}
                </div>
            </div>
        `;
    });
    
    modal.innerHTML = `
        <div class="modal-container" style="
            background: white;
            width: 90%;
            max-width: 500px;
            border-radius: 20px;
            padding: 30px;
            position: relative;
            direction: ${isArabic ? 'rtl' : 'ltr'};
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        ">
            <div onclick="this.parentElement.parentElement.remove()" style="
                position: absolute;
                top: 15px;
                ${isArabic ? 'left' : 'right'}: 15px;
                width: 35px;
                height: 35px;
                background: #f0f0f0;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 20px;
                color: #666;
            ">✕</div>
            
            <h2 style="color: #B76E63; margin-bottom: 20px;">${isArabic ? 'حجوزاتي السابقة' : 'My Previous Bookings'}</h2>
            
            <div style="max-height: 50vh; overflow-y: auto; padding: 5px;">
                ${bookingsHTML}
            </div>
            
            <button onclick="this.parentElement.parentElement.remove()" style="
                width: 100%;
                padding: 12px;
                margin-top: 15px;
                background: #1A2E40;
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                cursor: pointer;
            ">${isArabic ? 'إغلاق' : 'Close'}</button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// معالجة نماذج الاتصال السريع
function handleQuickBookingSubmit(form) {
    const isArabic = document.body.classList.contains('arabic');
    
    // جمع البيانات من النموذج
    const inputs = form.querySelectorAll('input, select, textarea');
    const formData = {};
    
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            formData[input.name || 'checkbox'] = input.checked;
        } else if (input.type === 'date') {
            if (input.placeholder && input.placeholder.includes('Check-in') || input.placeholder.includes('تاريخ الوصول')) {
                formData.checkin = input.value;
            } else if (input.placeholder && input.placeholder.includes('Check-out') || input.placeholder.includes('تاريخ المغادرة')) {
                formData.checkout = input.value;
            } else {
                formData[input.placeholder || 'date'] = input.value;
            }
        } else {
            formData[input.placeholder || input.name || 'field'] = input.value;
        }
    });
    
    // استخراج اسم الكلب والباقة
    let dogName = '';
    let packageName = '';
    let userName = '';
    let userEmail = '';
    
    Object.keys(formData).forEach(key => {
        const keyLower = key.toLowerCase();
        const value = formData[key];
        
        if (keyLower.includes('dog') || keyLower.includes('كلب') || (value && value.includes && value.includes('اسم الكلب'))) {
            dogName = value;
        } else if (keyLower.includes('package') || keyLower.includes('باقة')) {
            const select = form.querySelector('select');
            if (select && select.value) {
                const option = select.options[select.selectedIndex];
                packageName = option.text;
            } else {
                packageName = value;
            }
        } else if (keyLower.includes('name') || keyLower.includes('اسم')) {
            userName = value;
        } else if (keyLower.includes('email') || keyLower.includes('بريد')) {
            userEmail = value;
        }
    });
    
    // إنشاء كائن حجز
    const booking = {
        id: Date.now(),
        package: packageName || (isArabic ? 'باقة غير محددة' : 'Unspecified package'),
        price: '$0',
        total: '$0',
        name: userName || (isArabic ? 'ضيف' : 'Guest'),
        email: userEmail || 'guest@example.com',
        dog: dogName || (isArabic ? 'كلب' : 'Dog'),
        checkin: formData.checkin || '',
        checkout: formData.checkout || '',
        date: new Date().toLocaleString(),
        status: 'inquiry'
    };
    
    // حفظ في قاعدة البيانات
    bookingDatabase.push(booking);
    localStorage.setItem('lovingHomesBookings', JSON.stringify(bookingDatabase));
    
    // عرض رسالة تأكيد
    const msg = document.createElement('div');
    msg.style.cssText = `
        position: fixed;
        top: 20px;
        ${isArabic ? 'left' : 'right'}: 20px;
        background: #1A2E40;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000002;
        direction: ${isArabic ? 'rtl' : 'ltr'};
        animation: slideInRight 0.3s;
    `;
    
    msg.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-check-circle" style="color: #C6A43F; font-size: 20px;"></i>
            <span>${isArabic ? 'تم استلام طلبك! سيتم التواصل معك قريباً' : 'Your request has been received! We will contact you soon.'}</span>
        </div>
        <div style="margin-top: 10px; font-size: 0.9rem;">
            <span onclick="showBookingDetails('${booking.id}')" style="color: #C6A43F; cursor: pointer; text-decoration: underline;">
                ${isArabic ? 'عرض التفاصيل' : 'View details'}
            </span>
        </div>
    `;
    
    document.body.appendChild(msg);
    
    setTimeout(() => msg.remove(), 5000);
}

// تحميل الحجوزات السابقة وعرضها إذا كانت موجودة
function loadPreviousBookings() {
    if (bookingDatabase.length > 0) {
        console.log(`📊 تم تحميل ${bookingDatabase.length} حجز من قاعدة البيانات المحلية`);
    }
}

// إضافة معالجات لنماذج الاتصال
function setupContactFormHandlers() {
    // التحقق من وجود نماذج في صفحة اتصل بنا
    setTimeout(() => {
        const contactForms = document.querySelectorAll('form');
        contactForms.forEach(form => {
            if (!form.hasAttribute('data-booking-handler')) {
                form.setAttribute('data-booking-handler', 'true');
                form.addEventListener('submit', function(e) {
                    // لا نمنع الإرسال الافتراضي، فقط نضيف معالجتنا
                    handleQuickBookingSubmit(this);
                });
            }
        });
    }, 500);
}

// إضافة الأنيميشن
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translate(-50%, -30%);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%);
        }
    }
    
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(50px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

// ============================================
// دوال إضافية
// ============================================

// تبديل اللغة
window.changeLanguage = function(lang) {
    if (lang === 'ar') {
        window.location.href = 'ar.html';
    } else {
        window.location.href = 'index.html';
    }
};

// مسح قاعدة البيانات (للتطوير)
window.clearBookingsDatabase = function() {
    if (confirm('Are you sure you want to clear all bookings?')) {
        bookingDatabase = [];
        localStorage.removeItem('lovingHomesBookings');
        alert('Database cleared');
    }
};

console.log('🚀 نظام الحجز المتطور مع باك إند محاكي جاهز');
console.log(`📊 عدد الحجوزات المحفوظة: ${bookingDatabase.length}`);