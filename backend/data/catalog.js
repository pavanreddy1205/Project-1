const categoryImages = {
    mobile: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1583573636246-18cb2246697f?auto=format&fit=crop&q=80&w=900'
    ],
    accessory: [
        'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=900'
    ],
    audio: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=900'
    ],
    wearable: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&q=80&w=900'
    ],
    tablet: [
        'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&q=80&w=900',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=900'
    ]
};

const sellers = ['RetailNet', 'MPDSLRetail', 'IndiFlashMart', 'SuperComNet', 'OmniTechRetail', 'MobileWorld'];

function pickImages(category, index, count = 4) {
    const pool = categoryImages[category] || categoryImages.mobile;
    const out = [];
    for (let k = 0; k < count; k++) {
        out.push(pool[(index + k) % pool.length]);
    }
    return out;
}

function deliveryDate(daysAhead) {
    return new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

function seededRandom(seed) {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
}

function generateSampleReviews(productId, baseRating, count = 2) {
    const reviewers = ['Aarav Sharma', 'Priya Nair', 'Rohan Verma', 'Sneha Iyer', 'Vikram Patel', 'Ananya Reddy'];
    const comments = [
        'Build quality feels genuinely flagship. Battery easily lasts over a day and delivery was fast.',
        'Crisp display, responsive performance, and packaging arrived sealed with zero issues.',
        'Great value compared to competing models at this price point. Would definitely recommend.',
        'Setup took minutes and everything works smoothly across all my devices.'
    ];
    return Array.from({ length: count }, (_, idx) => ({
        id: `rev_${productId}_${idx + 1}`,
        userId: `seed_user_${idx + 1}`,
        userName: reviewers[(productId.length + idx * 2) % reviewers.length],
        rating: Math.max(4, Math.min(5, Math.round(baseRating))),
        comment: comments[(productId.charCodeAt(0) + idx) % comments.length],
        createdAt: new Date(Date.now() - (idx + 3) * 86400000 * 4).toISOString()
    }));
}

function generateCatalog() {
    const products = [];
    const now = Date.now();

    const mobileSpecs = [
        { brand: 'Apple', model: 'iPhone 16 Pro Max', price: 134900, discount: 6, chip: 'A18 Pro', ram: '8GB', storage: '256GB', display: '6.9" Super Retina XDR 120Hz', camera: '48MP Fusion Triple' },
        { brand: 'Apple', model: 'iPhone 15', price: 69900, discount: 12, chip: 'A16 Bionic', ram: '6GB', storage: '128GB', display: '6.1" OLED Super Retina', camera: '48MP Dual' },
        { brand: 'Samsung', model: 'Galaxy S24 Ultra', price: 129999, discount: 10, chip: 'Snapdragon 8 Gen 3', ram: '12GB', storage: '512GB', display: '6.8" LTPO AMOLED 120Hz', camera: '200MP Quad' },
        { brand: 'Samsung', model: 'Galaxy A55 5G', price: 39999, discount: 14, chip: 'Exynos 1480', ram: '8GB', storage: '256GB', display: '6.6" Super AMOLED 120Hz', camera: '50MP OIS Triple' },
        { brand: 'Google', model: 'Pixel 9 Pro', price: 109999, discount: 9, chip: 'Tensor G4', ram: '16GB', storage: '256GB', display: '6.3" Super Actua 120Hz', camera: '50MP Pro Triple' },
        { brand: 'OnePlus', model: 'OnePlus 13', price: 69999, discount: 8, chip: 'Snapdragon 8 Elite', ram: '16GB', storage: '512GB', display: '6.82" LTPO AMOLED 120Hz', camera: '50MP Hasselblad Triple' },
        { brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', price: 99999, discount: 11, chip: 'Snapdragon 8 Gen 3', ram: '16GB', storage: '512GB', display: '6.73" WQHD+ AMOLED', camera: '50MP Leica Quad' },
        { brand: 'Nothing', model: 'Phone (2a) Plus', price: 27999, discount: 15, chip: 'Dimensity 7350 Pro', ram: '12GB', storage: '256GB', display: '6.7" AMOLED 120Hz', camera: '50MP Dual' },
        { brand: 'Motorola', model: 'Edge 50 Pro', price: 31999, discount: 18, chip: 'Snapdragon 7 Gen 3', ram: '12GB', storage: '256GB', display: '6.7" pOLED 144Hz', camera: '50MP Pantone Triple' },
        { brand: 'Sony', model: 'Xperia 1 VI', price: 114999, discount: 7, chip: 'Snapdragon 8 Gen 3', ram: '12GB', storage: '256GB', display: '6.5" OLED 120Hz', camera: '48MP Exmor T Triple' },
        { brand: 'Asus', model: 'ROG Phone 8', price: 94999, discount: 10, chip: 'Snapdragon 8 Gen 3', ram: '16GB', storage: '512GB', display: '6.78" LTPO AMOLED 165Hz', camera: '50MP Gimbal Triple' },
        { brand: 'Realme', model: 'GT 6T', price: 30999, discount: 16, chip: 'Snapdragon 7+ Gen 3', ram: '12GB', storage: '256GB', display: '6.78" LTPO AMOLED 120Hz', camera: '50MP Sony LYT-600' }
    ];

    const brands = ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Sony', 'Nothing', 'Asus', 'Motorola', 'Realme', 'Oppo', 'Vivo'];
    const editions = ['Standard', 'Lite', 'Pro', 'Ultra', 'Plus', 'FE', 'Neo', 'Max'];

    // 48 Mobiles (12 flagships + 36 extended models)
    for (let i = 1; i <= 48; i++) {
        const id = `m${i}`;
        const r = seededRandom(i);
        const images = pickImages('mobile', i, 5);
        if (i <= mobileSpecs.length) {
            const spec = mobileSpecs[i - 1];
            const originalPrice = spec.price;
            const price = Math.round(originalPrice * (1 - spec.discount / 100));
            const rating = parseFloat((4.3 + r * 0.6).toFixed(1));
            products.push({
                id,
                name: `${spec.brand} ${spec.model}`,
                brand: spec.brand,
                description: `Flagship ${spec.brand} ${spec.model} powered by ${spec.chip} with ${spec.ram} RAM and ${spec.display}. Engineered for effortless multitasking, pro-grade photography, and all-day 5G endurance.`,
                price,
                originalPrice,
                discount: spec.discount,
                category: 'mobile',
                imageUrl: images[0],
                images,
                stock: 15 + Math.floor(r * 45),
                rating,
                reviewsCount: 420 + Math.floor(r * 4800),
                reviews: generateSampleReviews(id, rating, 2),
                seller: sellers[i % sellers.length],
                deliveryBy: deliveryDate(2 + (i % 3)),
                featured: i <= 4,
                specs: {
                    Display: spec.display,
                    Processor: spec.chip,
                    Memory: `${spec.ram} / ${spec.storage}`,
                    Camera: spec.camera,
                    Battery: i % 2 === 0 ? '5000 mAh Fast Charge' : '4685 mAh All-Day',
                    Network: '5G Dual SIM / Wi-Fi 7'
                },
                createdAt: new Date(now - i * 86400000).toISOString()
            });
        } else {
            const brand = brands[i % brands.length];
            const edition = editions[i % editions.length];
            const tier = i % 3;
            const originalPrice = tier === 0 ? 12999 + (i % 8) * 1500 : tier === 1 ? 24999 + (i % 10) * 2000 : 49999 + (i % 8) * 4000;
            const discount = 8 + (i % 14);
            const price = Math.round(originalPrice * (1 - discount / 100));
            const rating = parseFloat((3.9 + r * 1.0).toFixed(1));
            products.push({
                id,
                name: `${brand} ${tier === 0 ? 'Core' : tier === 1 ? 'Edge' : 'Prime'} ${10 + (i % 15)} ${edition}`,
                brand,
                description: `Experience refined daily performance with the ${brand} ${edition}. Features a vivid high-refresh display, intelligent multi-lens camera system, and rapid charging.`,
                price,
                originalPrice,
                discount,
                category: 'mobile',
                imageUrl: images[0],
                images,
                stock: 10 + Math.floor(r * 60),
                rating,
                reviewsCount: 95 + Math.floor(r * 1600),
                reviews: generateSampleReviews(id, rating, 1),
                seller: sellers[i % sellers.length],
                deliveryBy: deliveryDate(2 + (i % 4)),
                featured: false,
                specs: {
                    Display: tier === 2 ? '6.7" LTPO OLED 120Hz' : tier === 1 ? '6.6" AMOLED 120Hz' : '6.5" FHD+ 90Hz',
                    Processor: tier === 2 ? 'Snapdragon 8 Gen 3' : tier === 1 ? 'Snapdragon 7+ Gen 3' : 'Dimensity 6300',
                    Memory: tier === 2 ? '12GB / 512GB' : tier === 1 ? '8GB / 256GB' : '6GB / 128GB',
                    Camera: tier === 2 ? '108MP OIS Triple' : '50MP AI Dual',
                    Battery: '5000 mAh',
                    Warranty: '1 Year Official'
                },
                createdAt: new Date(now - i * 86400000).toISOString()
            });
        }
    }

    // 24 Accessories
    const accessoryCatalog = [
        'MagSafe Wireless Charger 15W', 'Aramid Fiber Protective Case', 'Sapphire Tempered Glass',
        '100W GaN Fast Charging Adapter', '20000mAh PD Power Bank', 'Braided USB-C to USB-C Cable',
        'Magnetic Car Mount Charger', 'Genuine Leather Wallet Sleeve', 'Foldable Aluminum Phone Stand',
        'Dual-Fan Gaming Cooler', '3-Axis Smartphone Gimbal', 'UV Camera Lens Protector Kit'
    ];
    for (let i = 1; i <= 24; i++) {
        const id = `a${i}`;
        const r = seededRandom(100 + i);
        const brand = brands[(i + 2) % brands.length];
        const title = accessoryCatalog[(i - 1) % accessoryCatalog.length];
        const originalPrice = 699 + (i % 12) * 350;
        const discount = 10 + (i % 20);
        const price = Math.round(originalPrice * (1 - discount / 100));
        const rating = parseFloat((4.0 + r * 0.9).toFixed(1));
        const images = pickImages('accessory', i, 4);
        products.push({
            id,
            name: `${brand} ${title}${i > 12 ? ' Pro' : ''}`,
            brand,
            description: `Precision-crafted ${title.toLowerCase()} from ${brand}, built to protect and supercharge your mobile setup with durable aerospace-grade materials.`,
            price,
            originalPrice,
            discount,
            category: 'accessory',
            imageUrl: images[0],
            images,
            stock: 30 + Math.floor(r * 120),
            rating,
            reviewsCount: 150 + Math.floor(r * 2400),
            reviews: generateSampleReviews(id, rating, 1),
            seller: sellers[i % sellers.length],
            deliveryBy: deliveryDate(2 + (i % 2)),
            featured: i === 5,
            specs: {
                Compatibility: 'Universal USB-C / MagSafe',
                Material: 'Anodized Aluminum & Soft-Touch Polymer',
                Certification: 'CE / BIS Certified',
                Warranty: '1 Year Replacement Warranty'
            },
            createdAt: new Date(now - (48 + i) * 86400000).toISOString()
        });
    }

    // 16 Audio
    const audioCatalog = [
        'ANC Studio Headphones', 'Wireless Earbuds Pro', 'Reference Over-Ear Monitor', 'Hi-Fi Portable Speaker',
        'Spatial Soundbar Mini', 'Open-Ear Sport Buds', 'USB-C Lossless DAC Amp', 'Low-Latency Gaming Headset'
    ];
    for (let i = 1; i <= 16; i++) {
        const id = `au${i}`;
        const r = seededRandom(200 + i);
        const brand = ['Sony', 'Apple', 'Samsung', 'OnePlus', 'Nothing', 'Asus'][i % 6];
        const title = audioCatalog[(i - 1) % audioCatalog.length];
        const originalPrice = 3499 + (i % 8) * 3200;
        const discount = 12 + (i % 15);
        const price = Math.round(originalPrice * (1 - discount / 100));
        const rating = parseFloat((4.2 + r * 0.7).toFixed(1));
        const images = pickImages('audio', i, 4);
        products.push({
            id,
            name: `${brand} ${title} ${i > 8 ? 'Gen 2' : ''}`.trim(),
            brand,
            description: `Immersive ${title.toLowerCase()} with active noise cancellation, adaptive EQ tuning, and ultra-low latency Bluetooth 5.4 streaming.`,
            price,
            originalPrice,
            discount,
            category: 'audio',
            imageUrl: images[0],
            images,
            stock: 18 + Math.floor(r * 65),
            rating,
            reviewsCount: 280 + Math.floor(r * 3100),
            reviews: generateSampleReviews(id, rating, 2),
            seller: sellers[i % sellers.length],
            deliveryBy: deliveryDate(2 + (i % 3)),
            featured: i <= 2,
            specs: {
                Drivers: i % 2 === 0 ? '40mm Titanium Dynamic' : '11mm Dual-Driver',
                ANC: 'Up to 48dB Adaptive',
                Battery: i % 2 === 0 ? '45 Hours Playback' : '36 Hours with Case',
                Codec: 'LDAC / AAC / SBC'
            },
            createdAt: new Date(now - (72 + i) * 86400000).toISOString()
        });
    }

    // 16 Wearables
    const wearableCatalog = [
        'Ultra Titanium Smartwatch', 'AMOLED Fitness Band', 'GPS Multisport Watch', 'Smart Health Ring'
    ];
    for (let i = 1; i <= 16; i++) {
        const id = `w${i}`;
        const r = seededRandom(300 + i);
        const brand = ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Motorola', 'Google'][i % 6];
        const title = wearableCatalog[(i - 1) % wearableCatalog.length];
        const originalPrice = 3999 + (i % 8) * 5500;
        const discount = 10 + (i % 16);
        const price = Math.round(originalPrice * (1 - discount / 100));
        const rating = parseFloat((4.1 + r * 0.8).toFixed(1));
        const images = pickImages('wearable', i, 4);
        products.push({
            id,
            name: `${brand} ${title} S${i}`,
            brand,
            description: `Track every heartbeat, sleep stage, and workout route with the ${brand} ${title}. Water-resistant chassis with vibrant always-on OLED telemetry.`,
            price,
            originalPrice,
            discount,
            category: 'wearable',
            imageUrl: images[0],
            images,
            stock: 8 + Math.floor(r * 50),
            rating,
            reviewsCount: 190 + Math.floor(r * 2200),
            reviews: generateSampleReviews(id, rating, 1),
            seller: sellers[i % sellers.length],
            deliveryBy: deliveryDate(3 + (i % 2)),
            featured: i === 1,
            specs: {
                Display: '1.9" LTPO OLED 2000 nits',
                Sensors: 'ECG, SpO2, Skin Temp, Dual-GPS',
                WaterRating: '5 ATM / IP68',
                Battery: i % 2 === 0 ? '7 Days Typical' : '48 Hours Smart Mode'
            },
            createdAt: new Date(now - (90 + i) * 86400000).toISOString()
        });
    }

    // 12 Tablets
    for (let i = 1; i <= 12; i++) {
        const id = `t${i}`;
        const r = seededRandom(400 + i);
        const brand = ['Apple', 'Samsung', 'Xiaomi', 'OnePlus', 'Lenovo', 'Google'][i % 6];
        const model = i % 2 === 0 ? `Pad Pro ${11 + (i % 3)}"` : `Tab Ultra ${10 + (i % 4)}"`;
        const originalPrice = 24999 + (i % 6) * 14500;
        const discount = 7 + (i % 13);
        const price = Math.round(originalPrice * (1 - discount / 100));
        const rating = parseFloat((4.3 + r * 0.6).toFixed(1));
        const images = pickImages('tablet', i, 4);
        products.push({
            id,
            name: `${brand} ${model}`,
            brand,
            description: `Desktop-class creativity and entertainment on a thin aluminum slate. Features stylus support, quad Dolby Atmos speakers, and ultra-fast Wi-Fi 6E.`,
            price,
            originalPrice,
            discount,
            category: 'tablet',
            imageUrl: images[0],
            images,
            stock: 12 + Math.floor(r * 35),
            rating,
            reviewsCount: 140 + Math.floor(r * 1900),
            reviews: generateSampleReviews(id, rating, 1),
            seller: sellers[i % sellers.length],
            deliveryBy: deliveryDate(3 + (i % 2)),
            featured: false,
            specs: {
                Display: '12.4" 120Hz Liquid OLED',
                Processor: i % 2 === 0 ? 'Apple M4 / Flagship Octa' : 'Snapdragon 8 Gen 3',
                Memory: '12GB / 256GB',
                Audio: 'Quad Spatial Speakers',
                Battery: '10090 mAh'
            },
            createdAt: new Date(now - (110 + i) * 86400000).toISOString()
        });
    }

    return products;
}

module.exports = {
    generateCatalog,
    categoryImages
};
