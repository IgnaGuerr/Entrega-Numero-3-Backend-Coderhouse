const socket = io();
const productsList = document.getElementById("productsList");
const form = document.getElementById("productForm");

socket.on("productsUpdated", (products) => {
  productsList.innerHTML = "";
  products.forEach(p => {
    const li = document.createElement("li");
    li.innerHTML = `${p.title} - $${p.price}
      <button onclick="deleteProduct('${p.id}')">X</button>`;
    productsList.appendChild(li);
  });
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.price = Number(data.price);
  socket.emit("addProduct", data);
  form.reset();
});

function deleteProduct(id) {
  socket.emit("deleteProduct", id);
}
