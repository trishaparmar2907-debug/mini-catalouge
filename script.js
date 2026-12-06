let selectedCategory = "All";

let searchText = "";

let sortOrder = "";

const productcontainer = document.getElementById("product-container");

const categoryButtons = document.getElementById("category-buttons");

let allProducts = [];

let favourites = JSON.parse(localStorage.getItem("favourites")) || [];




function renderProducts(list) {

    productcontainer.innerHTML = "";


    if (list.length === 0) {

        productcontainer.innerHTML = `
            <div class="no-products">
                <h3>No Products Found!</h3>
                <p>Try searching with a different name or category.</p>
            </div>
        `;

        return;
    }

    list.forEach(function(product) {

        const card = document.createElement("div");

        card.classList.add("product-card");

        card.dataset.id = product.id;

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">

            <h3>${product.name}</h3>

            <p>₹${product.price}</p>

            <button class="wishlist ${favourites.includes(product.id) ? "active" : ""}">
                ${favourites.includes(product.id) ? "♥" : "♡"}
            </button>

            <button class="add-to-cart">Add to Cart</button>
        `;

        productcontainer.appendChild(card);

    });

    

}

function createCategoryButtons() {

    const categories = ["All"];

    allProducts.forEach(function(product) {

        if (!categories.includes(product.category)) {
            categories.push(product.category);
        }

    });

    categoryButtons.innerHTML = "";

    categories.forEach(function(category) {

        const button = document.createElement("button");

        button.textContent = category;

        button.classList.add("category-btn");

        if (category === "All") {
            button.classList.add("active");
        }

        categoryButtons.appendChild(button);

    });

}

categoryButtons.addEventListener("click", function(event) {

    if (event.target.classList.contains("category-btn")) {

        selectedCategory = event.target.textContent;

        const buttons = categoryButtons.querySelectorAll(".category-btn");

        buttons.forEach(function(button) {
            button.classList.remove("active");
        });

        event.target.classList.add("active");

       applyFilters();

    }

});


const searchInput = document.getElementById("search-input");

searchInput.addEventListener("input", function() {

    searchText = searchInput.value;

    applyFilters();

});


const sortProducts = document.getElementById("sort-products");

sortProducts.addEventListener("change", function() {

    sortOrder = sortProducts.value;

    applyFilters();

});




function applyFilters() {

    let filteredProducts = allProducts.filter(function(product) {

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText.toLowerCase());

        return matchesCategory && matchesSearch;

    });

    if (sortOrder === "low-high") {

        filteredProducts.sort(function(a, b) {
            return a.price - b.price;
        });

    } 
    else if (sortOrder === "high-low") {

        filteredProducts.sort(function(a, b) {
            return b.price - a.price;
        });

    }

    renderProducts(filteredProducts);

}

async function loadProducts() {

    try {

        productcontainer.innerHTML = "<p>Loading products...</p>";

        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        const products = await response.json();

        allProducts = products;

        createCategoryButtons();

        applyFilters();

    } 
    catch (error) {

        console.log(error);

        productcontainer.innerHTML = `
            <div class="error-message">
                <p>Unable to load products. Please try again.</p>
                <button id="retry-button">Retry</button>
            </div>
        `;

    }

}

productcontainer.addEventListener("click", function(event) {

    if (event.target.id === "retry-button") {
        loadProducts();
    }

});

loadProducts();




const cartcount = document.getElementById("cart-count");

const cartitems = document.getElementById("cart-items");

const carttotal = document.getElementById("cart-total");

let cart = [];


function displaycart() {

    cartitems.innerHTML = "";

    cart.forEach(function(item) {

        const div = document.createElement("div");

        div.innerHTML = `
            <h3>${item.name}</h3>

            <p>Price: ₹${item.price}</p>

            <button class="decrease">-</button>

            <span>${item.quantity}</span>

            <button class="increase">+</button>

            <p>Subtotal: ₹${item.price * item.quantity}</p>

            <button class="remove-btn">Remove</button>
        `;

        const increasebutton = div.querySelector(".increase");

        const decreasebutton = div.querySelector(".decrease");

        const removebutton = div.querySelector(".remove-btn");


        

        increasebutton.addEventListener("click", function() {

            item.quantity++;

            updatecartcount();
            updatecarttotal();
            displaycart();

        });


        

        decreasebutton.addEventListener("click", function() {

            if (item.quantity > 1) {

                item.quantity--;

            } else {

                cart = cart.filter(function(product) {
                    return product.id !== item.id;
                });

            }

            updatecartcount();
            updatecarttotal();
            displaycart();

        });


        

        removebutton.addEventListener("click", function() {

            cart = cart.filter(function(product) {
                return product.id !== item.id;
            });

            updatecartcount();
            updatecarttotal();
            displaycart();

        });

        cartitems.appendChild(div);

    });

}




function updatecartcount() {

    let totalitems = 0;

    cart.forEach(function(item) {

        totalitems += item.quantity;

    });

    cartcount.textContent = totalitems;

}




function updatecarttotal() {

    let total = 0;

    cart.forEach(function(item) {

        total += item.price * item.quantity;

    });

    carttotal.textContent = total;

}




productcontainer.addEventListener("click", function(event) {

    if (event.target.classList.contains("add-to-cart")) {

        const productcard = event.target.closest(".product-card");

        const productid = Number(productcard.dataset.id);

        const product = allProducts.find(function(item) {
            return item.id === productid;
        });

        const existingproduct = cart.find(function(item) {
            return item.id === productid;
        });

        if (existingproduct) {

            existingproduct.quantity++;

        } else {

            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1
            });

        }

        updatecartcount();
        updatecarttotal();
        displaycart();

        console.log(cart);

    }

});




function updateWishlistCount() {

    const wishlistCount = document.getElementById("wishlist-count");

    wishlistCount.textContent = favourites.length;

}




productcontainer.addEventListener("click", function(event) {

    if (event.target.classList.contains("wishlist")) {

        const productcard = event.target.closest(".product-card");

        const productid = Number(productcard.dataset.id);

        if (favourites.includes(productid)) {

            favourites = favourites.filter(function(id) {
                return id !== productid;
            });

            event.target.textContent = "♡";

            event.target.classList.remove("active");

        } else {

            favourites.push(productid);

            event.target.textContent = "♥";

            event.target.classList.add("active");

        }

        localStorage.setItem("favourites", JSON.stringify(favourites));

        updateWishlistCount();

    }

});




updateWishlistCount();





const contactForm = document.getElementById("contact-form");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");

const successMessage = document.getElementById("success-message");


function showError(input, message) {

    const formGroup = input.parentElement;

    const error = formGroup.querySelector(".error");

    error.textContent = message;

}


contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    let isValid = true;

    
    if (nameInput.value.trim().length < 3) {

        showError(nameInput, "Name must contain at least 3 characters.");

        isValid = false;

    } else {

        showError(nameInput, "");

    }

    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(emailInput.value.trim())) {

        showError(emailInput, "Please enter a valid email.");

        isValid = false;

    } else {

        showError(emailInput, "");

    }

    
    const phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(phoneInput.value.trim())) {

        showError(phoneInput, "Phone number must contain 10 digits.");

        isValid = false;

    } else {

        showError(phoneInput, "");

    }

    
    if (isValid) {

        successMessage.textContent = "Your message has been submitted successfully!";

        contactForm.reset();

    } else {

        successMessage.textContent = "";

    }

});