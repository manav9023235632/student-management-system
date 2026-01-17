// ================= ADMIN LOGIN SCRIPT =================
console.log("✅ admin-login.js loaded");

function adminLogin() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  // 1️⃣ Validation
  if (!email || !password) {
    alert("Please enter admin email and password");
    return;
  }

  console.log("🔐 Login attempt:", email);

  // 2️⃣ API Call
  fetch("http://localhost:3000/admin-login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  })
    .then((res) => {
      console.log("📡 Response status:", res.status);

      if (!res.ok) {
        throw new Error("Invalid credentials");
      }
      return res.json();
    })
    .then((admin) => {
      console.log("✅ Login success:", admin);

      // 3️⃣ Save admin session (ONLY ONE SOURCE OF TRUTH)
      localStorage.setItem("adminUser", JSON.stringify(admin));

      // 4️⃣ Redirect
      window.location.replace("dashboard.html");
    })
    .catch((err) => {
      console.error("❌ Login failed:", err.message);
      alert("Invalid admin email or password");
    });
}
