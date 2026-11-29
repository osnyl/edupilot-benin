document.addEventListener("DOMContentLoaded", async () => {
    const API_BASE = "http://localhost:8000";
    const SCHOOL_ID = "ec085141-1b20-47de-9723-78e9569cd746";
    const classList = document.getElementById("class-list");

    // Récupération du token
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.replace("./login.html");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/classrooms?school_id=${SCHOOL_ID}`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (!res.ok) throw new Error("Erreur API");

        const classes = await res.json();
        
        // On vide le message de chargement
        classList.innerHTML = "";

        if (classes.length === 0) {
            classList.innerHTML = "<p style='color: #a1a1aa;'>Aucune classe enregistrée.</p>";
            return;
        }

        // On crée une carte pour chaque classe
        classes.forEach(classe => {
            const card = document.createElement("div");
            card.className = "class-card";
            // On utilise student_count que l'API renvoie
            const count = classe.student_count || 0;
            
            card.innerHTML = `
                <h2 class="class-name">${classe.name}</h2>
                <p class="class-level">Niveau : ${classe.level} — Année : ${classe.academic_year}</p>
                <div class="class-badge">${count} élève${count > 1 ? 's' : ''}</div>
            `;
            classList.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        classList.innerHTML = "<p style='color: #ef4444;'>Impossible de contacter l'API. Vérifiez que le backend est allumé.</p>";
    }
});
