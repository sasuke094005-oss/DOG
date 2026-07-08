const Store = {
  key: "obs_mvp_state",
  defaults() {
    const now = new Date().toISOString();
    return {
      settings: {
        siteName: "Online Book Reading System",
        theme: "dark",
        logo: "",
        banner: "Read, buy, and manage digital books in one focused workspace."
      },
      currentUserId: 1,
      users: [
        { id: 1, name: "Aung Reader", email: "reader@example.com", password: "password123", role: "user", created_at: now },
        { id: 2, name: "Admin", email: "admin@example.com", password: "admin123", role: "admin", created_at: now }
      ],
      categories: [
        { id: 1, category_name: "Programming" },
        { id: 2, category_name: "Business" },
        { id: 3, category_name: "Design" },
        { id: 4, category_name: "Fiction" },
        { id: 5, category_name: "Education" }
      ],
      books: [
        {
          id: 1,
          title: "JavaScript Mastery",
          author: "Nora Vale",
          category: "Programming",
          description: "A practical path through modern JavaScript, browser APIs, and application patterns.",
          price: 12.99,
          rating: 4.8,
          image: "cover-blue",
          pdf: "books_pdf/javascript-mastery.pdf",
          featured: true,
          created_at: now
        },
        {
          id: 2,
          title: "Product Thinking",
          author: "Maya Chen",
          category: "Business",
          description: "Learn how teams discover real customer needs and shape products people keep using.",
          price: 9.5,
          rating: 4.6,
          image: "cover-green",
          pdf: "books_pdf/product-thinking.pdf",
          featured: true,
          created_at: now
        },
        {
          id: 3,
          title: "Interfaces That Work",
          author: "Eli Morgan",
          category: "Design",
          description: "A compact guide to building clean, responsive interfaces for everyday workflows.",
          price: 14.0,
          rating: 4.7,
          image: "cover-red",
          pdf: "books_pdf/interfaces-that-work.pdf",
          featured: false,
          created_at: now
        },
        {
          id: 4,
          title: "The Midnight Archive",
          author: "R. I. Lane",
          category: "Fiction",
          description: "A quiet mystery about a hidden library and the people whose stories keep it alive.",
          price: 7.25,
          rating: 4.4,
          image: "cover-gold",
          pdf: "books_pdf/midnight-archive.pdf",
          featured: true,
          created_at: now
        },
        {
          id: 5,
          title: "Learning Systems",
          author: "Samuel Hart",
          category: "Education",
          description: "Methods for planning, studying, reviewing, and measuring learning progress.",
          price: 8.75,
          rating: 4.5,
          image: "cover-blue",
          pdf: "books_pdf/learning-systems.pdf",
          featured: false,
          created_at: now
        },
        {
          id: 6,
          title: "Node API Handbook",
          author: "Priya Shah",
          category: "Programming",
          description: "Build secure Express APIs with routing, validation, authentication, and storage.",
          price: 16.99,
          rating: 4.9,
          image: "cover-green",
          pdf: "books_pdf/node-api-handbook.pdf",
          featured: false,
          created_at: now
        }
      ],
      purchases: [
        { id: 1, user_id: 1, book_id: 1, payment_status: "approved", purchase_date: now, progress: 42 },
        { id: 2, user_id: 1, book_id: 4, payment_status: "pending", purchase_date: now, progress: 8 }
      ],
      messages: [
        { id: 1, user_id: 1, subject: "PDF access", message: "Can you check my purchased book access?", reply: "Your JavaScript Mastery access is active.", status: "replied", created_at: now }
      ],
      history: [{ user_id: 1, book_id: 1, read_at: now }]
    };
  },
  read() {
    const raw = localStorage.getItem(this.key);
    if (!raw) {
      const data = this.defaults();
      this.write(data);
      return data;
    }
    return JSON.parse(raw);
  },
  write(data) {
    localStorage.setItem(this.key, JSON.stringify(data));
  },
  reset() {
    localStorage.removeItem(this.key);
    return this.read();
  }
};

const App = {
  data: Store.read(),
  init() {
    this.applySettings();
    this.bindNavigation();
    this.bindAuth();
    this.bindThemeButtons();
    this.renderByPage();
  },
  save() {
    Store.write(this.data);
  },
  currentUser() {
    return this.data.users.find((user) => user.id === this.data.currentUserId) || this.data.users[0];
  },
  nextId(collection) {
    return collection.length ? Math.max(...collection.map((item) => Number(item.id))) + 1 : 1;
  },
  money(value) {
    return `$${Number(value || 0).toFixed(2)}`;
  },
  toast(message) {
    let holder = document.querySelector(".toast");
    if (!holder) {
      holder = document.createElement("div");
      holder.className = "toast";
      document.body.appendChild(holder);
    }
    const item = document.createElement("div");
    item.textContent = message;
    holder.appendChild(item);
    setTimeout(() => item.remove(), 2600);
  },
  applySettings() {
    document.body.classList.toggle("light", this.data.settings.theme === "light");
    document.querySelectorAll("[data-site-name]").forEach((node) => {
      node.textContent = this.data.settings.siteName;
    });
    document.querySelectorAll("[data-banner-text]").forEach((node) => {
      node.textContent = this.data.settings.banner;
    });
  },
  bindNavigation() {
    document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const target = document.querySelector(button.dataset.menuToggle);
        target?.classList.toggle("open");
      });
    });
    document.querySelectorAll("[data-logout]").forEach((button) => {
      button.addEventListener("click", () => {
        this.data.currentUserId = 1;
        this.save();
        this.toast("Logged out");
        setTimeout(() => (window.location.href = button.dataset.logout || "login.html"), 400);
      });
    });
  },
  bindThemeButtons() {
    document.querySelectorAll("[data-toggle-theme]").forEach((button) => {
      button.addEventListener("click", () => {
        this.data.settings.theme = this.data.settings.theme === "dark" ? "light" : "dark";
        this.save();
        this.applySettings();
      });
    });
  },
  bindAuth() {
    const login = document.querySelector("[data-login-form]");
    if (login) {
      login.addEventListener("submit", (event) => {
        event.preventDefault();
        const form = new FormData(login);
        const user = this.data.users.find((item) => item.email === form.get("email") && item.password === form.get("password"));
        if (!user) return this.toast("Invalid email or password");
        if (login.dataset.loginForm === "admin" && user.role !== "admin") return this.toast("Admin access required");
        this.data.currentUserId = user.id;
        this.save();
        window.location.href = login.dataset.loginForm === "admin" ? "dashboard.html" : "index.html";
      });
    }

    const register = document.querySelector("[data-register-form]");
    if (register) {
      register.addEventListener("submit", (event) => {
        event.preventDefault();
        const form = new FormData(register);
        if (form.get("password") !== form.get("confirm")) return this.toast("Passwords do not match");
        if (this.data.users.some((user) => user.email === form.get("email"))) return this.toast("Email already exists");
        const user = {
          id: this.nextId(this.data.users),
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          role: "user",
          created_at: new Date().toISOString()
        };
        this.data.users.push(user);
        this.data.currentUserId = user.id;
        this.save();
        window.location.href = "index.html";
      });
    }

    const forgot = document.querySelector("[data-forgot-form]");
    if (forgot) {
      forgot.addEventListener("submit", (event) => {
        event.preventDefault();
        this.toast("Password reset link simulated for this prototype");
      });
    }
  },
  bookCover(book) {
    return `<div class="cover-art book-cover ${book.image || "cover-blue"}"><span>${book.category}</span><strong>${book.title}</strong><span>${book.author}</span></div>`;
  },
  bookCard(book) {
    const purchased = this.hasApprovedPurchase(book.id);
    return `
      <article class="card book-card">
        ${this.bookCover(book)}
        <div>
          <h3>${book.title}</h3>
          <div class="book-meta">${book.author} - ${book.category}</div>
        </div>
        <div class="actions">
          <span class="price">${this.money(book.price)}</span>
          <span class="rating">${book.rating} / 5</span>
        </div>
        <div class="actions">
          <a class="btn" href="details.html?id=${book.id}">Details</a>
          ${purchased ? `<a class="btn success" href="library.html?read=${book.id}">Read</a>` : `<button class="btn primary" data-buy="${book.id}">Buy</button>`}
        </div>
      </article>
    `;
  },
  hasApprovedPurchase(bookId, userId = this.currentUser().id) {
    return this.data.purchases.some((item) => item.user_id === userId && item.book_id === bookId && item.payment_status === "approved");
  },
  bindBuyButtons() {
    document.querySelectorAll("[data-buy]").forEach((button) => {
      button.addEventListener("click", () => {
        const bookId = Number(button.dataset.buy);
        const existing = this.data.purchases.find((item) => item.user_id === this.currentUser().id && item.book_id === bookId);
        if (existing) {
          existing.payment_status = "approved";
          existing.purchase_date = new Date().toISOString();
        } else {
          this.data.purchases.push({
            id: this.nextId(this.data.purchases),
            user_id: this.currentUser().id,
            book_id: bookId,
            payment_status: "approved",
            purchase_date: new Date().toISOString(),
            progress: 1
          });
        }
        this.save();
        this.toast("Purchase approved for demo");
        setTimeout(() => window.location.reload(), 450);
      });
    });
  },
  renderBooks(targetSelector, books) {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    target.innerHTML = books.length ? books.map((book) => this.bookCard(book)).join("") : `<div class="empty">No books found.</div>`;
    this.bindBuyButtons();
  },
  filterBooks() {
    const search = (document.querySelector("[data-book-search]")?.value || "").toLowerCase();
    const category = document.querySelector("[data-category-filter]")?.value || "all";
    const sort = document.querySelector("[data-sort-books]")?.value || "latest";
    let books = this.data.books.filter((book) => {
      const matchSearch = [book.title, book.author, book.category].join(" ").toLowerCase().includes(search);
      const matchCategory = category === "all" || book.category === category;
      return matchSearch && matchCategory;
    });
    if (sort === "price-low") books = books.sort((a, b) => a.price - b.price);
    if (sort === "price-high") books = books.sort((a, b) => b.price - a.price);
    if (sort === "rating") books = books.sort((a, b) => b.rating - a.rating);
    this.renderBooks("[data-books-grid]", books);
  },
  renderBookPage() {
    const categoryFilter = document.querySelector("[data-category-filter]");
    if (categoryFilter) {
      categoryFilter.innerHTML = `<option value="all">All Categories</option>` + this.data.categories.map((cat) => `<option value="${cat.category_name}">${cat.category_name}</option>`).join("");
    }
    this.filterBooks();
    ["[data-book-search]", "[data-category-filter]", "[data-sort-books]"].forEach((selector) => {
      document.querySelector(selector)?.addEventListener("input", () => this.filterBooks());
    });
  },
  renderHome() {
    this.renderBooks("[data-featured-books]", this.data.books.filter((book) => book.featured).slice(0, 4));
    this.renderBooks("[data-latest-books]", [...this.data.books].reverse().slice(0, 4));
    const cats = document.querySelector("[data-categories]");
    if (cats) {
      cats.innerHTML = this.data.categories.map((cat) => `<a class="card chip" href="books.html?category=${encodeURIComponent(cat.category_name)}">${cat.category_name}</a>`).join("");
    }
    const homeSearch = document.querySelector("[data-home-search]");
    if (homeSearch) {
      homeSearch.addEventListener("input", () => {
        const term = homeSearch.value.toLowerCase();
        this.renderBooks("[data-featured-books]", this.data.books.filter((book) => [book.title, book.author, book.category].join(" ").toLowerCase().includes(term)).slice(0, 4));
      });
    }
  },
  renderDetails() {
    const holder = document.querySelector("[data-book-details]");
    if (!holder) return;
    const id = Number(new URLSearchParams(location.search).get("id") || this.data.books[0].id);
    const book = this.data.books.find((item) => item.id === id) || this.data.books[0];
    const purchased = this.hasApprovedPurchase(book.id);
    holder.innerHTML = `
      <div class="split">
        <div class="card">${this.bookCover(book)}</div>
        <div class="card">
          <p class="eyebrow">${book.category}</p>
          <h1>${book.title}</h1>
          <p>${book.description}</p>
          <p><strong>Author:</strong> ${book.author}</p>
          <p><strong>Rating:</strong> <span class="rating">${book.rating} / 5</span></p>
          <p><strong>Price:</strong> <span class="price">${this.money(book.price)}</span></p>
          <div class="actions">
            <button class="btn primary" data-buy="${book.id}">Buy Book</button>
            ${purchased ? `<a class="btn success" href="library.html?read=${book.id}">Read Book</a>` : `<span class="status">Read unlocks after purchase</span>`}
          </div>
        </div>
      </div>
    `;
    this.bindBuyButtons();
  },
  renderLibrary() {
    const readId = Number(new URLSearchParams(location.search).get("read"));
    const reader = document.querySelector("[data-reader]");
    const purchases = this.data.purchases.filter((item) => item.user_id === this.currentUser().id && item.payment_status === "approved");
    this.renderBooks("[data-library-books]", purchases.map((purchase) => this.data.books.find((book) => book.id === purchase.book_id)).filter(Boolean));
    const history = document.querySelector("[data-reading-history]");
    if (history) {
      const rows = this.data.history.filter((item) => item.user_id === this.currentUser().id).map((item) => {
        const book = this.data.books.find((entry) => entry.id === item.book_id);
        return `<tr><td>${book?.title || "Unknown"}</td><td>${new Date(item.read_at).toLocaleString()}</td><td><a class="btn" href="library.html?read=${item.book_id}">Continue</a></td></tr>`;
      }).join("");
      history.innerHTML = rows || `<tr><td colspan="3">No reading history yet.</td></tr>`;
    }
    if (reader && readId) {
      const book = this.data.books.find((item) => item.id === readId);
      if (!book || !this.hasApprovedPurchase(readId)) {
        reader.innerHTML = `<div class="empty">Purchase this book before reading.</div>`;
        return;
      }
      const purchase = this.data.purchases.find((item) => item.user_id === this.currentUser().id && item.book_id === readId);
      purchase.progress = Math.min(100, Number(purchase.progress || 0) + 9);
      this.data.history.unshift({ user_id: this.currentUser().id, book_id: readId, read_at: new Date().toISOString() });
      this.data.history = this.data.history.slice(0, 20);
      this.save();
      reader.innerHTML = `
        <div class="reader-frame">
          <div class="reader-page">
            <p class="eyebrow">${book.category}</p>
            <h2>${book.title}</h2>
            <p>${book.description}</p>
            <p>This MVP simulates a PDF reader. In the backend version, this panel would securely stream or embed ${book.pdf} for purchased users.</p>
            <p>Reading progress: ${purchase.progress}%</p>
          </div>
        </div>
      `;
    }
  },
  renderProfile() {
    const user = this.currentUser();
    const form = document.querySelector("[data-profile-form]");
    if (form) {
      form.name.value = user.name;
      form.email.value = user.email;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        user.name = data.get("name");
        user.email = data.get("email");
        if (data.get("password")) user.password = data.get("password");
        this.save();
        this.toast("Profile updated");
      });
    }
    const purchases = document.querySelector("[data-purchase-history]");
    if (purchases) {
      purchases.innerHTML = this.data.purchases.filter((item) => item.user_id === user.id).map((item) => {
        const book = this.data.books.find((entry) => entry.id === item.book_id);
        return `<tr><td>${book?.title || "Unknown"}</td><td>${item.payment_status}</td><td>${new Date(item.purchase_date).toLocaleDateString()}</td><td>${book ? this.money(book.price) : "-"}</td></tr>`;
      }).join("") || `<tr><td colspan="4">No purchases yet.</td></tr>`;
    }
  },
  renderContact() {
    const form = document.querySelector("[data-contact-form]");
    if (form) {
      form.name.value = this.currentUser().name;
      form.email.value = this.currentUser().email;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        this.data.messages.unshift({
          id: this.nextId(this.data.messages),
          user_id: this.currentUser().id,
          subject: data.get("subject"),
          message: data.get("message"),
          reply: "",
          status: "open",
          created_at: new Date().toISOString()
        });
        this.save();
        form.reset();
        this.toast("Message sent to admin");
        this.renderContact();
      });
    }
    const replies = document.querySelector("[data-user-messages]");
    if (replies) {
      replies.innerHTML = this.data.messages.filter((item) => item.user_id === this.currentUser().id).map((item) => `
        <tr><td>${item.subject}</td><td>${item.message}</td><td>${item.reply || "Waiting for reply"}</td><td><span class="status ${item.status === "replied" ? "success" : ""}">${item.status}</span></td></tr>
      `).join("") || `<tr><td colspan="4">No messages yet.</td></tr>`;
    }
  },
  renderByPage() {
    const page = document.body.dataset.page;
    if (page === "home") this.renderHome();
    if (page === "books") this.renderBookPage();
    if (page === "details") this.renderDetails();
    if (page === "library") this.renderLibrary();
    if (page === "profile") this.renderProfile();
    if (page === "contact") this.renderContact();
  }
};

window.Store = Store;
window.App = App;
document.addEventListener("DOMContentLoaded", () => App.init());
