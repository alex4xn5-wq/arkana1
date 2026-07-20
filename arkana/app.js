// Products Database
const products = [
  {
    id: 1,
    name: "Base Líquida Perfect Skin",
    category: "Rostro",
    price: 3.99,
    image: "assets/base_liquida.jpg",
    rating: 4.8,
    reviews: 124,
    badge: "Más Vendido"
  },
  {
    id: 2,
    name: "Labial Mate Velvet Touch",
    category: "Labios",
    price: 2.49,
    image: "assets/labial_mate.jpg",
    rating: 4.9,
    reviews: 98,
    badge: "Nuevo"
  },
  {
    id: 3,
    name: "Paleta de Sombras Eternal Glow",
    category: "Ojos",
    price: 3.89,
    image: "assets/paleta_sombras.jpg",
    rating: 5.0,
    reviews: 215,
    badge: "Favorito"
  },
  {
    id: 4,
    name: "Rubor Silk Blush compact",
    category: "Rostro",
    price: 1.99,
    image: "assets/rubor.jpg",
    rating: 4.7,
    reviews: 87,
    badge: ""
  },
  {
    id: 5,
    name: "Corrector Líquido Radiant Cover",
    category: "Rostro",
    price: 1.49,
    image: "assets/corrector.jpg",
    rating: 4.6,
    reviews: 64,
    badge: ""
  },
  {
    id: 6,
    name: "Set de Brochas Golden Master",
    category: "Accesorios",
    price: 3.50,
    image: "assets/brochas.jpg",
    rating: 4.9,
    reviews: 152,
    badge: "Profesional"
  }
];

// Cart State
let cart = JSON.parse(localStorage.getItem("arkana_cart")) || [];

// DOM Elements
const bodyElement = document.body;
const headerElement = document.querySelector("header");
const navMenu = document.getElementById("nav-menu");
const mobileToggle = document.getElementById("mobile-toggle");
const mobileToggleIcon = mobileToggle.querySelector("i");

// Search DOM
const searchBtn = document.getElementById("search-btn");
const searchOverlay = document.getElementById("search-overlay");
const searchCloseBtn = document.getElementById("search-close");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");

// Cart DOM
const cartBtn = document.getElementById("cart-btn");
const cartOverlay = document.getElementById("cart-overlay");
const cartCloseBtn = document.getElementById("cart-close");
const cartItemsContainer = document.getElementById("cart-items");
const cartCountBadge = document.getElementById("cart-count");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

// Forms DOM
const contactForm = document.getElementById("contact-form");
const newsletterForm = document.getElementById("newsletter-form");

// ----------------------------------------------------
// Navigation & Layout Interactions
// ----------------------------------------------------

// Scroll Header Effect
window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    headerElement.classList.add("scrolled");
  } else {
    headerElement.classList.remove("scrolled");
  }
});

// Mobile Menu Toggle
mobileToggle.addEventListener("click", () => {
  navMenu.classList.toggle("active");
  if (navMenu.classList.contains("active")) {
    mobileToggleIcon.className = "fas fa-times";
    bodyElement.style.overflow = "hidden"; // Prevent background scroll
  } else {
    mobileToggleIcon.className = "fas fa-bars";
    bodyElement.style.overflow = "";
  }
});

// Close mobile menu on nav link click
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    mobileToggleIcon.className = "fas fa-bars";
    bodyElement.style.overflow = "";
  });
});

// ----------------------------------------------------
// Search Functionality
// ----------------------------------------------------

const openSearch = () => {
  searchOverlay.classList.add("active");
  bodyElement.style.overflow = "hidden";
  setTimeout(() => searchInput.focus(), 300);
};

const closeSearch = () => {
  searchOverlay.classList.remove("active");
  bodyElement.style.overflow = "";
  searchInput.value = "";
  searchResults.innerHTML = "";
};

searchBtn.addEventListener("click", openSearch);
searchCloseBtn.addEventListener("click", closeSearch);
searchOverlay.addEventListener("click", (e) => {
  if (e.target === searchOverlay) closeSearch();
});

// Perform Search
searchInput.addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase().trim();
  searchResults.innerHTML = "";
  
  if (query === "") return;
  
  const filtered = products.filter(product => 
    product.name.toLowerCase().includes(query) || 
    product.category.toLowerCase().includes(query)
  );
  
  if (filtered.length === 0) {
    searchResults.innerHTML = `<div class="cart-empty-message">No se encontraron productos para "${e.target.value}"</div>`;
    return;
  }
  
  filtered.forEach(product => {
    const item = document.createElement("div");
    item.className = "search-result-item";
    item.innerHTML = `
      <div class="search-result-img">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="search-result-info">
        <span class="search-result-name">${product.name}</span>
        <span class="search-result-price">$${product.price.toFixed(2)}</span>
      </div>
      <button class="product-add-btn" style="margin-left: auto; padding: 6px 12px; font-size: 0.65rem;" onclick="addToCart(${product.id}); closeSearch(); openCart();">
        Añadir
      </button>
    `;
    searchResults.appendChild(item);
  });
});

// ----------------------------------------------------
// Shopping Cart Logic
// ----------------------------------------------------

const openCart = () => {
  cartOverlay.classList.add("active");
  bodyElement.style.overflow = "hidden";
  updateCartUI();
};

const closeCart = () => {
  cartOverlay.classList.remove("active");
  if (!navMenu.classList.contains("active") && !searchOverlay.classList.contains("active")) {
    bodyElement.style.overflow = "";
  }
};

cartBtn.addEventListener("click", openCart);
cartCloseBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", (e) => {
  if (e.target === cartOverlay) closeCart();
});

// Add Product to Cart
window.addToCart = (productId) => {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const cartItem = cart.find(item => item.id === productId);
  
  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }
  
  saveCart();
  updateCartUI();
  
  // Show quick notification
  showNotification(`¡${product.name} añadido al carrito!`);
};

// Change Quantity
window.changeQuantity = (productId, change) => {
  const cartItem = cart.find(item => item.id === productId);
  if (!cartItem) return;
  
  cartItem.quantity += change;
  
  if (cartItem.quantity <= 0) {
    cart = cart.filter(item => item.id !== productId);
  }
  
  saveCart();
  updateCartUI();
};

// Remove Product
window.removeFromCart = (productId) => {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
};

// Save Cart to Local Storage
const saveCart = () => {
  localStorage.setItem("arkana_cart", JSON.stringify(cart));
};

// Update Cart User Interface
const updateCartUI = () => {
  cartItemsContainer.innerHTML = "";
  
  let totalItems = 0;
  let subtotal = 0;
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty-message">
        <div class="cart-empty-icon"><i class="fas fa-shopping-bag"></i></div>
        <p>Tu carrito está vacío</p>
      </div>
    `;
    cartCountBadge.style.display = "none";
  } else {
    cartCountBadge.style.display = "flex";
    
    cart.forEach(item => {
      totalItems += item.quantity;
      subtotal += item.price * item.quantity;
      
      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      itemEl.innerHTML = `
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <span class="cart-item-title">${item.name}</span>
          <span class="cart-item-price">$${item.price.toFixed(2)}</span>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
            <span class="cart-qty-val">${item.quantity}</span>
            <button class="cart-qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
        <div class="cart-item-remove" onclick="removeFromCart(${item.id})">
          <i class="far fa-trash-alt"></i>
        </div>
      `;
      cartItemsContainer.appendChild(itemEl);
    });
  }
  
  cartCountBadge.innerText = totalItems;
  cartSubtotalEl.innerText = `$${subtotal.toFixed(2)}`;
  cartTotalEl.innerText = `$${subtotal.toFixed(2)}`;
};

// Finalizar Compra
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Tu carrito está vacío. Agrega productos para comprar.");
    return;
  }
  
  alert("¡Gracias por tu simulación de compra en Arkana! En un entorno real, aquí se abriría la pasarela de pago.");
  cart = [];
  saveCart();
  updateCartUI();
  closeCart();
});

// Initial Cart Update
updateCartUI();

// ----------------------------------------------------
// Scroll Reveal Animations
// ----------------------------------------------------

const revealElements = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");

const revealOnScroll = () => {
  const triggerBottom = window.innerHeight * 0.85;
  
  revealElements.forEach(el => {
    const elTop = el.getBoundingClientRect().top;
    
    if (elTop < triggerBottom) {
      el.classList.add("active");
    }
  });
};

window.addEventListener("scroll", revealOnScroll);
// Run once on page load to reveal elements already in view
window.addEventListener("load", revealOnScroll);

// ----------------------------------------------------
// Toast Notification System
// ----------------------------------------------------

const showNotification = (message) => {
  // Create container if not exists
  let container = document.getElementById("notification-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "notification-container";
    container.style.position = "fixed";
    container.style.bottom = "30px";
    container.style.right = "30px";
    container.style.zIndex = "9999";
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "10px";
    document.body.appendChild(container);
  }
  
  const toast = document.createElement("div");
  toast.style.background = "var(--black-primary, #111111)";
  toast.style.color = "var(--white, #ffffff)";
  toast.style.padding = "16px 24px";
  toast.style.borderRadius = "4px";
  toast.style.boxShadow = "0 10px 30px rgba(0,0,0,0.15)";
  toast.style.fontSize = "0.85rem";
  toast.style.fontWeight = "600";
  toast.style.borderLeft = "4px solid var(--gold-primary, #d4af37)";
  toast.style.transform = "translateY(50px)";
  toast.style.opacity = "0";
  toast.style.transition = "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
  toast.innerText = message;
  
  container.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => {
    toast.style.transform = "translateY(0)";
    toast.style.opacity = "1";
  }, 50);
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.style.transform = "translateY(-20px)";
    toast.style.opacity = "0";
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 3000);
};

// ----------------------------------------------------
// Form Handling
// ----------------------------------------------------

// Newsletter Form Submit
if (newsletterForm) {
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector(".promo-input");
    const email = emailInput.value.trim();
    
    if (email === "") {
      alert("Por favor, ingresa tu correo electrónico.");
      return;
    }
    
    // Simulate successful subscription
    showNotification("¡Te has suscrito con éxito! Disfruta de tu 20% de descuento.");
    emailInput.value = "";
  });
}

// Contact Form Submit
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();
    
    if (name === "" || email === "" || subject === "" || message === "") {
      alert("Por favor, completa todos los campos del formulario.");
      return;
    }
    
    // Simple Email Regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Por favor, ingresa un correo electrónico válido.");
      return;
    }
    
    // Simulate API request
    const submitBtn = contactForm.querySelector("button");
    const originalText = submitBtn.innerText;
    
    submitBtn.innerText = "Enviando...";
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.7";
    
    setTimeout(() => {
      showNotification("¡Mensaje enviado con éxito! Nos contactaremos pronto.");
      contactForm.reset();
      submitBtn.innerText = originalText;
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
    }, 1500);
  });
}
