// 1a. Array data produk (nama, harga, deskripsi, kategori, dan gambar)
const products = [
    {
        id: 1,
        nama: "Headphone Wireless Pro",
        harga: 750000,
        kategori: "Elektronik",
        deskripsi: "Headphone Bluetooth dengan peredam bising aktif dan baterai tahan hingga 30 jam.",
        gambar: "img/headphone.jpeg"
    },
    {
        id: 2,
        nama: "Kemeja Linen Kasual",
        harga: 245000,
        kategori: "Pakaian",
        deskripsi: "Kemeja berbahan linen premium yang sejuk, nyaman, dan cocok untuk acara santai maupun formal.",
        gambar: "img/kemeja.jpg"
    },
    {
        id: 3,
        nama: "Jam Tangan Minimalis",
        harga: 520000,
        kategori: "Aksesoris",
        deskripsi: "Jam tangan analog dengan tali kulit asli dan desain elegan tahan percikan air.",
        gambar: "img/jam.jpg"
    },
    {
        id: 4,
        nama: "Smartwatch Fitness V2",
        harga: 1250000,
        kategori: "Elektronik",
        deskripsi: "Pantau detak jantung, kualitas tidur, dan aktivitas olahraga harian Anda secara akurat.",
        gambar: "img/smartwatch.webp"
    },
    {
        id: 5,
        nama: "Jaket Denim Klasik",
        harga: 380000,
        kategori: "Pakaian",
        deskripsi: "Jaket denim potongan reguler dengan bahan tebal berkualitas yang awet dan modis.",
        gambar: "img/jaket.jpg"
    },
    {
        id: 6,
        nama: "Kacamata Hitam UV400",
        harga: 165000,
        kategori: "Aksesoris",
        deskripsi: "Lensa polarized dengan perlindungan UV400 maksimal untuk melindungi mata dari sinar matahari.",
        gambar: "img/kacamata.jpeg"
    }
];

// Elemen DOM
const productGrid = document.getElementById('product-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const productCountInfo = document.getElementById('product-count-info');
const cartCountEl = document.getElementById('cart-count');
const toastEl = document.getElementById('cartToast');
const toastMessageEl = document.getElementById('toast-message');
const bsToast = new bootstrap.Toast(toastEl, { delay: 2500 });
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPriceEl = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');

let cart = [];

// Format angka ke mata uang Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

// Menambah produk ke keranjang dan memunculkan Bootstrap Toast
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    updateCartUI();
    toastMessageEl.textContent = `"${product.nama}" ditambahkan ke keranjang!`;
    bsToast.show();
}

// Mengubah jumlah item di keranjang
function updateQty(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }
    updateCartUI();
}

// Menghapus item dari keranjang
function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    updateCartUI();
}

// Memperbarui tampilan Offcanvas Keranjang & Badge
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);

    cartCountEl.textContent = totalItems;
    cartTotalPriceEl.textContent = formatRupiah(totalPrice);
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="text-center text-secondary py-5">
                <p class="mb-0">Keranjang Anda masih kosong.</p>
            </div>
        `;
        return;
    }

    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="d-flex gap-3 align-items-center mb-3 pb-3 border-bottom">
            <img src="${item.gambar}" alt="${item.nama}" class="rounded-3 object-fit-cover flex-shrink-0" style="width: 64px; height: 64px;" onerror="this.src='https://placehold.co/100x100/e2e8f0/64748b?text=Img'">
            <div class="flex-grow-1 min-w-0">
                <h6 class="fw-bold text-dark mb-1 text-truncate">${item.nama}</h6>
                <div class="small fw-semibold text-primary mb-2">${formatRupiah(item.harga)}</div>
                <div class="d-flex align-items-center gap-2">
                    <button onclick="updateQty(${item.id}, -1)" class="btn btn-sm btn-outline-secondary rounded-circle p-0 d-flex align-items-center justify-content-center" style="width: 26px; height: 26px;">-</button>
                    <span class="small fw-bold px-1">${item.qty}</span>
                    <button onclick="updateQty(${item.id}, 1)" class="btn btn-sm btn-outline-secondary rounded-circle p-0 d-flex align-items-center justify-content-center" style="width: 26px; height: 26px;">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="btn btn-sm text-danger p-1" title="Hapus">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    `).join('');
}

// Proses Checkout sederhana
function checkout() {
    if (cart.length === 0) return;
    const totalPrice = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    cart = [];
    updateCartUI();

    const offcanvasEl = document.getElementById('cartOffcanvas');
    const bsOffcanvas = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (bsOffcanvas) bsOffcanvas.hide();

    toastMessageEl.textContent = `Pesanan berhasil! Total: ${formatRupiah(totalPrice)}`;
    bsToast.show();
}

// 1b. Menampilkan daftar produk di halaman menggunakan looping
function renderProducts(productList) {
    productGrid.innerHTML = '';
    productCountInfo.textContent = `Menampilkan ${productList.length} produk`;

    if (productList.length === 0) {
        productGrid.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5 text-secondary bg-white rounded-4 border">
                    Tidak ada produk dalam kategori ini.
                </div>
            </div>
        `;
        return;
    }

    productList.forEach(product => {
        const col = document.createElement('div');
        col.className = 'col-12 col-sm-6 col-lg-4 fade-in';

        col.innerHTML = `
            <div class="card product-card h-100 shadow-sm">
                <div class="product-img-wrapper">
                    <img 
                        src="${product.gambar}" 
                        alt="${product.nama}"
                        onerror="this.src='https://placehold.co/600x400/e2e8f0/64748b?text=Gambar+Tidak+Tersedia'"
                    >
                    <span class="badge rounded-pill bg-white text-primary position-absolute top-0 start-0 m-3 px-3 py-2 shadow-sm fw-bold">
                        ${product.kategori}
                    </span>
                </div>
                <div class="card-body d-flex flex-column p-4">
                    <div class="d-flex align-items-center gap-1 mb-2">
                        <svg width="15" height="15" fill="#fbbf24" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                        <span class="small fw-semibold text-dark">4.9</span>
                        <span class="small text-secondary">&bull; Terlaris</span>
                    </div>
                    <h5 class="card-title fw-bold text-dark mb-2">${product.nama}</h5>
                    <p class="card-text text-secondary small mb-4 flex-grow-1">${product.deskripsi}</p>
                    <div class="d-flex align-items-center justify-content-between pt-3 border-top mt-auto">
                        <div>
                            <div class="text-uppercase text-secondary fw-semibold" style="font-size: 0.7rem; letter-spacing: 0.05em;">Harga</div>
                            <div class="fs-5 fw-bolder text-dark">${formatRupiah(product.harga)}</div>
                        </div>
                        <button 
                            onclick="addToCart(${product.id})"
                            class="btn btn-buy d-flex align-items-center gap-1 px-3 py-2 fw-semibold small"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Beli
                        </button>
                    </div>
                </div>
            </div>
        `;

        productGrid.appendChild(col);
    });
}

// 2. Fitur filter sederhana berdasarkan kategori
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const selectedCategory = button.getAttribute('data-category');

        // Perbarui status aktif pada tombol filter
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.classList.add('bg-white', 'text-secondary');
        });
        button.classList.add('active');
        button.classList.remove('bg-white', 'text-secondary');

        // Filter produk
        if (selectedCategory === 'Semua') {
            renderProducts(products);
        } else {
            const filteredProducts = products.filter(item => item.kategori === selectedCategory);
            renderProducts(filteredProducts);
        }
    });
});

// Tampilkan semua produk saat halaman dimuat
renderProducts(products);