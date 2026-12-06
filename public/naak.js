
/* =====================================
   APNA GAON MARKET - JAVASCRIPT
   वेबसाइट के सभी फीचर्स यहाँ काम करेंगे।
===================================== */

// Local Storage से पहले से सेव सामान प्राप्त करना
let products = JSON.parse(localStorage.getItem("gaonProducts")) || [];

// चुनी हुई Category
let selectedCategory = "all";

// HTML के जरूरी Elements
const productContainer = document.getElementById("products");
const searchInput = document.getElementById("search");
const emptyMessage = document.getElementById("emptyMessage");

const productForm = document.getElementById("productForm");
const imageInput = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");

// =====================================
// PRODUCTS SAVE करना
// =====================================

function saveProducts() {
    localStorage.setItem("gaonProducts", JSON.stringify(products));
}

// =====================================
// PRODUCTS DISPLAY करना
// =====================================

function displayProducts() {

    // पहले पुराने Products हटाएँ
    productContainer.innerHTML = "";

    // Search Text प्राप्त करें
    const searchText = searchInput.value.toLowerCase().trim();

    // Products को Filter करना
    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.description.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    // अगर कोई Product नहीं मिला
    emptyMessage.hidden = filteredProducts.length !== 0;

    // हर Product का Card बनाना
    filteredProducts.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        // सुरक्षित तरीके से Text जोड़ना
        const image = document.createElement("img");
        image.className = "product-image";
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("span");
        category.className = "product-category";
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description;

        const price = document.createElement("div");
        price.className = "price";
        price.textContent = "₹" + product.price;

        const seller = document.createElement("div");
        seller.className = "seller-info";
        seller.textContent = "👤 " + product.seller;

        const contact = document.createElement("a");
        contact.className = "contact-btn";
        contact.textContent = "📞 विक्रेता से संपर्क करें";
        contact.onclick= function(){alert(product.phone);};

        // Card में सभी Elements जोड़ना
        info.append(category, name, description, price, seller, contact);
        card.append(image, info);

        productContainer.appendChild(card);
    });
}

// =====================================
// SEARCH FEATURE
// =====================================

searchInput.addEventListener("input", displayProducts);

// =====================================
// CATEGORY FILTER
// =====================================

function filterCategory(category, button) {

    selectedCategory = category;

    // सभी Category Buttons से Active हटाएँ
    document.querySelectorAll(".category").forEach(btn => {
        btn.classList.remove("active");
    });

    // चुनी हुई Category को Active करें
    button.classList.add("active");

    displayProducts();
}

// =====================================
// SELL MODAL OPEN / CLOSE
// =====================================

function openSell() {
    document.getElementById("sellModal").classList.add("show");
}

function closeSell() {
    document.getElementById("sellModal").classList.remove("show");
}

// =====================================
// PROFILE MODAL OPEN / CLOSE
// =====================================

function openProfile() {

    const profileModal = document.getElementById("profileModal");
    const profileDetails = document.getElementById("profileDetails");

    profileDetails.innerHTML = "";

    // इस Browser में सेव किए गए Products
    if (products.length === 0) {
        profileDetails.textContent = "अभी आपने कोई सामान अपलोड नहीं किया है।";
    } else {

        products.forEach(product => {

            const item = document.createElement("div");
            item.className = "profile-item";

            const title = document.createElement("strong");
            title.textContent = product.name + " - ₹" + product.price;

            const seller = document.createElement("p");
            seller.textContent = "विक्रेता: " + product.seller;

            const remove = document.createElement("button");
            remove.textContent = "यह सामान हटाएँ";

            remove.addEventListener("click", () => {
                deleteProduct(product.id);
                openProfile();
            });

            item.append(title, seller, remove);
            profileDetails.appendChild(item);
        });
    }

    profileModal.classList.add("show");
}

function closeProfile() {
    document.getElementById("profileModal").classList.remove("show");
}

// =====================================
// PRODUCT DELETE FEATURE
// =====================================

function deleteProduct(id) {

    const confirmDelete = confirm("क्या आप यह सामान हटाना चाहते हैं?");

    if (!confirmDelete) return;

    products = products.filter(product => product.id !== id);

    saveProducts();
    displayProducts();
}

// =====================================
// IMAGE PREVIEW
// =====================================

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        imagePreview.hidden = true;
        imagePreview.src = "";
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("कृपया केवल Image File चुनें।");
        this.value = "";
        imagePreview.hidden = true;
        return;
    }

    // अधिकतम फोटो साइज 2 MB
    if (file.size > 2 * 1024 * 1024) {
        alert("फोटो का साइज 2 MB से कम रखें।");
        this.value = "";
        imagePreview.hidden = true;
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        imagePreview.src = event.target.result;
        imagePreview.hidden = false;
    };

    reader.readAsDataURL(file);
});

// =====================================
// NEW PRODUCT ADD करना
// =====================================

productForm.addEventListener("submit", function (event) {

    // Page Reload रोकना
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const price = Number(document.getElementById("productPrice").value);
    const category = document.getElementById("productCategory").value;
    const description = document.getElementById("productDescription").value.trim();
    const seller = document.getElementById("sellerName").value.trim();
    const phone = document.getElementById("sellerPhone").value.trim();
    const image = imagePreview.src;

    // जरूरी जानकारी की जाँच
    if (!name || !price || price <= 0 || !category ||
        !description || !seller || !/^[0-9]{10}$/.test(phone) ||
        !image || imagePreview.hidden) {

        alert("कृपया सभी जानकारी सही तरीके से भरें और फोटो चुनें।");
        return;
    }

    // नया Product Object
    const newProduct = {
        id: Date.now(),
        name: name,
        price: price,
        category: category,
        description: description,
        seller: seller,
        phone: phone,
        image: image
    };

    // Product List में जोड़ना
    products.unshift(newProduct);

    // Local Storage में सेव करना
    try {
        saveProducts();
    } catch (error) {
        products.shift();
        alert("Browser की Storage भर गई है। छोटी फोटो चुनें या पुराने सामान हटाएँ।");
        return;
    }

    // स्क्रीन पर नया Product दिखाना
    displayProducts();

    // Form खाली करना
    productForm.reset();

    imagePreview.src = "";
    imagePreview.hidden = true;

    // Modal बंद करना
    closeSell();

    // Market Section पर जाना
    document.getElementById("market").scrollIntoView({
        behavior: "smooth"
    });

    alert("🎉 आपका सामान सफलतापूर्वक अपलोड हो गया!");
});

// =====================================
// MODAL OUTSIDE CLICK
// =====================================

document.querySelectorAll(".modal").forEach(modal => {

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {
            modal.classList.remove("show");
        }
    });
});

// =====================================
// WEBSITE START
// =====================================

// वेबसाइट खुलते ही पहले से सेव सामान दिखाएँ
displayProducts();
