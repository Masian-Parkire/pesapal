const apiUrl = "/users";

// DOM Elements
const userForm = document.getElementById("userForm");
const usersTableBody = document.querySelector("#usersTable tbody");

// Fetch and display all users
async function loadUsers() {
  usersTableBody.innerHTML = "";
  const res = await fetch(apiUrl);
  const users = await res.json();

  users.forEach(user => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${user.id}</td>
      <td>${user.email}</td>
      <td>${user.name}</td>
      <td class="actions">
        <button class="update-btn">Update</button>
        <button class="delete-btn">Delete</button>
      </td>
    `;
    // Update button
    tr.querySelector(".update-btn").addEventListener("click", async () => {
      const newName = prompt("Enter new name:", user.name);
      if (newName) {
        await fetch(`${apiUrl}/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newName }),
        });
        loadUsers();
      }
    });

    // Delete button
    tr.querySelector(".delete-btn").addEventListener("click", async () => {
      if (confirm(`Delete user ${user.name}?`)) {
        await fetch(`${apiUrl}/${user.id}`, { method: "DELETE" });
        loadUsers();
      }
    });

    usersTableBody.appendChild(tr);
  });
}

// Handle form submission
userForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(userForm);
  const user = {
    id: Number(formData.get("id")),
    email: formData.get("email"),
    name: formData.get("name"),
  };

  await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });

  userForm.reset();
  loadUsers();
});

// Initial load
loadUsers();
