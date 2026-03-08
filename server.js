// محاكاة خادم باك إند باستخدام Node.js
// هذا ملف يحاكي وجود API وقاعدة بيانات مع دعم العربية

const http = require('http');
const url = require('url');

// قاعدة بيانات وهمية مع دعم العربية
const database = {
    packages: [
        {
            id: 1,
            name: { en: 'Day Package', ar: 'باقة اليوم' },
            price: 300,
            currency: 'HKD',
            features: {
                en: ['2 walks', 'Outdoor play', 'Agility course', 'Sand pit'],
                ar: ['مشيين', 'لعب خارجي', 'مسار رشاقة', 'حفرة رمل']
            },
            popular: false
        },
        {
            id: 2,
            name: { en: 'Classic Package', ar: 'الباقة الكلاسيكية' },
            price: 500,
            currency: 'HKD',
            features: {
                en: ['3 walks', 'Indoor play barn', 'Relaxation area', 'Grooming session'],
                ar: ['3 مشيات', 'حظيرة لعب داخلية', 'منطقة استرخاء', 'جلسة حلاقة']
            },
            popular: true
        },
        {
            id: 3,
            name: { en: 'Premium Package', ar: 'الباقة المميزة' },
            price: 800,
            currency: 'HKD',
            features: {
                en: ['4 walks/activities', 'Private grass area', 'Daily photos', 'Premium treats'],
                ar: ['4 مشيات/أنشطة', 'مساحة عشب خاصة', 'صور يومية', 'مكافآت مميزة']
            },
            popular: false
        }
    ],
    
    services: [
        {
            id: 1,
            name: { en: 'Luxury Spa & Grooming', ar: 'سبا فاخر وحلاقة' },
            description: {
                en: 'Professional grooming, aromatherapy baths, massage therapy',
                ar: 'حلاقة احترافية، حمامات عطرية، علاج بالمساج'
            },
            icon: 'spa-icon'
        },
        {
            id: 2,
            name: { en: 'Climate Controlled Suites', ar: 'أجنحة مكيفة' },
            description: {
                en: 'Underfloor heating, AC, TV, orthopedic beds',
                ar: 'تدفئة أرضية، تكييف، تلفزيون، أسرّة طبية'
            },
            icon: 'room-icon'
        },
        {
            id: 3,
            name: { en: '24/7 Veterinary Care', ar: 'رعاية بيطرية 24/7' },
            description: {
                en: 'Round-the-clock professional veterinary services',
                ar: 'خدمات بيطرية احترافية على مدار الساعة'
            },
            icon: 'vet-icon'
        }
    ],
    
    bookings: [],
    contacts: []
};

// إنشاء الخادم
const server = http.createServer((req, res) => {
    // إعداد CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept-Language');
    
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;
    
    // الحصول على اللغة المفضلة
    const acceptLanguage = req.headers['accept-language'] || 'en';
    const lang = acceptLanguage.includes('ar') ? 'ar' : 'en';
    
    // معالجة طلبات OPTIONS
    if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // API: GET /api/packages - جلب جميع الباقات
    if (path === '/api/packages' && method === 'GET') {
        const packagesWithLang = database.packages.map(p => ({
            id: p.id,
            name: p.name[lang],
            price: p.price,
            currency: p.currency,
            features: p.features[lang],
            popular: p.popular
        }));
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            data: packagesWithLang,
            lang: lang
        }));
    }
    
    // API: GET /api/services - جلب جميع الخدمات
    else if (path === '/api/services' && method === 'GET') {
        const servicesWithLang = database.services.map(s => ({
            id: s.id,
            name: s.name[lang],
            description: s.description[lang],
            icon: s.icon
        }));
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            data: servicesWithLang,
            lang: lang
        }));
    }
    
    // API: GET /api/package/:id - جلب باقة محددة
    else if (path.startsWith('/api/package/') && method === 'GET') {
        const id = parseInt(path.split('/')[3]);
        const package = database.packages.find(p => p.id === id);
        
        if (package) {
            const packageWithLang = {
                id: package.id,
                name: package.name[lang],
                price: package.price,
                currency: package.currency,
                features: package.features[lang],
                popular: package.popular
            };
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: true,
                data: packageWithLang
            }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: false,
                message: lang === 'ar' ? 'الباقة غير موجودة' : 'Package not found'
            }));
        }
    }
    
    // API: POST /api/booking - إنشاء حجز جديد
    else if (path === '/api/booking' && method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const bookingData = JSON.parse(body);
                
                // إضافة معرف وتاريخ للحجز
                bookingData.id = Date.now();
                bookingData.createdAt = new Date().toISOString();
                bookingData.status = 'pending';
                bookingData.lang = bookingData.lang || lang;
                
                // حفظ الحجز
                database.bookings.push(bookingData);
                
                // محاكاة إرسال إيميل تأكيد
                console.log('📝 حجز جديد:', bookingData);
                
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    message: lang === 'ar' ? 'تم إنشاء الحجز بنجاح' : 'Booking created successfully',
                    data: {
                        bookingId: bookingData.id,
                        status: bookingData.status
                    }
                }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: false,
                    message: lang === 'ar' ? 'بيانات الحجز غير صحيحة' : 'Invalid booking data'
                }));
            }
        });
    }
    
    // API: POST /api/contact - إرسال رسالة اتصال
    else if (path === '/api/contact' && method === 'POST') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const contactData = JSON.parse(body);
                
                contactData.id = Date.now();
                contactData.receivedAt = new Date().toISOString();
                contactData.status = 'unread';
                contactData.lang = contactData.lang || lang;
                
                database.contacts.push(contactData);
                
                console.log('📧 رسالة جديدة:', contactData);
                
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    message: lang === 'ar' ? 'تم إرسال الرسالة بنجاح' : 'Message sent successfully',
                    data: {
                        messageId: contactData.id
                    }
                }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: false,
                    message: lang === 'ar' ? 'بيانات الرسالة غير صحيحة' : 'Invalid message data'
                }));
            }
        });
    }
    
    // API: GET /api/stats - إحصائيات عامة
    else if (path === '/api/stats' && method === 'GET') {
        const stats = {
            totalBookings: database.bookings.length,
            totalContacts: database.contacts.length,
            availablePackages: database.packages.length,
            popularPackage: lang === 'ar' ? database.packages.find(p => p.popular)?.name.ar : database.packages.find(p => p.popular)?.name.en,
            recentBookings: database.bookings.slice(-5).map(b => ({
                id: b.id,
                name: b.name,
                package: b.package,
                status: b.status,
                date: b.createdAt
            }))
        };
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            data: stats
        }));
    }
    
    // API: GET /api/bookings/:email - جلب حجوزات مستخدم
    else if (path.startsWith('/api/bookings/') && method === 'GET') {
        const email = decodeURIComponent(path.split('/')[3]);
        const userBookings = database.bookings.filter(b => b.email === email);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            data: userBookings,
            count: userBookings.length
        }));
    }
    
    // API: GET /api/booking/:id - جلب حجز محدد
    else if (path.startsWith('/api/booking/') && method === 'GET') {
        const id = parseInt(path.split('/')[3]);
        const booking = database.bookings.find(b => b.id === id);
        
        if (booking) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: true,
                data: booking
            }));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                success: false,
                message: lang === 'ar' ? 'الحجز غير موجود' : 'Booking not found'
            }));
        }
    }
    
    // لوحة تحكم المشرف (بالعربية والإنجليزية)
    else if (path === '/admin' && method === 'GET') {
        const isArabic = parsedUrl.query.lang === 'ar';
        
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`
            <!DOCTYPE html>
            <html lang="${isArabic ? 'ar' : 'en'}" ${isArabic ? 'dir="rtl"' : ''}>
            <head>
                <meta charset="UTF-8">
                <title>Loving Homes - ${isArabic ? 'لوحة التحكم' : 'Admin Dashboard'}</title>
                <style>
                    body { font-family: ${isArabic ? 'Tajawal' : 'Poppins'}, sans-serif; padding: 20px; background: #f5f5f5; margin: 0; }
                    .container { max-width: 1200px; margin: 0 auto; }
                    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
                    .lang-switch { display: flex; gap: 10px; }
                    .lang-switch a { padding: 8px 15px; background: #1A2E40; color: white; text-decoration: none; border-radius: 5px; }
                    .lang-switch a.active { background: #C6A43F; color: #1A2E40; }
                    .stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; margin-bottom: 30px; }
                    .stat-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
                    .stat-card h3 { margin: 0; color: #666; font-size: 14px; }
                    .stat-card .number { font-size: 36px; font-weight: bold; color: #B76E63; margin: 10px 0; }
                    table { width: 100%; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.1); margin-bottom: 30px; }
                    th { background: #1A2E40; color: white; padding: 15px; text-align: ${isArabic ? 'right' : 'left'}; }
                    td { padding: 15px; border-bottom: 1px solid #eee; }
                    .badge { padding: 3px 10px; border-radius: 15px; font-size: 12px; }
                    .badge.pending { background: #ffd700; color: #000; }
                    .badge.confirmed { background: #4caf50; color: white; }
                    .search-box { margin-bottom: 20px; }
                    .search-box input { padding: 10px; width: 300px; border: 1px solid #ddd; border-radius: 5px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Loving Homes - ${isArabic ? 'لوحة التحكم' : 'Admin Dashboard'}</h1>
                        <div class="lang-switch">
                            <a href="?lang=en" class="${!isArabic ? 'active' : ''}">English</a>
                            <a href="?lang=ar" class="${isArabic ? 'active' : ''}">العربية</a>
                        </div>
                    </div>
                    
                    <div class="search-box">
                        <input type="text" placeholder="${isArabic ? 'بحث عن حجز...' : 'Search bookings...'}" id="searchInput">
                    </div>
                    
                    <div class="stats">
                        <div class="stat-card">
                            <h3>${isArabic ? 'إجمالي الحجوزات' : 'Total Bookings'}</h3>
                            <div class="number">${database.bookings.length}</div>
                        </div>
                        <div class="stat-card">
                            <h3>${isArabic ? 'إجمالي الرسائل' : 'Total Messages'}</h3>
                            <div class="number">${database.contacts.length}</div>
                        </div>
                        <div class="stat-card">
                            <h3>${isArabic ? 'الباقات المتاحة' : 'Available Packages'}</h3>
                            <div class="number">${database.packages.length}</div>
                        </div>
                        <div class="stat-card">
                            <h3>${isArabic ? 'الباقة الأكثر طلباً' : 'Popular Package'}</h3>
                            <div class="number">${isArabic ? database.packages.find(p => p.popular)?.name.ar || 'N/A' : database.packages.find(p => p.popular)?.name.en || 'N/A'}</div>
                        </div>
                    </div>
                    
                    <h2>${isArabic ? 'أحدث الحجوزات' : 'Recent Bookings'}</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>${isArabic ? 'العميل' : 'Customer'}</th>
                                <th>${isArabic ? 'الباقة' : 'Package'}</th>
                                <th>${isArabic ? 'البريد' : 'Email'}</th>
                                <th>${isArabic ? 'الحالة' : 'Status'}</th>
                                <th>${isArabic ? 'التاريخ' : 'Date'}</th>
                            </tr>
                        </thead>
                        <tbody id="bookingsTable">
                            ${database.bookings.slice(-10).reverse().map(booking => `
                                <tr>
                                    <td>#${booking.id.toString().slice(-6)}</td>
                                    <td>${booking.name || 'N/A'}</td>
                                    <td>${booking.package || 'N/A'}</td>
                                    <td>${booking.email || 'N/A'}</td>
                                    <td><span class="badge ${booking.status || 'pending'}">${booking.status === 'pending' ? (isArabic ? 'قيد الانتظار' : 'Pending') : booking.status}</span></td>
                                    <td>${booking.createdAt ? new Date(booking.createdAt).toLocaleDateString(isArabic ? 'ar' : 'en') : 'N/A'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <h2>${isArabic ? 'أحدث الرسائل' : 'Recent Messages'}</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>${isArabic ? 'الاسم' : 'Name'}</th>
                                <th>${isArabic ? 'البريد' : 'Email'}</th>
                                <th>${isArabic ? 'الخدمة' : 'Service'}</th>
                                <th>${isArabic ? 'الحالة' : 'Status'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${database.contacts.slice(-5).reverse().map(contact => `
                                <tr>
                                    <td>#${contact.id.toString().slice(-6)}</td>
                                    <td>${contact.name || 'N/A'}</td>
                                    <td>${contact.email || 'N/A'}</td>
                                    <td>${contact.service || 'N/A'}</td>
                                    <td><span class="badge ${contact.status || 'unread'}">${contact.status === 'unread' ? (isArabic ? 'غير مقروء' : 'Unread') : contact.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <script>
                    document.getElementById('searchInput').addEventListener('keyup', function() {
                        const searchTerm = this.value.toLowerCase();
                        const rows = document.querySelectorAll('#bookingsTable tr');
                        
                        rows.forEach(row => {
                            const text = row.textContent.toLowerCase();
                            row.style.display = text.includes(searchTerm) ? '' : 'none';
                        });
                    });
                </script>
            </body>
            </html>
        `);
    }
    
    // مسار غير موجود
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: false,
            message: lang === 'ar' ? 'الرابط غير موجود' : 'API endpoint not found'
        }));
    }
});

// تشغيل الخادم
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`
    ================================================
    🏨 Loving Homes Backend Server Running
    ================================================
    📍 Server URL: http://localhost:${PORT}
    📊 Admin Dashboard: http://localhost:${PORT}/admin
    🌐 Admin (Arabic): http://localhost:${PORT}/admin?lang=ar
    
    🔌 API Endpoints:
    • GET  /api/packages
    • GET  /api/services
    • GET  /api/package/:id
    • POST /api/booking
    • POST /api/contact
    • GET  /api/stats
    • GET  /api/bookings/:email
    • GET  /api/booking/:id
    
    💾 Database Status:
    • Packages: ${database.packages.length}
    • Services: ${database.services.length}
    • Bookings: ${database.bookings.length}
    • Contacts: ${database.contacts.length}
    ================================================
    `);
});