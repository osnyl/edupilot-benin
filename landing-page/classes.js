document.addEventListener("DOMContentLoaded", async () => {
    const API_BASE = "http://localhost:8000";
    const SCHOOL_ID = "ec085141-1b20-47de-9723-78e9569cd746";
    const classList = document.getElementById("class-list");
    const classCount = document.getElementById("class-count");

    // Le stockage et la clé du jeton restent identiques au fonctionnement existant.
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.replace("./login.html");
        return;
    }

    function detailItem(label, value) {
        const item = document.createElement("div");
        item.className = "class-detail-item";

        const itemLabel = document.createElement("span");
        itemLabel.className = "class-detail-label";
        itemLabel.textContent = label;

        const itemValue = document.createElement("span");
        itemValue.className = "class-detail-value";
        itemValue.textContent = value;

        item.append(itemLabel, itemValue);
        return item;
    }

    function createClassCard(classe, index) {
        const card = document.createElement("article");
        card.className = "class-card";

        const top = document.createElement("div");
        top.className = "class-card-top";

        const title = document.createElement("h3");
        title.className = "class-card-title";
        title.textContent = typeof classe?.name === "string" && classe.name.trim()
            ? classe.name.trim()
            : "Nom non renseigné";

        const cardIndex = document.createElement("span");
        cardIndex.className = "class-card-index";
        cardIndex.setAttribute("aria-label", `Classe ${index + 1}`);
        cardIndex.textContent = String(index + 1).padStart(2, "0");
        top.append(title, cardIndex);

        const level = typeof classe?.level === "string" || typeof classe?.level === "number"
            ? String(classe.level)
            : "Niveau non renseigné";
        const academicYear = typeof classe?.academic_year === "string" || typeof classe?.academic_year === "number"
            ? String(classe.academic_year)
            : "Année non renseignée";
        const count = classe.student_count || 0;

        const meta = document.createElement("div");
        meta.className = "class-card-meta";
        meta.append(
            createMetaItem("Niveau", level),
            createMetaItem("Année scolaire", academicYear)
        );

        const footer = document.createElement("div");
        footer.className = "class-card-footer";

        const students = document.createElement("span");
        students.className = "student-count";
        students.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20m16 0v-1.5a4 4 0 0 0-3-3.87M14 4.13a4 4 0 0 1 0 7.75M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const studentText = document.createElement("span");
        studentText.textContent = `${count} élève${count > 1 ? "s" : ""}`;
        students.append(studentText);

        const details = document.createElement("details");
        details.className = "class-details";
        const summary = document.createElement("summary");
        summary.textContent = "Consulter les détails";
        const detailBody = document.createElement("div");
        detailBody.className = "class-details-body";
        detailBody.append(
            detailItem("Classe", title.textContent),
            detailItem("Niveau", level),
            detailItem("Année scolaire", academicYear),
            detailItem("Effectif", `${count} élève${count > 1 ? "s" : ""}`)
        );
        details.append(summary, detailBody);

        footer.append(students, details);
        card.append(top, meta, footer);
        return card;
    }

    function createMetaItem(label, value) {
        const item = document.createElement("div");
        item.className = "class-meta-item";
        const itemLabel = document.createElement("span");
        itemLabel.className = "class-meta-label";
        itemLabel.textContent = label;
        const itemValue = document.createElement("span");
        itemValue.className = "class-meta-value";
        itemValue.textContent = value;
        item.append(itemLabel, itemValue);
        return item;
    }

    function showState(kind, title, message) {
        const state = document.createElement("div");
        state.className = `classes-state${kind === "error" ? " classes-state-error" : ""}`;
        state.setAttribute("role", kind === "error" ? "alert" : "status");

        const icon = document.createElement("span");
        icon.className = "classes-state-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = kind === "error"
            ? '<svg viewBox="0 0 24 24" fill="none"><path d="M12 8v5m0 3h.01M10.3 3.9 2.9 17a2 2 0 0 0 1.75 3h14.7a2 2 0 0 0 1.75-3l-7.35-13.1a2 2 0 0 0-3.45 0Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v15H6.5A2.5 2.5 0 0 0 4 21.5v-15Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 8h8M8 11h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

        const heading = document.createElement("h3");
        heading.textContent = title;
        const copy = document.createElement("p");
        copy.textContent = message;
        state.append(icon, heading, copy);
        classList.replaceChildren(state);
        classList.setAttribute("aria-busy", "false");
    }

    classList.setAttribute("aria-busy", "true");
    try {
        const res = await fetch(`${API_BASE}/classrooms?school_id=${SCHOOL_ID}`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (!res.ok) throw new Error(`Erreur API (${res.status})`);

        const classes = await res.json();
        classList.replaceChildren();

        if (!Array.isArray(classes) || classes.length === 0) {
            classCount.textContent = "0";
            showState(
                "empty",
                "Aucune classe enregistrée",
                "Les classes de votre établissement apparaîtront ici lorsqu’elles seront disponibles."
            );
            return;
        }

        classCount.textContent = String(classes.length);
        classes.forEach((classe, index) => {
            const card = createClassCard(classe, index);
            classList.appendChild(card);
        });
        classList.setAttribute("aria-busy", "false");
    } catch (error) {
        console.error(error);
        classCount.textContent = "—";
        showState(
            "error",
            "Chargement impossible",
            "Impossible de contacter l’API. Vérifiez que le backend est allumé, puis réessayez."
        );
    }
});
