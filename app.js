// ============ MODELO DE DATOS ============

// Función constructora (en lugar de class)
function Producto(id, nombre, precio, stock) {
  this.id = id;
  this.nombre = nombre;
  this.precio = precio;
  this.stock = stock;
}

// Array de productos (podrías cargarlo desde JSON si quisieras)
let productos = [
  new Producto(1, "Laptop", 500000, 5),
  new Producto(2, "Mouse", 8000, 20),
  new Producto(3, "Teclado", 12000, 15),
];

// Carrito (array de objetos)
let carrito = [];

// ============ SELECTORES DEL DOM ============

const contenedorProductos = document.getElementById("lista-productos");
const contenedorCarrito = document.getElementById("lista-carrito");
const totalCarritoTexto = document.getElementById("total-carrito");
const inputBuscador = document.getElementById("buscador");
const formAgregarProducto = document.getElementById("form-agregar-producto");
const mensajeForm = document.getElementById("mensaje-form");
const btnVaciar = document.getElementById("btn-vaciar");

// ============ LOCALSTORAGE ============

const CLAVE_STORAGE = "carrito";

// Cargar carrito desde storage al iniciar
function cargarCarritoDesdeStorage() {
  const data = localStorage.getItem(CLAVE_STORAGE);
  if (data) {
    // Parseo de JSON -> uso map para recrear objetos simples
    const carritoParseado = JSON.parse(data);
    carrito = carritoParseado.map(
      (item) =>
        new Producto(item.id, item.nombre, item.precio, item.stock || 0)
    );
  }
}

// Guardar carrito en storage
function guardarCarritoEnStorage() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(carrito));
}

// ============ RENDERIZADO EN DOM ============

// Renderizar lista de productos
function renderizarProductos(lista) {
  contenedorProductos.innerHTML = ""; // limpio

  // forEach: recorro y creo nodos HTML
  lista.forEach((producto) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${producto.nombre}</h3>
      <p>Precio: $${producto.precio}</p>
      <p>Stock: ${producto.stock}</p>
      <button data-id="${producto.id}">Agregar al carrito</button>
    `;
    contenedorProductos.appendChild(card);
  });
}

// Renderizar carrito
function renderizarCarrito() {
  contenedorCarrito.innerHTML = "";

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = "<p>El carrito está vacío.</p>";
    totalCarritoTexto.textContent = "Total: $0";
    return;
  }

  carrito.forEach((producto) => {
    const item = document.createElement("div");
    item.className = "item-carrito";
    item.innerHTML = `
      <span>${producto.nombre} - $${producto.precio}</span>
      <button class="btn-eliminar" data-id="${producto.id}">Eliminar</button>
    `;
    contenedorCarrito.appendChild(item);
  });

  // Uso de reduce para calcular total
  const total = carrito.reduce((acc, prod) => acc + prod.precio, 0);
  totalCarritoTexto.textContent = `Total: $${total}`;
}

// ============ LÓGICA DEL CARRITO ============

// Agregar producto al carrito por id
function agregarAlCarrito(idProducto) {
  const producto = productos.find((p) => p.id === idProducto);
  if (!producto) return;

  // (Opcional) Validar stock aquí

  carrito.push(producto);
  guardarCarritoEnStorage();
  renderizarCarrito();
}

// Eliminar producto del carrito por id (filter)
function eliminarDelCarrito(idProducto) {
  carrito = carrito.filter((p) => p.id !== idProducto);
  guardarCarritoEnStorage();
  renderizarCarrito();
}

// Vaciar carrito
function vaciarCarrito() {
  carrito = [];
  guardarCarritoEnStorage();
  renderizarCarrito();
}

// ============ EVENTOS ============

// Click en botón "Agregar al carrito" (delegación de eventos)
contenedorProductos.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const id = Number(e.target.dataset.id);
    agregarAlCarrito(id);
  }
});

// Click en botón "Eliminar" dentro del carrito
contenedorCarrito.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-eliminar")) {
    const id = Number(e.target.dataset.id);
    eliminarDelCarrito(id);
  }
});

// Click en "Vaciar carrito"
btnVaciar.addEventListener("click", () => {
  vaciarCarrito();
});

// Buscador de productos (filter)
inputBuscador.addEventListener("input", () => {
  const texto = inputBuscador.value.toLowerCase();

  const filtrados = productos.filter((producto) =>
    producto.nombre.toLowerCase().includes(texto)
  );

  renderizarProductos(filtrados);
});

// Formulario para agregar nuevo producto
formAgregarProducto.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombreInput = document.getElementById("nombre");
  const precioInput = document.getElementById("precio");
  const stockInput = document.getElementById("stock");

  const nombre = nombreInput.value.trim();
  const precio = Number(precioInput.value);
  const stock = Number(stockInput.value);

  mensajeForm.textContent = "";
  mensajeForm.className = "mensaje";

  // Control de ingreso (validaciones básicas)
  if (!nombre || !Number.isFinite(precio) || precio <= 0 || stock < 0) {
    mensajeForm.textContent = "Por favor, completá los campos correctamente.";
    mensajeForm.classList.add("error");
    return;
  }

  // Nuevo id: tomo el máximo id actual y sumo 1 (map para obtener ids)
  const ids = productos.map((p) => p.id);
  const nuevoId = ids.length > 0 ? Math.max(...ids) + 1 : 1;

  const nuevoProducto = new Producto(nuevoId, nombre, precio, stock);
  productos.push(nuevoProducto);

  // Re-render lista completa
  renderizarProductos(productos);

  mensajeForm.textContent = "Producto agregado correctamente.";
  mensajeForm.classList.add("ok");

  // Limpiar formulario
  formAgregarProducto.reset();
});

// ============ INICIALIZACIÓN ============

function init() {
  cargarCarritoDesdeStorage();
  renderizarProductos(productos);
  renderizarCarrito();
}

init();
