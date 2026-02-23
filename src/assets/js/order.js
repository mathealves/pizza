const WHATSAPP_BASE = "https://wa.me/5551998128498?text=";

const cartItemsElement = document.querySelector("#cart-items");
const cartEmptyElement = document.querySelector("#cart-empty");
const cartCountElement = document.querySelector("#cart-count");
const cartTotalElement = document.querySelector("#cart-total");
const clearCartButton = document.querySelector("#cart-clear");
const checkoutLinks = [
  document.querySelector("#checkout-link"),
  document.querySelector("#checkout-link-main")
].filter(Boolean);

const forms = document.querySelectorAll(".add-form");
const cart = new Map();

function formatCurrency(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function getCartTotal() {
  let total = 0;

  for (const item of cart.values()) {
    total += item.unitPrice * item.quantity;
  }

  return total;
}

function getCartQuantity() {
  let quantity = 0;

  for (const item of cart.values()) {
    quantity += item.quantity;
  }

  return quantity;
}

function buildWhatsappMessage() {
  if (!cart.size) {
    return "Olá! Gostaria de fazer um pedido na Bella Forno.";
  }

  const lines = [
    "Olá! Quero finalizar este pedido:",
    ""
  ];

  for (const item of cart.values()) {
    const subtotal = item.unitPrice * item.quantity;
    lines.push(
      `• ${item.quantity}x ${item.name} (${item.size}) - ${formatCurrency(item.unitPrice)} cada = ${formatCurrency(subtotal)}`
    );
  }

  lines.push("");
  lines.push(`Total: ${formatCurrency(getCartTotal())}`);
  lines.push("Pagamento: a combinar");
  lines.push("Obrigado!");

  return lines.join("\n");
}

function updateCheckoutLinks() {
  const encodedMessage = encodeURIComponent(buildWhatsappMessage());

  for (const link of checkoutLinks) {
    link.href = `${WHATSAPP_BASE}${encodedMessage}`;
    link.setAttribute("aria-disabled", cart.size ? "false" : "true");
  }
}

function renderCartItems() {
  cartItemsElement.innerHTML = "";

  if (!cart.size) {
    cartEmptyElement.hidden = false;
    clearCartButton.disabled = true;
  } else {
    cartEmptyElement.hidden = true;
    clearCartButton.disabled = false;

    for (const [key, item] of cart.entries()) {
      const listItem = document.createElement("li");
      const subtotal = item.unitPrice * item.quantity;

      listItem.innerHTML = `<div class="cart-item-main"><span>${item.quantity}x ${item.name}</span><div class="cart-item-meta"><small>${item.size}</small><button class="cart-remove" type="button" data-key="${key}">remover</button></div></div><strong>${formatCurrency(subtotal)}</strong>`;
      cartItemsElement.appendChild(listItem);
    }

    const removeButtons = cartItemsElement.querySelectorAll(".cart-remove");
    for (const removeButton of removeButtons) {
      removeButton.addEventListener("click", () => {
        const key = removeButton.dataset.key;
        if (!key) {
          return;
        }

        cart.delete(key);
        renderCartItems();
      });
    }
  }

  cartCountElement.textContent = String(getCartQuantity());
  cartTotalElement.textContent = formatCurrency(getCartTotal());
  updateCheckoutLinks();
}

function addToCart(name, size, unitPrice, quantity) {
  const key = `${name}__${size}`;
  const existing = cart.get(key);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.set(key, {
      name,
      size,
      unitPrice,
      quantity
    });
  }

  renderCartItems();
}

for (const form of forms) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.dataset.name;
    const sizeSelect = form.querySelector(".size-select");
    const quantityInput = form.querySelector(".qty-input");

    if (!name || !sizeSelect || !quantityInput) {
      return;
    }

    const selectedOption = sizeSelect.options[sizeSelect.selectedIndex];
    const size = selectedOption.value;
    const unitPrice = Number(selectedOption.dataset.price);
    const quantity = Math.max(1, Number(quantityInput.value) || 1);

    addToCart(name, size, unitPrice, quantity);

    quantityInput.value = "1";
  });
}

if (clearCartButton) {
  clearCartButton.addEventListener("click", () => {
    cart.clear();
    renderCartItems();
  });
}

renderCartItems();
