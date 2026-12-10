/* =========================================================
   inscription.js – Validations du formulaire d'inscription
   ========================================================= */

/* ---------- 1. Récupération des éléments de la page ---------- */
const formulaire   = document.getElementById("formInscription");
const selectPays   = document.getElementById("pays");
const selectVille  = document.getElementById("ville");
const zoneConfirm  = document.getElementById("confirmationInscription");

/* ---------- 2. Données : villes selon le pays ---------- */
const villesParPays = {
  "Tunisie": ["Tunis", "Sfax", "Sousse", "Nabeul", "Bizerte", "Monastir", "Gabès"],
  "Algérie": ["Alger", "Oran", "Constantine", "Annaba"],
  "Maroc":   ["Casablanca", "Rabat", "Marrakech", "Tanger"],
  "France":  ["Paris", "Lyon", "Marseille", "Toulouse"]
};

/* ---------- 3. Listes déroulantes liées ----------
   Quand on change de pays, on remplace la liste des villes. */
selectPays.addEventListener("change", function () {
  const pays = selectPays.value;
  selectVille.innerHTML = "";                     // on vide la liste

  if (pays === "") {
    selectVille.disabled = true;
    selectVille.innerHTML = '<option value="">-- Choisissez d\'abord un pays --</option>';
    return;
  }

  selectVille.disabled = false;
  selectVille.innerHTML = '<option value="">-- Choisir une ville --</option>';

  villesParPays[pays].forEach(function (ville) {  // une <option> par ville
    const option = document.createElement("option");
    option.value = ville;
    option.textContent = ville;
    selectVille.appendChild(option);
  });
});

/* ---------- 4. Fonctions utilitaires ---------- */

// Affiche un message d'erreur sous un champ
function afficherErreur(id, message) {
  document.getElementById("erreur-" + id).textContent = message;
}

// Efface toutes les erreurs
function effacerErreurs() {
  document.querySelectorAll(".erreur").forEach(function (span) {
    span.textContent = "";
  });
}

// Un nom ou prénom : lettres, espaces, tirets, apostrophes (accents autorisés)
function nomValide(texte) {
  return /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ '\-]{1,29}$/.test(texte);
}

// Une adresse email simple : texte@texte.texte
function emailValide(texte) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texte);
}

/* ---------- 5. Validation complète du formulaire ----------
   Retourne true si tout est correct, false sinon. */
function validerFormulaire() {
  let valide = true;
  effacerErreurs();

  const nom          = formulaire.nom.value.trim();
  const prenom       = formulaire.prenom.value.trim();
  const email        = formulaire.email.value.trim();
  const telephone    = formulaire.telephone.value.trim();
  const motdepasse   = formulaire.motdepasse.value;
  const confirmation = formulaire.confirmation.value;

  // Nom
  if (nom === "") {
    afficherErreur("nom", "Le nom est obligatoire.");
    valide = false;
  } else if (!nomValide(nom)) {
    afficherErreur("nom", "Le nom ne doit contenir que des lettres (2 à 30 caractères).");
    valide = false;
  }

  // Prénom
  if (prenom === "") {
    afficherErreur("prenom", "Le prénom est obligatoire.");
    valide = false;
  } else if (!nomValide(prenom)) {
    afficherErreur("prenom", "Le prénom ne doit contenir que des lettres (2 à 30 caractères).");
    valide = false;
  }

  // Email
  if (email === "") {
    afficherErreur("email", "L'adresse email est obligatoire.");
    valide = false;
  } else if (!emailValide(email)) {
    afficherErreur("email", "Format invalide. Exemple : nom@mail.com");
    valide = false;
  }

  // Téléphone : exactement 8 chiffres
  if (telephone === "") {
    afficherErreur("telephone", "Le téléphone est obligatoire.");
    valide = false;
  } else if (!/^[0-9]{8}$/.test(telephone)) {
    afficherErreur("telephone", "Le numéro doit contenir exactement 8 chiffres.");
    valide = false;
  }

  // Mot de passe : 8 caractères minimum + au moins un chiffre + une lettre
  if (motdepasse === "") {
    afficherErreur("motdepasse", "Le mot de passe est obligatoire.");
    valide = false;
  } else if (motdepasse.length < 8 || !/[0-9]/.test(motdepasse) || !/[A-Za-z]/.test(motdepasse)) {
    afficherErreur("motdepasse", "Minimum 8 caractères, avec au moins une lettre et un chiffre.");
    valide = false;
  }

  // Confirmation du mot de passe
  if (confirmation === "") {
    afficherErreur("confirmation", "Veuillez confirmer le mot de passe.");
    valide = false;
  } else if (confirmation !== motdepasse) {
    afficherErreur("confirmation", "Les deux mots de passe sont différents.");
    valide = false;
  }

  // Pays et ville
  if (selectPays.value === "") {
    afficherErreur("pays", "Veuillez choisir un pays.");
    valide = false;
  }
  if (selectVille.value === "") {
    afficherErreur("ville", "Veuillez choisir une ville.");
    valide = false;
  }

  // Boutons radio : un doit être coché
  if (!formulaire.querySelector('input[name="categorie"]:checked')) {
    afficherErreur("categorie", "Veuillez choisir une catégorie.");
    valide = false;
  }

  // Cases à cocher : au moins une
  if (!formulaire.querySelector('input[name="newsletter"]:checked')) {
    afficherErreur("newsletter", "Cochez au moins une option.");
    valide = false;
  }

  // Conditions d'utilisation
  if (!formulaire.cgu.checked) {
    afficherErreur("cgu", "Vous devez accepter les conditions.");
    valide = false;
  }

  return valide;
}

/* ---------- 6. Affichage dynamique du résultat ---------- */
function afficherConfirmation() {
  const categorie = formulaire.querySelector('input[name="categorie"]:checked').value;

  // On récupère toutes les cases cochées dans un tableau
  const newsletters = Array.from(
    formulaire.querySelectorAll('input[name="newsletter"]:checked')
  ).map(function (c) { return c.value; });

  zoneConfirm.innerHTML =
    "<h2>✅ Inscription réussie !</h2>" +
    "<p>Bienvenue <strong>" + formulaire.prenom.value.trim() + " " +
    formulaire.nom.value.trim() + "</strong>, votre compte est créé.</p>" +
    "<ul>" +
      "<li><strong>Email :</strong> " + formulaire.email.value.trim() + "</li>" +
      "<li><strong>Téléphone :</strong> " + formulaire.telephone.value.trim() + "</li>" +
      "<li><strong>Adresse :</strong> " + selectVille.value + ", " + selectPays.value + "</li>" +
      "<li><strong>Catégorie préférée :</strong> " + categorie + "</li>" +
      "<li><strong>Newsletters :</strong> " + newsletters.join(", ") + "</li>" +
    "</ul>" +
    '<a href="produits.html" class="bouton">Voir les produits</a>';

  zoneConfirm.classList.remove("cache");
  zoneConfirm.scrollIntoView({ behavior: "smooth" });
}

/* ---------- 7. Événements ---------- */

// À l'envoi du formulaire
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();          // on empêche l'envoi réel de la page

  if (validerFormulaire()) {
    afficherConfirmation();
  } else {
    zoneConfirm.classList.add("cache");
    // On place le curseur sur le premier champ en erreur
    const premiereErreur = document.querySelector(".erreur:not(:empty)");
    if (premiereErreur) {
      premiereErreur.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
});

// Bouton « Effacer » : on remet aussi à zéro les erreurs et la liste des villes
document.getElementById("btnReset").addEventListener("click", function () {
  effacerErreurs();
  zoneConfirm.classList.add("cache");
  selectVille.disabled = true;
  selectVille.innerHTML = '<option value="">-- Choisissez d\'abord un pays --</option>';
});
