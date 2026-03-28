document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    // --- INITIAL DATA ---
    const cakes = [
        {
            id: 1,
            name: "Belgian Chocolate Decadence",
            price: 1800,
            category: "chocolate",
            tag: "Popular",
            image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 2,
            name: "Strawberry Dream Chiffon",
            price: 1500,
            category: "custom",
            tag: "New",
            image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 3,
            name: "Classic Wedding Tier",
            price: 4500,
            category: "wedding",
            tag: "Elegant",
            image: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 4,
            name: "Vanilla Bean Cloud",
            price: 1200,
            category: "birthday",
            tag: "Classic",
            image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 5,
            name: "Rich Ganache Truffle",
            price: 2100,
            category: "chocolate",
            tag: "Rich",
            image: "https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 6,
            name: "Pastel Rainbow Bliss",
            price: 2500,
            category: "birthday",
            tag: "Best for Kids",
            image: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&q=80&w=800"
        }
    ];

    // --- UI ELEMENTS ---
    const loader = document.getElementById('loader');
    const loaderBar = document.querySelector('.loader-bar');
    const productsGrid = document.getElementById('products-grid');
    const themeToggle = document.getElementById('theme-toggle');
    const cartBtn = document.getElementById('cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const closeCart = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const cartCount = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeModal = document.getElementById('close-modal');
    const orderForm = document.getElementById('order-form');
    const scrollProgress = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    
    // Customization elements
    const custFlavor = document.getElementById('cust-flavor');
    const custMessage = document.getElementById('cust-message');
    const cakeTextPreview = document.getElementById('cake-text-preview');
    const addCustomBtn = document.getElementById('add-custom-btn');
    const previewImg = document.getElementById('preview-img');

    // --- LOADER ---
    let progress = 0;
    const interval = setInterval(() => {
        progress += 5;
        loaderBar.style.width = `${progress}%`;
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loader.classList.add('fade-out');
                setTimeout(() => {
                    loader.style.display = 'none';
                    initAnimations();
                }, 1000);
            }, 500);
        }
    }, 50);

    // --- RENDER PRODUCTS ---
    function renderProducts(filter = 'all') {
        productsGrid.innerHTML = '';
        const filtered = filter === 'all' ? cakes : cakes.filter(c => c.category === filter);
        
        filtered.forEach((cake, index) => {
            const card = document.createElement('div');
            card.className = 'premium-card';
            card.innerHTML = `
                <div class="card-tag">${cake.tag}</div>
                <div class="card-image-wrapper">
                    <img src="${cake.image}" alt="${cake.name}">
                </div>
                <div class="card-content">
                    <h3>${cake.name}</h3>
                    <div class="card-price">₹${cake.price}</div>
                    <button class="btn btn-primary full-width add-to-cart" data-id="${cake.id}">Add to Cart</button>
                </div>
            `;
            productsGrid.appendChild(card);

            // Entry animation for cards
            gsap.from(card, {
                opacity: 0,
                y: 50,
                duration: 0.8,
                delay: index * 0.1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: productsGrid,
                    start: "top 80%"
                }
            });
        });

        // Add to cart listeners
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                addToCart(id);
            });
        });
    }

    // --- FILTER LOGIC ---
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderProducts(e.target.dataset.filter);
        });
    });

    // --- CART SYSTEM ---
    let cart = JSON.parse(localStorage.getItem('jenz_cart')) || [];

    function addToCart(id, options = null) {
        const item = cakes.find(c => c.id === id);
        if (item) {
            const cartItem = { 
                ...item, 
                cartId: Date.now(), 
                options: options || { size: '1kg', flavor: 'Standard', message: '' } 
            };
            cart.push(cartItem);
            updateCart();
            openCartDrawer();
            
            // Animation for cart counter
            gsap.to(cartCount, { scale: 1.5, duration: 0.2, yoyo: true, repeat: 1 });
        }
    }

    function updateCart() {
        localStorage.setItem('jenz_cart', JSON.stringify(cart));
        cartCount.textContent = cart.length;
        renderCartItems();
        calculateTotal();
    }

    function renderCartItems() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; opacity:0.5; margin-top:50px;">Your basket is empty.</p>';
            return;
        }

        cart.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span>${item.options.size} | ${item.options.flavor}</span>
                </div>
                <div class="cart-item-price">₹${item.price}</div>
                <button class="remove-item" data-cartid="${item.cartId}"><i class="fas fa-trash"></i></button>
            `;
            cartItemsContainer.appendChild(div);
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartId = parseInt(btn.dataset.cartid);
                cart = cart.filter(item => item.cartId !== cartId);
                updateCart();
            });
        });
    }

    function calculateTotal() {
        const total = cart.reduce((sum, item) => sum + item.price, 0);
        cartTotalAmount.textContent = `₹${total.toLocaleString()}`;
    }

    function openCartDrawer() {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('show');
    }

    function closeCartDrawer() {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('show');
    }

    cartBtn.addEventListener('click', openCartDrawer);
    closeCart.addEventListener('click', closeCartDrawer);
    cartOverlay.addEventListener('click', closeCartDrawer);

    // --- ANIMATIONS ---
    function initAnimations() {
        // Hero Reveal
        const tl = gsap.timeline();
        tl.from('.hero-title', { x: -100, opacity: 0, duration: 1.2, ease: "power4.out" })
          .from('.hero-subtitle', { x: -50, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.8")
          .from('.hero-cta .btn', { y: 30, opacity: 0, duration: 0.8, stagger: 0.2 }, "-=0.6")
          .from('.hero-visual', { scale: 0.8, opacity: 0, duration: 1.5, ease: "elastic.out(1, 0.5)" }, "-=1");

        // Floating Hero Cake
        gsap.to('.hero-cake-img', {
            y: -20,
            rotation: 5,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // Mouse move effect on hero
        const heroVisual = document.querySelector('.hero-visual');
        heroVisual.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;
            const x = (clientX - innerWidth / 2) / 25;
            const y = (clientY - innerHeight / 2) / 25;
            gsap.to('.hero-cake-img', { x: x, y: y, duration: 2, ease: "power3.out" });
            gsap.to('.cake-glow', { x: x * 1.5, y: y * 1.5, duration: 2, ease: "power3.out" });
        });

        heroVisual.addEventListener('mouseleave', () => {
            gsap.to('.hero-cake-img', { x: 0, y: 0, duration: 2, ease: "elastic.out(1, 0.3)" });
            gsap.to('.cake-glow', { x: 0, y: 0, duration: 2, ease: "elastic.out(1, 0.3)" });
        });

        // Parallax Items
        gsap.to('.hero-cake-img', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1
            },
            y: 150,
            rotation: 15,
            scale: 1.2
        });

        // Section Headers
        document.querySelectorAll('.section-header').forEach(header => {
            gsap.from(header, {
                scrollTrigger: {
                    trigger: header,
                    start: "top 90%"
                },
                opacity: 0,
                y: 30,
                duration: 1,
                ease: "power2.out"
            });
        });

        // Testimonial Scroll Reveal
        gsap.from('.testimonial-card', {
            scrollTrigger: {
                trigger: '.testimonials',
                start: "top 80%"
            },
            x: 100,
            opacity: 0,
            duration: 1,
            stagger: 0.3
        });
    }

    // --- SCROLL EFFECTS ---
    window.addEventListener('scroll', () => {
        // Navbar Scrolled State
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Scroll Progress
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        scrollProgress.style.width = scrolled + "%";
    });

    // --- THEME TOGGLE ---
    const savedTheme = localStorage.getItem('jenz_theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        localStorage.setItem('jenz_theme', isDark ? 'dark' : 'light');
    });

    // --- CUSTOMIZER ---
    custMessage.addEventListener('input', (e) => {
        cakeTextPreview.textContent = e.target.value;
        gsap.fromTo(cakeTextPreview, { scale: 1.2 }, { scale: 1, duration: 0.3 });
    });

    custFlavor.addEventListener('change', (e) => {
        const flavor = e.target.value;
        if (flavor.includes('Chocolate')) {
            previewImg.src = "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800";
        } else if (flavor.includes('Strawberry')) {
            previewImg.src = "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&q=80&w=800";
        } else {
            previewImg.src = "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&q=80&w=800";
        }
        gsap.from(previewImg, { opacity: 0, scale: 0.9, duration: 0.5 });
    });

    addCustomBtn.addEventListener('click', () => {
        const flavor = custFlavor.value;
        const message = custMessage.value;
        const sizeInput = document.querySelector('input[name="size"]:checked');
        const size = sizeInput ? sizeInput.value : '1kg';

        const customCake = {
            id: 99, // Specific ID for custom
            name: `Custom ${flavor} Cake`,
            price: size === '0.5kg' ? 1000 : size === '1kg' ? 1800 : size === '2kg' ? 3400 : 5000,
            image: previewImg.src,
            options: { flavor, message, size }
        };

        // Standard add to cart logic helper
        const cartId = Date.now();
        cart.push({ ...customCake, cartId });
        updateCart();
        openCartDrawer();
    });

    // --- CHECKOUT ---
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        checkoutModal.classList.add('show');
    });

    closeModal.addEventListener('click', () => {
        checkoutModal.classList.remove('show');
    });

    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) checkoutModal.classList.remove('show');
    });

    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const details = {
            name: document.getElementById('order-name').value,
            phone: document.getElementById('order-phone').value,
            address: document.getElementById('order-address').value,
            date: document.getElementById('order-date').value,
            notes: document.getElementById('order-notes').value || "None"
        };

        // Format items for message
        let itemsText = cart.map(item => {
            return `🍰 Cake: ${item.name}
🔢 Qty: 1
🎨 Flavor: ${item.options.flavor || 'Standard'}
📏 Size: ${item.options.size || '1kg'}
📝 Message: ${item.options.message || 'None'}`;
        }).join('\n\n');

        const message = `🎂 New Cake Order - Jenz Cakes
👤 Name: ${details.name}
📞 Phone: ${details.phone}
${itemsText}
📍 Address: ${details.address}
📅 Delivery Date: ${details.date}
🗒 Notes: ${details.notes}`;

        const encodedMessage = encodeURIComponent(message);
        const waUrl = `https://wa.me/9400774175?text=${encodedMessage}`;
        
        // Open WhatsApp
        window.open(waUrl, '_blank');
        
        // Clear cart after order
        cart = [];
        updateCart();
        checkoutModal.classList.remove('show');
        closeCartDrawer();
        alert('Order sent to WhatsApp! Thank you for choosing Jenz Cakes.');
    });

    // Initial render
    renderProducts();
});
