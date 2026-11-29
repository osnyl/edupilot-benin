(() => {
  "use strict";

  const API_BASE = "http://localhost:8000";
  const SCHOOL_ID = "ec085141-1b20-47de-9723-78e9569cd746";
  const TOKEN_KEY = "token";

  // Éléments du DOM
  const viewClasses = document.getElementById("view-classes");
  const viewStudents = document.getElementById("view-students");
  const classList = document.getElementById("class-list");
  const classCount = document.getElementById("class-count");
  const studentTableBody = document.getElementById("student-table-body");
  const studentCount = document.getElementById("student-count");
  const studentStatus = document.getElementById("student-status");
  const studentTableWrap = document.getElementById("student-table-wrap");
  const btnBack = document.getElementById("btn-back");
  const currentClassName = document.getElementById("current-class-name");
  const logoutButton = document.getElementById("logout-button");
  
  // Récupération du token
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    window.location.replace("./login.html");
    return;
  }

  // Configuration des headers avec le token
  const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  // --- FONCTION 1 : Charger les classes ---
  async function loadClasses() {
    classList.innerHTML = "<p style='color:#a1a1aa;'>Chargement des classes...</p>";
    try {
      const res = await fetch(`${API_BASE}/classrooms?school_id=${SCHOOL_ID}`, { headers });
      const classes = await res.json();
      
      classList.innerHTML = "";
      classCount.textContent = classes.length;

      if (classes.length === 0) {
        classList.innerHTML = "<p style='color:#a1a1aa;'>Aucune classe enregistrée.</p>";
        return;
      }

      classes.forEach(classe => {
        const card = document.createElement("div");
        card.className = "class-card";
        card.innerHTML = `
          <h3>${classe.name}</h3>
          <p>Niveau : ${classe.level}</p>
          <p style="color:#a1a1aa; font-size:0.85rem;">Année : ${classe.academic_year}</p>
        `;
        // Au clic, on charge les élèves de cette classe
        card.addEventListener("click", () => loadStudents(classe.id, classe.name));
        classList.appendChild(card);
      });
    } catch (err) {
      classList.innerHTML = "<p style='color:#ef4444;'>Erreur lors du chargement des classes.</p>";
    }
  }

  // --- FONCTION 2 : Charger les élèves d'une classe ---
  async function loadStudents(classroomId, className) {
    viewClasses.hidden = true;
    viewStudents.hidden = false;
    currentClassName.textContent = `Les élèves de ${className}`;
    
    studentStatus.textContent = "Chargement des élèves...";
    studentStatus.hidden = false;
    studentTableWrap.hidden = true;
    studentTableBody.innerHTML = "";

    try {
      const res = await fetch(`${API_BASE}/students?school_id=${SCHOOL_ID}&classroom_id=${classroomId}`, { headers });
      const students = await res.json();
      
      studentStatus.hidden = true;
      studentTableWrap.hidden = false;
      studentCount.textContent = students.length;

      if (students.length === 0) {
        studentStatus.textContent = "Aucun élève dans cette classe.";
        studentStatus.hidden = false;
        studentTableWrap.hidden = true;
        return;
      }

      students.forEach(student => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${student.last_name}</td>
          <td>${student.first_name}</td>
          <td>${student.matricule}</td>
        `;
        studentTableBody.appendChild(tr);
      });
    } catch (err) {
      studentStatus.textContent = "Erreur lors du chargement des élèves.";
      studentStatus.style.color = "#ef4444";
    }
  }

  // --- FONCTION 3 : Retour aux classes ---
  function showClasses() {
    viewStudents.hidden = true;
    viewClasses.hidden = false;
    // On remet le compteur à jour
    classCount.textContent = classList.children.length;
  }

  // --- ÉVÉNEMENTS ---
  logoutButton.addEventListener("click", () => {
    localStorage.clear();
    window.location.replace("./login.html");
  });

  btnBack.addEventListener("click", showClasses);

  // --- LANCEMENT AU DÉMARRAGE ---
  loadClasses();

})();
