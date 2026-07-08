document.addEventListener("DOMContentLoaded", () => {
  if (!window.App) return;
  Admin.init();
});

const Admin = {
  init() {
    this.bindSidebar();
    this.render();
  },
  state() {
    return App.data;
  },
  save() {
    App.save();
  },
  bindSidebar() {
    document.querySelectorAll("[data-admin-menu]").forEach((button) => {
      button.addEventListener("click", () => document.querySelector(".sidebar")?.classList.toggle("open"));
    });
  },
  render() {
    const page = document.body.dataset.adminPage;
    if (page === "dashboard") this.dashboard();
    if (page === "users") this.users();
    if (page === "books") this.books();
    if (page === "categories") this.categories();
    if (page === "purchases") this.purchases();
    if (page === "messages") this.messages();
    if (page === "settings") this.settings();
  },
  dashboard() {
    const data = this.state();
    const approved = data.purchases.filter((item) => item.payment_status === "approved");
    const stats = {
      users: data.users.length,
      books: data.books.length,
      categories: data.categories.length,
      purchases: data.purchases.length,
      messages: data.messages.length
    };
    Object.entries(stats).forEach(([key, value]) => {
      const node = document.querySelector(`[data-stat="${key}"]`);
      if (node) node.textContent = value;
    });
    const sales = document.querySelector("[data-sales-total]");
    if (sales) {
      const total = approved.reduce((sum, purchase) => {
        const book = data.books.find((item) => item.id === purchase.book_id);
        return sum + Number(book?.price || 0);
      }, 0);
      sales.textContent = App.money(total);
    }
  },
  table(selector, rows, empty = "No records found.") {
    const target = document.querySelector(selector);
    if (!target) return;
    target.innerHTML = rows || `<tr><td colspan="8">${empty}</td></tr>`;
  },
  bindDelete(selector, collectionName, rerender) {
    document.querySelectorAll(selector).forEach((button) => {
      button.addEventListener("click", () => {
        const id = Number(button.dataset.delete);
        App.data[collectionName] = App.data[collectionName].filter((item) => item.id !== id);
        this.save();
        App.toast("Deleted");
        rerender.call(this);
      });
    });
  },
  users() {
    const form = document.querySelector("[data-user-form]");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "true";
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const id = Number(data.get("id"));
        const payload = {
          id: id || App.nextId(App.data.users),
          name: data.get("name"),
          email: data.get("email"),
          password: data.get("password") || "password123",
          role: data.get("role"),
          created_at: new Date().toISOString()
        };
        const index = App.data.users.findIndex((user) => user.id === id);
        if (index >= 0) App.data.users[index] = { ...App.data.users[index], ...payload };
        else App.data.users.push(payload);
        form.reset();
        this.save();
        this.users();
        App.toast("User saved");
      });
    }
    this.table("[data-users-table]", App.data.users.map((user) => `
      <tr>
        <td>${user.id}</td><td>${user.name}</td><td>${user.email}</td><td>${user.role}</td><td>${new Date(user.created_at).toLocaleDateString()}</td>
        <td class="actions"><button class="btn" data-edit-user="${user.id}">Edit</button><button class="btn danger" data-delete="${user.id}">Delete</button></td>
      </tr>
    `).join(""));
    document.querySelectorAll("[data-edit-user]").forEach((button) => {
      button.addEventListener("click", () => {
        const user = App.data.users.find((item) => item.id === Number(button.dataset.editUser));
        if (!user || !form) return;
        form.id.value = user.id;
        form.name.value = user.name;
        form.email.value = user.email;
        form.role.value = user.role;
        form.password.value = "";
      });
    });
    this.bindDelete("[data-users-table] [data-delete]", "users", this.users);
  },
  books() {
    const form = document.querySelector("[data-admin-book-form]");
    const catSelect = form?.querySelector("[name='category']");
    if (catSelect) catSelect.innerHTML = App.data.categories.map((cat) => `<option>${cat.category_name}</option>`).join("");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "true";
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const id = Number(data.get("id"));
        const payload = {
          id: id || App.nextId(App.data.books),
          title: data.get("title"),
          author: data.get("author"),
          category: data.get("category"),
          description: data.get("description"),
          price: Number(data.get("price")),
          rating: Number(data.get("rating") || 4.5),
          image: data.get("image") || "cover-blue",
          pdf: data.get("pdf") || "books_pdf/demo.pdf",
          featured: data.get("featured") === "on",
          created_at: new Date().toISOString()
        };
        const index = App.data.books.findIndex((book) => book.id === id);
        if (index >= 0) App.data.books[index] = { ...App.data.books[index], ...payload };
        else App.data.books.push(payload);
        form.reset();
        this.save();
        this.books();
        App.toast("Book saved");
      });
    }
    this.table("[data-admin-books-table]", App.data.books.map((book) => `
      <tr>
        <td>${book.id}</td><td>${book.title}</td><td>${book.author}</td><td>${book.category}</td><td>${App.money(book.price)}</td><td>${book.rating}</td>
        <td class="actions"><button class="btn" data-edit-book="${book.id}">Edit</button><button class="btn danger" data-delete="${book.id}">Delete</button></td>
      </tr>
    `).join(""));
    document.querySelectorAll("[data-edit-book]").forEach((button) => {
      button.addEventListener("click", () => {
        const book = App.data.books.find((item) => item.id === Number(button.dataset.editBook));
        if (!book || !form) return;
        ["id", "title", "author", "category", "description", "price", "rating", "image", "pdf"].forEach((key) => {
          if (form[key]) form[key].value = book[key];
        });
        form.featured.checked = Boolean(book.featured);
      });
    });
    this.bindDelete("[data-admin-books-table] [data-delete]", "books", this.books);
  },
  categories() {
    const form = document.querySelector("[data-category-form]");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "true";
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const id = Number(data.get("id"));
        const payload = { id: id || App.nextId(App.data.categories), category_name: data.get("category_name") };
        const index = App.data.categories.findIndex((cat) => cat.id === id);
        if (index >= 0) App.data.categories[index] = payload;
        else App.data.categories.push(payload);
        form.reset();
        this.save();
        this.categories();
        App.toast("Category saved");
      });
    }
    this.table("[data-categories-table]", App.data.categories.map((cat) => `
      <tr><td>${cat.id}</td><td>${cat.category_name}</td><td class="actions"><button class="btn" data-edit-category="${cat.id}">Edit</button><button class="btn danger" data-delete="${cat.id}">Delete</button></td></tr>
    `).join(""));
    document.querySelectorAll("[data-edit-category]").forEach((button) => {
      button.addEventListener("click", () => {
        const cat = App.data.categories.find((item) => item.id === Number(button.dataset.editCategory));
        if (!cat || !form) return;
        form.id.value = cat.id;
        form.category_name.value = cat.category_name;
      });
    });
    this.bindDelete("[data-categories-table] [data-delete]", "categories", this.categories);
  },
  purchases() {
    this.table("[data-purchases-table]", App.data.purchases.map((purchase) => {
      const user = App.data.users.find((item) => item.id === purchase.user_id);
      const book = App.data.books.find((item) => item.id === purchase.book_id);
      return `
        <tr>
          <td>${purchase.id}</td><td>${user?.name || "Unknown"}</td><td>${book?.title || "Unknown"}</td><td><span class="status ${purchase.payment_status === "approved" ? "success" : ""}">${purchase.payment_status}</span></td><td>${new Date(purchase.purchase_date).toLocaleDateString()}</td>
          <td class="actions"><button class="btn success" data-approve="${purchase.id}">Approve</button><button class="btn danger" data-delete="${purchase.id}">Delete</button></td>
        </tr>
      `;
    }).join(""));
    document.querySelectorAll("[data-approve]").forEach((button) => {
      button.addEventListener("click", () => {
        const purchase = App.data.purchases.find((item) => item.id === Number(button.dataset.approve));
        if (purchase) purchase.payment_status = "approved";
        this.save();
        this.purchases();
        App.toast("Payment approved");
      });
    });
    this.bindDelete("[data-purchases-table] [data-delete]", "purchases", this.purchases);
  },
  messages() {
    this.table("[data-messages-table]", App.data.messages.map((message) => {
      const user = App.data.users.find((item) => item.id === message.user_id);
      return `
        <tr>
          <td>${message.id}</td><td>${user?.name || "Unknown"}</td><td>${message.subject}</td><td>${message.message}</td><td>${message.reply || "-"}</td><td><span class="status ${message.status === "replied" ? "success" : ""}">${message.status}</span></td>
          <td class="actions"><button class="btn" data-reply="${message.id}">Reply</button><button class="btn danger" data-delete="${message.id}">Delete</button></td>
        </tr>
      `;
    }).join(""));
    document.querySelectorAll("[data-reply]").forEach((button) => {
      button.addEventListener("click", () => {
        const message = App.data.messages.find((item) => item.id === Number(button.dataset.reply));
        const reply = prompt("Reply to user", message?.reply || "");
        if (!message || reply === null) return;
        message.reply = reply;
        message.status = "replied";
        this.save();
        this.messages();
        App.toast("Reply saved");
      });
    });
    this.bindDelete("[data-messages-table] [data-delete]", "messages", this.messages);
  },
  settings() {
    const form = document.querySelector("[data-settings-form]");
    if (!form) return;
    form.siteName.value = App.data.settings.siteName;
    form.theme.value = App.data.settings.theme;
    form.banner.value = App.data.settings.banner;
    if (!form.dataset.bound) {
      form.dataset.bound = "true";
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(form);
        App.data.settings.siteName = data.get("siteName");
        App.data.settings.theme = data.get("theme");
        App.data.settings.banner = data.get("banner");
        this.save();
        App.applySettings();
        App.toast("Settings saved");
      });
      document.querySelector("[data-reset-demo]")?.addEventListener("click", () => {
        App.data = Store.reset();
        App.applySettings();
        window.location.reload();
      });
    }
  }
};
