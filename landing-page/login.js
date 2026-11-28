(() => {
  const tabs = Array.from(document.querySelectorAll("[data-mode]"));
  const panels = {
    login: document.getElementById("login-panel"),
    register: document.getElementById("register-panel"),
  };
  const schoolInput = document.getElementById("school-name");
  const schoolHeading = document.getElementById("welcome-school-name");
  const roleInputs = Array.from(document.querySelectorAll('input[name="school-role"]'));
  const loginAction = document.getElementById("login-action");
  const registerAction = document.getElementById("register-action");
  const loginStatus = document.getElementById("login-status");
  const registerStatus = document.getElementById("register-status");

  function setMode(mode) {
    for (const tab of tabs) {
      const selected = tab.dataset.mode === mode;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const [panelMode, panel] of Object.entries(panels)) {
      panel.hidden = panelMode !== mode;
    }
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => setMode(tab.dataset.mode));
  }

  function selectedRole() {
    return roleInputs.find((input) => input.checked)?.value || "";
  }

  function updateRoleActions() {
    const enabled = Boolean(selectedRole());
    loginAction.disabled = !enabled;
    registerAction.disabled = !enabled;
  }

  for (const input of roleInputs) {
    input.addEventListener("change", updateRoleActions);
  }

  schoolInput.addEventListener("input", () => {
    schoolHeading.textContent = schoolInput.value.trim() || "votre établissement";
  });

  // --- LE VRAI CODE DE CONNEXION ---
  loginAction.addEventListener("click", async () => {
    const role = selectedRole();
    if (!role) return;

    // On récupère l'email et le mot de passe
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    
    if (!emailInput || !passwordInput) {
        loginStatus.textContent = "Erreur : champs email ou mot de passe manquants dans le HTML.";
        return;
    }

    const email = emailInput.value;
    const password = passwordInput.value;

    // Correspondance des rôles
    const roleMap = { "Directeur": "director", "Censeur": "censor", "Secrétaire": "secretary" };
    const backendRole = roleMap[role] || role.toLowerCase();

    loginStatus.textContent = "Connexion en cours...";

    try {
      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password, role: backendRole })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("role", data.role);
        localStorage.setItem("name", data.full_name);
        loginStatus.textContent = "Succès ! Redirection...";
        loginStatus.style.color = "green";
        setTimeout(() => { window.location.href = "dashboard.html"; }, 1000);
      } else {
        loginStatus.textContent = data.detail || "Erreur de connexion.";
        loginStatus.style.color = "red";
      }
    } catch (error) {
      loginStatus.textContent = "Impossible de contacter le serveur.";
      loginStatus.style.color = "red";
    }
  });

  const requestedMode = new URLSearchParams(window.location.search).get("mode");
  setMode(requestedMode === "register" ? "register" : "login");
})();
