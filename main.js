const API = "http://localhost:3005/products";

let productsDiv = document.querySelector("#products");
let form = document.querySelector("#form");
let nameInput = document.querySelector("#name");
let priceInput = document.querySelector("#price");
let categoryInput = document.querySelector("#category");
let imageInput = document.querySelector("#image");
let editingId = null;
let button = form.querySelector("button");
let searchInput = document.querySelector("#searchInput");
let categoryFilter = document.querySelector("#categoryFilter");
let allProducts = [];

/* --- GET PRODUCTS --- */
function getProducts() {
    axios.get(API)
        .then(res => {
            allProducts = res.data; // сохраняем все товары
            renderProducts(allProducts); // рендерим карточки
            populateCategories(allProducts); // заполняем фильтр категорий
        });
}

/* --- ADD / UPDATE PRODUCT --- */
form.addEventListener("submit", e => {
    e.preventDefault();

    let productData = {
        name: nameInput.value,
        price: priceInput.value,
        category: categoryInput.value,
        image: imageInput.value
    };

    if (editingId === null) {
        // ADD
        axios.post(API, productData)
            .then(() => {
                getProducts();
                form.reset();
                Swal.fire({ icon: 'success', title: 'Product added', showConfirmButton: false, timer: 1200 });
            });
    } else {
        // UPDATE
        axios.patch(`${API}/${editingId}`, productData)
            .then(() => {
                getProducts();
                form.reset();
                editingId = null;
                button.textContent = "Add Product";
                Swal.fire({ icon: 'success', title: 'Product updated', showConfirmButton: false, timer: 1200 });
            });
    }
});

/* --- DELETE --- */
function deleteProduct(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#38bdf8',
        cancelButtonColor: '#ef4444',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            axios.delete(`${API}/${id}`).then(() => {
                getProducts();
                Swal.fire({ icon: 'success', title: 'Product deleted', showConfirmButton: false, timer: 1200 });
            });
        }
    });
}

/* --- EDIT --- */
function editProduct(id) {
    axios.get(`${API}/${id}`)
        .then(res => {
            let product = res.data;

            nameInput.value = product.name;
            priceInput.value = product.price;
            categoryInput.value = product.category;
            imageInput.value = product.image;

            editingId = id;
            button.textContent = "Update Product";

            // Скролл к форме
            form.scrollIntoView({ behavior: "smooth", block: "start" });

            // Подсветка формы
            form.classList.remove("form-highlight"); // сброс анимации
            void form.offsetWidth; // перезапуск анимации
            form.classList.add("form-highlight");
        });
}

/* --- RENDER PRODUCTS --- */
function renderProducts(products) {
    // Получаем все текущие карточки
    let currentCards = Array.from(productsDiv.children);

    // Скрываем их с анимацией
    currentCards.forEach(card => {
        card.classList.add("hide");
    });

    // После 300мс (время анимации) очищаем контейнер
    setTimeout(() => {
        productsDiv.innerHTML = "";

        products.forEach(product => {
            let card = document.createElement("div");
            card.className = "card hide"; // начинаем с hide

            card.innerHTML = `
                <img src="${product.image}">
                <div class="card-body">
                    <h3>${product.name}</h3>
                    <p>${product.category}</p>
                    <p class="price">$${product.price}</p>
                    <div class="buttons"></div>
                </div>
            `;

            let buttonsDiv = card.querySelector(".buttons");

            let deleteBtn = document.createElement("button");
            deleteBtn.className = "delete";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deleteProduct(product.id));

            let editBtn = document.createElement("button");
            editBtn.className = "edit";
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click", () => editProduct(product.id));

            buttonsDiv.appendChild(deleteBtn);
            buttonsDiv.appendChild(editBtn);

            productsDiv.appendChild(card);

            // Немного задержки для плавного появления
            setTimeout(() => {
                card.classList.remove("hide");
            }, 50);
        });
    }, 300);
}

/* --- POPULATE CATEGORIES --- */
function populateCategories(products) {
    let categories = [...new Set(products.map(p => p.category))]; // уникальные категории
    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.forEach(cat => {
        let option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
}

/* --- FILTER PRODUCTS --- */
function filterProducts() {
    let searchText = searchInput.value.toLowerCase();
    let selectedCategory = categoryFilter.value;

    let filtered = allProducts.filter(product => {
        let matchesName = product.name.toLowerCase().includes(searchText);
        let matchesCategory = selectedCategory === "" || product.category === selectedCategory;
        return matchesName && matchesCategory;
    });

    renderProducts(filtered);
}

/* --- EVENT LISTENERS --- */
searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);

/* --- INITIAL LOAD --- */
getProducts();