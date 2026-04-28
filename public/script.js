const API_URL = "http://localhost:3000/api/users";

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const roleInput = document.getElementById("role");
const addBtn = document.getElementById("add-btn");

const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("search-btn");
const resetBtn = document.getElementById("reset-btn");

const usersTable = document.getElementById("users-table");
const message = document.getElementById("message");

async function loadUsers() {
    const response = await fetch(API_URL);
    const users = await response.json();
    renderUsers(users);
}

function renderUsers(users) {
    usersTable.innerHTML = "";

    if (users.length === 0) {
        usersTable.innerHTML = `
      <tr>
        <td colspan="6">Користувачів не знайдено</td>
      </tr>
    `;
        return;
    }

    users.forEach((user) => {
        const row = document.createElement("tr");

        row.innerHTML = `
      <td>${user.id}</td>
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td class="role">${user.role}</td>
      <td>${new Date(user.created_at).toLocaleString()}</td>
      <td>
        <button class="delete-btn" onclick="deleteUser(${user.id})">
          Видалити
        </button>
      </td>
    `;

        usersTable.appendChild(row);
    });
}

addBtn.addEventListener("click", async () => {
    const user = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        role: roleInput.value
    };

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    });

    const result = await response.json();

    message.textContent = result.message;

    if (response.ok) {
        nameInput.value = "";
        emailInput.value = "";
        roleInput.value = "USER";
        await loadUsers();
    }
});

searchBtn.addEventListener("click", async () => {
    const query = searchInput.value.trim();

    const response = await fetch(`${API_URL}/search?q=${query}`);
    const users = await response.json();

    renderUsers(users);
});

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    loadUsers();
});

async function deleteUser(id) {
    await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    await loadUsers();
}

window.addEventListener("DOMContentLoaded", loadUsers);