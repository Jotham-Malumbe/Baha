/* =========================================
   BAHA TECHNOCOM - MAIN SCRIPT (OPTIMIZED)
   Clean, stable, mobile-safe, beginner-friendly
========================================= */

/* ========= STATE ========= */
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/* ========= DOM ELEMENTS ========= */
const productGrid = document.getElementById("productGrid");
const cartItemsContainer = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const totalPriceEl = document.getElementById("totalPrice");
const emptyCartMessage = document.getElementById("emptyCartMessage");

const searchInput = document.getElementById("searchInput");
const noResults = document.getElementById("noResults");

const deliveryOption = document.getElementById("deliveryOption");
const deliveryDetails = document.getElementById("deliveryDetails");
const deliveryFeeInput = document.getElementById("deliveryFee");

const checkoutBtn = document.getElementById("checkoutBtn");
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

/* ========= INIT ========= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof products !== "undefined") {
        renderProducts(products);
    } else {
        console.error("Products not loaded. Check product.js order.");
    }

    updateCartUI();
    initEvents();
});

/* =========================================
   PRODUCT RENDERING
========================================= */
function renderProducts(list) {
    productGrid.innerHTML = "";

    if (!list || list.length === 0) {
        noResults.classList.remove("hidden");
        return;
    }

    noResults.classList.add("hidden");

    list.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>KES ${product.price}</p>
            <button class="btn add-to-cart">Add to Cart</button>
        `;

        const btn = card.querySelector(".add-to-cart");

        btn.addEventListener("click", () => {
            addToCart(product);
            animateAdd(btn);
            showNotification("Item added to cart");
        });

        productGrid.appendChild(card);
    });
}

/* =========================================
   CART LOGIC
========================================= */
function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
}

function updateCartUI() {
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        emptyCartMessage.style.display = "block";
    } else {
        emptyCartMessage.style.display = "none";
    }

    let subtotal = 0;
    let count = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        count += item.quantity;

        const el = document.createElement("div");
        el.className = "cart-item";

        el.innerHTML = `
            <span>${item.name}</span>
            <div class="cart-item-controls">
                <button data-id="${item.id}" class="decrease">-</button>
                <span>${item.quantity}</span>
                <button data-id="${item.id}" class="increase">+</button>
                <button data-id="${item.id}" class="remove">x</button>
            </div>
        `;

        cartItemsContainer.appendChild(el);
    });

    const finalTotal = applyDelivery(subtotal);

    cartCountEl.textContent = count;
    totalPriceEl.textContent = finalTotal;
}

function updateQuantity(id, type) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    if (type === "increase") {
        item.quantity++;
    } else {
        item.quantity > 1 ? item.quantity-- : removeItem(id);
    }

    saveCart();
    updateCartUI();
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

/* =========================================
   DELIVERY
========================================= */
function applyDelivery(subtotal) {
    let fee = 0;

    if (deliveryOption.value === "delivery") {
        fee = parseInt(deliveryFeeInput.value) || 0;
        deliveryDetails.classList.remove("hidden");
    } else {
        deliveryDetails.classList.add("hidden");
    }

    return subtotal + fee;
}

/* =========================================
   SEARCH
========================================= */
function handleSearch() {
    const query = searchInput.value.toLowerCase();

    const filtered = (products || []).filter(p =>
        p.name.toLowerCase().includes(query)
    );

    renderProducts(filtered);
}

/* =========================================
   CHECKOUT (WHATSAPP)
========================================= */
function handleCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const location = document.getElementById("deliveryLocation").value.trim();
    const deliveryType = deliveryOption.value;
    const fee = parseInt(deliveryFeeInput.value) || 0;

    if (!name || !phone) {
        alert("Please enter your name and phone number.");
        return;
    }

    let message = `*BAHA TECHNOCOM ORDER*\n\n`;
    message += `Name: ${name}\nPhone: ${phone}\n\nItems:\n`;

    let subtotal = 0;

    cart.forEach(item => {
        const total = item.price * item.quantity;
        subtotal += total;
        message += `- ${item.name} x${item.quantity} = KES ${total}\n`;
    });

    message += `\nSubtotal: KES ${subtotal}\n`;

    if (deliveryType === "delivery") {
        message += `Delivery Location: ${location}\n`;
        message += `Delivery Fee: KES ${fee}\n`;
        subtotal += fee;
    } else {
        message += `Pickup: Free\n`;
    }

    message += `\nTOTAL: KES ${subtotal}\n`;

    const url = `https://wa.me/254115652612?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
}

/* =========================================
   UI HELPERS
========================================= */
function animateAdd(button) {
    button.classList.add("added");
    setTimeout(() => button.classList.remove("added"), 300);
}

function showNotification(text) {
    const el = document.createElement("div");

    el.textContent = text;
    el.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #0a7cff;
        color: #fff;
        padding: 10px 16px;
        border-radius: 8px;
        z-index: 9999;
        font-size: 14px;
    `;

    document.body.appendChild(el);

    setTimeout(() => el.remove(), 2000);
}

/* =========================================
   EVENTS
========================================= */
function initEvents() {
    searchInput.addEventListener("input", handleSearch);

    deliveryOption.addEventListener("change", updateCartUI);
    deliveryFeeInput.addEventListener("input", updateCartUI);

    checkoutBtn.addEventListener("click", handleCheckout);

    cartItemsContainer.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;

        const id = Number(btn.dataset.id);

        if (btn.classList.contains("increase")) {
            updateQuantity(id, "increase");
        }

        if (btn.classList.contains("decrease")) {
            updateQuantity(id, "decrease");
        }

        if (btn.classList.contains("remove")) {
            removeItem(id);
        }
    });

    hamburger.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });
}
