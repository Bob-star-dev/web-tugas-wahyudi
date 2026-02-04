// Cart functionality
class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
        this.updateCartCount();
    }

    addToCart(product, quantity = 1) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                ...product,
                quantity: quantity
            });
        }
        
        this.saveCart();
        this.updateCartCount();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
    }

    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.saveCart();
            }
        }
        this.updateCartCount();
    }

    getCart() {
        return this.cart;
    }

    getCartCount() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartCount();
    }

    saveCart() {
        localStorage.setItem('shoppingCart', JSON.stringify(this.cart));
    }

    updateCartCount() {
        const cartCountElements = document.querySelectorAll('.cart-count');
        const count = this.getCartCount();
        cartCountElements.forEach(element => {
            element.textContent = count;
            if (count > 0) {
                element.style.display = 'flex';
            } else {
                element.style.display = 'none';
            }
        });
        return count;
    }
}

// Initialize cart when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.shoppingCart = new ShoppingCart();
    
    // Update cart count on all pages
    shoppingCart.updateCartCount();
    
    // If on checkout page, initialize checkout functionality
    if (document.querySelector('.checkout-container')) {
        initializeCheckout();
    }
});

// Initialize checkout page functionality
function initializeCheckout() {
    // Load cart items in checkout page
    const cart = new ShoppingCart();
    const cartItems = cart.getCart();
    
    // If cart is empty, redirect to products page
    if (cartItems.length === 0 && window.location.pathname.includes('checkout.html')) {
        window.location.href = 'index.html';
        return;
    }
    
    // Update order summary in checkout page
    updateOrderSummary(cart);
}

// Update order summary in checkout page
function updateOrderSummary(cart) {
    const orderItemsEl = document.getElementById('orderItems');
    const subtotalEl = document.getElementById('subtotal');
    const totalAmountEl = document.getElementById('totalAmount');
    
    if (!orderItemsEl) return;
    
    // Clear existing items
    orderItemsEl.innerHTML = '';
    
    // Add cart items to order summary
    cart.getCart().forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'order-item';
        itemEl.innerHTML = `
            <img src="${item.image || 'https://via.placeholder.com/80'}" alt="${item.name}">
            <div class="item-details">
                <h4>${item.name}</h4>
                ${item.size ? `<p>Ukuran: ${item.size}</p>` : ''}
                <p>Jumlah: ${item.quantity}</p>
                <div class="item-price">Rp ${formatPrice(item.price * item.quantity)}</div>
            </div>
        `;
        orderItemsEl.appendChild(itemEl);
    });
    
    // Update totals
    subtotalEl.textContent = `Rp ${formatPrice(cart.getCartTotal())}`;
    totalAmountEl.textContent = `Rp ${formatPrice(cart.getCartTotal() + getShippingCost())}`;
}

// Helper function to format price
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Get shipping cost based on selected option
function getShippingCost() {
    const selectedOption = document.querySelector('input[name="delivery"]:checked');
    if (!selectedOption) return 15000; // Default shipping cost
    
    switch(selectedOption.value) {
        case 'regular': return 15000;
        case 'express': return 30000;
        case 'same-day': return 50000;
        default: return 15000;
    }
}

// Add to cart functionality for product pages
document.addEventListener('click', function(e) {
    if (e.target.closest('.add-to-cart')) {
        const button = e.target.closest('.add-to-cart');
        const productCard = button.closest('.product-card');
        
        const product = {
            id: productCard.dataset.id || Date.now(),
            name: productCard.querySelector('.product-title').textContent,
            price: parseInt(productCard.dataset.price) || 0,
            image: productCard.querySelector('.product-image img')?.src || '',
            size: productCard.querySelector('.size-options .selected')?.textContent || ''
        };
        
        window.shoppingCart.addToCart(product);
        
        // Show added to cart notification
        showNotification('Produk ditambahkan ke keranjang');
    }
});

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Add styles if not already added
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background-color: #4CAF50;
                color: white;
                padding: 12px 24px;
                border-radius: 4px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
            }
            
            @keyframes slideIn {
                from { transform: translate(-50%, 100%); opacity: 0; }
                to { transform: translate(-50%, 0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
