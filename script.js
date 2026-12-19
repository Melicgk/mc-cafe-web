document.addEventListener("DOMContentLoaded", () => {
    // 1. Header con sombra y botón "Volver arriba" al hacer scroll
    const header = document.getElementById("header");
    const backToTopBtn = document.getElementById("back-to-top");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }

        if (window.scrollY > 350) {
            backToTopBtn.classList.add("visible");
        } else {
            backToTopBtn.classList.remove("visible");
        }
    });

    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // 2. Animaciones suaves al aparecer en pantalla (IntersectionObserver)
    const reveals = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    reveals.forEach(el => revealObserver.observe(el));

    // 3. Filtros de productos
    const filterButtons = document.querySelectorAll(".filtro-btn");
    const productCards = document.querySelectorAll(".producto-card");

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filter = btn.dataset.filter;
            productCards.forEach(card => {
                if (filter === "todos" || card.dataset.category === filter) {
                    card.style.display = "flex";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });

    // 4. Carrito de compras interactivo
    let cart = [];
    const openCartBtn = document.getElementById("open-cart-btn");
    const closeCartBtn = document.getElementById("close-cart-btn");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");
    const toast = document.getElementById("toast");

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2600);
    }

    function openCart() {
        cartDrawer.classList.add("active");
        cartOverlay.classList.add("active");
    }

    function closeCart() {
        cartDrawer.classList.remove("active");
        cartOverlay.classList.remove("active");
    }

    openCartBtn.addEventListener("click", openCart);
    closeCartBtn.addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    function renderCart() {
        cartItemsContainer.innerHTML = "";
        let total = 0;
        let totalQty = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Tu carrito está vacío.</p>';
        } else {
            cart.forEach(item => {
                total += item.price * item.qty;
                totalQty += item.qty;

                const div = document.createElement("div");
                div.className = "cart-item";
                div.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>RD$ ${(item.price * item.qty).toFixed(2)}</span>
                        <div class="cart-item-controls">
                            <button class="qty-btn" data-action="dec" data-id="${item.id}">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                            <button class="remove-btn" data-action="remove" data-id="${item.id}">Eliminar</button>
                        </div>
                    </div>
                `;
                cartItemsContainer.appendChild(div);
            });
        }

        cartCount.textContent = totalQty;
        cartTotal.textContent = `RD$ ${total.toFixed(2)}`;
    }

    document.querySelectorAll(".btn-add").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id;
            const name = btn.dataset.name;
            const price = parseFloat(btn.dataset.price);
            const img = btn.dataset.img;

            const existing = cart.find(item => item.id === id);
            if (existing) {
                existing.qty++;
            } else {
                cart.push({ id, name, price, img, qty: 1 });
            }

            renderCart();
            showToast(`${name} agregado al carrito`);
        });
    });

    cartItemsContainer.addEventListener("click", (e) => {
        const action = e.target.dataset.action;
        const id = e.target.dataset.id;
        if (!action || !id) return;

        const item = cart.find(i => i.id === id);
        if (!item) return;

        if (action === "inc") {
            item.qty++;
        } else if (action === "dec") {
            item.qty--;
            if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
        } else if (action === "remove") {
            cart = cart.filter(i => i.id !== id);
        }

        renderCart();
    });

    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            showToast("Agrega al menos un producto primero");
            return;
        }
        cart = [];
        renderCart();
        closeCart();
        showToast("¡Pedido confirmado! Gracias por elegir M.C Café.");
    });

    // 5. Modal de Cuenta de Usuario
    const openAccountBtn = document.getElementById("open-account-btn");
    const closeAccountBtn = document.getElementById("close-account-btn");
    const accountModal = document.getElementById("account-modal");
    const loginForm = document.getElementById("login-form");
    const loginMsg = document.getElementById("login-msg");

    openAccountBtn.addEventListener("click", () => accountModal.classList.add("active"));
    closeAccountBtn.addEventListener("click", () => accountModal.classList.remove("active"));
    accountModal.addEventListener("click", (e) => {
        if (e.target === accountModal) accountModal.classList.remove("active");
    });

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("user-email").value;
        loginMsg.textContent = `Bienvenido/a, ${email}`;
        setTimeout(() => {
            accountModal.classList.remove("active");
            loginForm.reset();
            loginMsg.textContent = "";
        }, 1600);
    });

    // 6. Estado del horario en tiempo real
    const statusPill = document.getElementById("store-status");
    const now = new Date();
    const day = now.getDay(); // 0 = Domingo, 1-6 = Lunes a Sábado
    const hour = now.getHours() + now.getMinutes() / 60;

    let isOpen = false;
    if (day >= 1 && day <= 6) {
        isOpen = hour >= 7.5 && hour < 17.5;
    } else {
        isOpen = hour >= 8.5 && hour < 13.0;
    }

    if (isOpen) {
        statusPill.textContent = "Abierto ahora";
        statusPill.classList.add("open");
    } else {
        statusPill.textContent = "Cerrado en este momento";
        statusPill.classList.add("closed");
    }
});