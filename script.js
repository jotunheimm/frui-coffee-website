// Utility functions for State Management using localStorage
function getState(key, defaultValue) {
    const val = localStorage.getItem('frui_' + key);
    return val ? JSON.parse(val) : defaultValue;
}

function setState(key, value) {
    localStorage.setItem('frui_' + key, JSON.stringify(value));
}

document.addEventListener('DOMContentLoaded', () => {
    // Nav logic
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.top-nav a, .nav-links a');
    
    // Auth Check - Entire site is gated except for login page
    const currentUser = getState('user', null);
    
    if (!currentUser && currentPage !== 'login.html') {
        window.location.href = 'login.html';
        return;
    }

    // Make PROFILE text change if logged in
    const profileLink = Array.from(navLinks).find(l => l.innerText.trim() === 'PROFILE');
    if (profileLink && !currentUser) {
        profileLink.innerText = 'LOGIN';
        profileLink.href = 'login.html';
    }

    // Update cart badges
    function updateCartBadge() {
        const cart = getState('cart', []);
        const badge = document.getElementById('cartBadge');
        if (badge) {
            badge.innerText = cart.length;
            badge.style.display = cart.length > 0 ? 'block' : 'none';
        }
        const checkoutCount = document.getElementById('cartCount');
        if (checkoutCount) {
            checkoutCount.innerText = cart.length;
        }
    }
    updateCartBadge();

    // Login Page Logic
    if (currentPage === 'login.html') {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('loginEmail').value;
                setState('user', { email: email, name: 'Ali Xander' });
                window.location.href = 'index.html';
            });
        }
        
        const googleBtn = document.querySelector('.google-btn');
        if (googleBtn) {
            googleBtn.addEventListener('click', () => {
                setState('user', { email: 'googleuser@example.com', name: 'Google User' });
                window.location.href = 'index.html';
            });
        }
    }

    // Shop Page Carousel & Cart logic
    if (currentPage === 'shop.html') {
        let currentSlide = 0;
        const track = document.getElementById('shopCarouselTrack');
        const items = document.querySelectorAll('.shop-item-card');
        const leftArrow = document.getElementById('shopLeftArrow');
        const rightArrow = document.getElementById('shopRightArrow');
        
        if (track && items.length > 0) {
            function updateCarousel() {
                track.style.transform = `translateX(-${currentSlide * 100}%)`;
            }
            if (leftArrow) leftArrow.addEventListener('click', () => {
                currentSlide = (currentSlide > 0) ? currentSlide - 1 : items.length - 1;
                updateCarousel();
            });
            if (rightArrow) rightArrow.addEventListener('click', () => {
                currentSlide = (currentSlide < items.length - 1) ? currentSlide + 1 : 0;
                updateCarousel();
            });
        }

        function addToCart(card) {
            const title = card.getAttribute('data-title');
            const price = parseFloat(card.getAttribute('data-price'));
            const imgElement = card.querySelector('.shop-image-wrapper img');
            const imgStyle = imgElement && imgElement.getAttribute('style') ? imgElement.getAttribute('style') : '';
            
            const cart = getState('cart', []);
            cart.push({ title, price, imgStyle });
            setState('cart', cart);
            updateCartBadge();
        }

        const buyNowBtns = document.querySelectorAll('.btn-buy-now');
        buyNowBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                addToCart(btn.closest('.shop-item-card'));
                window.location.href = 'checkout.html';
            });
        });

        const toCartBtns = document.querySelectorAll('.btn-to-cart');
        toCartBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                addToCart(btn.closest('.shop-item-card'));
            });
        });
    }

    // Checkout Page Logic
    if (currentPage === 'checkout.html') {
        const cart = getState('cart', []);
        const listContainer = document.getElementById('checkoutItemsList');
        const totalContainer = document.getElementById('checkoutTotalValue');
        
        if (cart.length === 0) {
            if (listContainer) listContainer.innerHTML = '<p style="text-align:center; font-family:\'Glacial Indifference\'; font-size: 1.5rem;">Your shopping bag is empty.</p>';
        } else {
            let html = '';
            let total = 0;
            cart.forEach(item => {
                html += `
                <div class="checkout-item">
                  <div class="checkout-item-img">
                    <img src="assets/icons/Beans (1).png" alt="Beans" style="${item.imgStyle}">
                  </div>
                  <div class="checkout-item-details">
                    <div class="checkout-item-title">${item.title}</div>
                    <div class="checkout-item-weight">10KG</div>
                  </div>
                  <div class="checkout-item-price">$${item.price.toFixed(2)}</div>
                </div>`;
                total += item.price;
            });
            if (listContainer) listContainer.innerHTML = html;
            if (totalContainer) totalContainer.innerText = `$${total.toFixed(2)}`;
        }

        const payBtn = document.getElementById('payPlaceOrderBtn');
        if (payBtn) {
            payBtn.addEventListener('click', () => {
                if (cart.length === 0) {
                    alert('Cart is empty!');
                    return;
                }
                const orders = getState('orders', []);
                
                const newOrder = {
                    id: Math.floor(1000 + Math.random() * 9000),
                    items: cart,
                    name: currentUser ? currentUser.name : 'Guest User',
                    email: currentUser ? currentUser.email : 'guest@example.com',
                    total: cart.reduce((acc, i) => acc + i.price, 0),
                    timestamp: Date.now()
                };
                
                orders.push(newOrder);
                setState('orders', orders);
                setState('cart', []); // clear cart
                
                window.location.href = 'order_tracking.html';
            });
        }
    }

    // Profile Page Logic
    if (currentPage === 'profile.html') {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);

        const cameraBtn = document.querySelector('.camera-btn');
        const avatarContainer = document.querySelector('.avatar-container');
        
        const savedAvatar = getState('avatar', null);
        if (savedAvatar && avatarContainer) {
            avatarContainer.style.background = `url(${savedAvatar}) center/cover`;
            avatarContainer.style.border = '3px solid var(--border-color)';
            avatarContainer.innerHTML = '<style>.avatar-container::after{display:none;}</style>' + avatarContainer.innerHTML;
        }

        if (cameraBtn) cameraBtn.addEventListener('click', () => fileInput.click());
        
        const uploadNewBtn = document.querySelectorAll('.profile-actions .btn-small')[0];
        if (uploadNewBtn) uploadNewBtn.addEventListener('click', () => fileInput.click());

        const deleteBtn = document.querySelectorAll('.profile-actions .btn-small')[1];
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                setState('avatar', null);
                window.location.reload();
            });
        }

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    setState('avatar', event.target.result);
                    window.location.reload();
                };
                reader.readAsDataURL(file);
            }
        });

        // Form Data Logic
        const profileData = getState('profileData', { fname: 'Ali', lname: 'Xander' });
        const inputs = document.querySelectorAll('.form-group input[type="text"], .form-group input[type="email"], .form-group textarea');
        if (inputs.length >= 4) {
            inputs[0].value = profileData.fname || '';
            inputs[1].value = profileData.lname || '';
            inputs[2].value = profileData.email || (currentUser ? currentUser.email : '');
            inputs[3].value = profileData.phone || '';
            if (inputs[4]) inputs[4].value = profileData.address || '';
        }

        const saveBtn = document.querySelector('.page-content .btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                setState('profileData', {
                    fname: inputs[0].value,
                    lname: inputs[1].value,
                    email: inputs[2].value,
                    phone: inputs[3].value,
                    address: inputs[4] ? inputs[4].value : ''
                });
                const activeGender = document.querySelector('.gender-btn .radio-circle[style*="var(--primary)"]');
                setState('gender', activeGender ? activeGender.parentElement.innerText.trim() : 'Male');
                alert('Profile details saved successfully!');
            });
        }

        const genderBtns = document.querySelectorAll('.gender-btn');
        const savedGender = getState('gender', 'Male');
        genderBtns.forEach(btn => {
            const text = btn.innerText.trim();
            const circle = btn.querySelector('.radio-circle');
            if (circle) circle.style.backgroundColor = (text === savedGender) ? 'var(--primary)' : '';

            btn.addEventListener('click', () => {
                genderBtns.forEach(b => { if(b.querySelector('.radio-circle')) b.querySelector('.radio-circle').style.backgroundColor = ''; });
                if(circle) circle.style.backgroundColor = 'var(--primary)';
            });
        });
        
        const sidebarNav = document.querySelector('.sidebar-nav');
        if (sidebarNav) {
            const logoutBtn = document.createElement('a');
            logoutBtn.href = "#";
            logoutBtn.innerHTML = `<span style="width: 30px; display:inline-block; text-align:center;">🚪</span> Logout`;
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('frui_user');
                window.location.href = 'index.html';
            });
            sidebarNav.appendChild(logoutBtn);
        }
    }

    // Customer Tracking
    if (currentPage === 'customer_tracking.html') {
        const tbody = document.querySelector('.tracking-table tbody');
        const orders = getState('orders', []);
        if (tbody) {
            if (orders.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No active orders found.</td></tr>';
            } else {
                tbody.innerHTML = orders.reverse().map(o => `
                    <tr>
                        <td>${o.name}</td>
                        <td>${o.email}</td>
                        <td>${o.items.length} Items (${o.items.map(i => i.title).join(', ')})</td>
                        <td>$${o.total.toFixed(2)}</td>
                        <td><input type="checkbox"></td>
                    </tr>
                `).join('');
            }
        }
    }

    // Order Tracking
    if (currentPage === 'order_tracking.html') {
        const orders = getState('orders', []);
        const contentArea = document.querySelector('.page-content');
        
        if (orders.length === 0) {
            if (contentArea) contentArea.innerHTML = '<h2 style="font-family:\'TT Drugs\'; color:var(--primary);">No Orders</h2><p>You have not placed any orders yet.</p>';
        } else {
            const latestOrder = orders[orders.length - 1]; 
            const titleElement = document.querySelector('.page-content h2');
            if (titleElement) titleElement.innerText = `Order #${latestOrder.id}`;

            const elapsedSecs = (Date.now() - latestOrder.timestamp) / 1000;
            let stagesCompleted = 1; 
            if (elapsedSecs > 10) stagesCompleted = 2; 
            if (elapsedSecs > 20) stagesCompleted = 3; 
            if (elapsedSecs > 30) stagesCompleted = 4; 
            if (elapsedSecs > 40) stagesCompleted = 5; 

            const nodes = document.querySelectorAll('.progress-node');
            nodes.forEach((n, idx) => {
                if (idx < stagesCompleted) {
                    n.classList.add('active');
                    const track = document.querySelector('.progress-track');
                    if (track) {
                        const pct = (idx / 4) * 100;
                        track.style.setProperty('--progress-width', `${pct}%`);
                        track.innerHTML += `<style>.progress-track::after { width: var(--progress-width) !important; }</style>`;
                    }
                } else {
                    n.classList.remove('active');
                }
            });

            const logContainer = document.querySelector('.order-log');
            if (logContainer) {
                const logStages = [
                    { t: 0, desc: 'Order Processed' },
                    { t: 10, desc: 'Order Designing' },
                    { t: 20, desc: 'Order Shipped' },
                    { t: 30, desc: 'Order En Route' },
                    { t: 40, desc: 'Order Arrived' }
                ];
                
                let html = '';
                for (let i = 0; i < stagesCompleted; i++) {
                    const timeStr = new Date(latestOrder.timestamp + logStages[i].t * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
                    html += `
                    <div class="order-log-entry">
                        <div class="time" style="color:var(--primary); width:100px;">${timeStr}</div>
                        <div class="desc" style="font-weight:bold;">${logStages[i].desc}</div>
                    </div>`;
                }
                logContainer.innerHTML = html;
            }
        }
    }
});
