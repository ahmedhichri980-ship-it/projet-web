/* =========================================================
   commandes.js – Calculs et récapitulatif de la commande
   ========================================================= */

/* ---------- 1. Constantes (faciles à modifier) ---------- */
const QUANTITE_MAX      = 99;   // maximum par produit
const FRAIS_LIVRAISON   = 7;    // en DT
const SEUIL_LIVRAISON_GRATUITE = 100;  // livraison offerte à partir de 100 DT

/* ---------- 2. Récupération des éléments ---------- */
const formCommande   = document.getElementById("formCommande");
const produits       = document.querySelectorAll(".produit");
const totalProvisoire = document.getElementById("totalProvisoire");
const erreurCommande = document.getElementById("erreurCommande");
const recapCommande  = document.getElementById("recapCommande");

/* ---------- 3. Lire et vérifier la quantité d'un produit ----------
   Retourne un nombre entier valide, ou -1 si la saisie est incorrecte. */
function lireQuantite(produit) {
  const champ  = produit.querySelector(".quantite");
  const erreur = produit.querySelector(".erreur");
  const texte  = champ.value.trim();

  erreur.textContent = "";

  if (texte === "") {
    erreur.textContent = "Saisissez une quantité.";
    return -1;
  }

  const quantite = Number(texte);

  if (!Number.isInteger(quantite) || quantite < 0) {
    erreur.textContent = "Entrez un nombre entier positif.";
    return -1;
  }
  if (quantite > QUANTITE_MAX) {
    erreur.textContent = "Maximum " + QUANTITE_MAX + " par produit.";
    return -1;
  }
  return quantite;
}

/* ---------- 4. Mise à jour en direct des sous-totaux ---------- */
function mettreAJourTotaux() {
  let total = 0;

  produits.forEach(function (produit) {
    const prix = Number(produit.dataset.prix);   // lu dans data-prix
    const quantite = lireQuantite(produit);

    if (quantite >= 0) {
      const sousTotal = prix * quantite;
      produit.querySelector(".sous-total span").textContent = sousTotal;
      total += sousTotal;
    } else {
      produit.querySelector(".sous-total span").textContent = 0;
    }
  });

  totalProvisoire.textContent = total;
}

// Chaque fois que l'utilisateur modifie une quantité, on recalcule
produits.forEach(function (produit) {
  produit.querySelector(".quantite").addEventListener("input", mettreAJourTotaux);
});

/* ---------- 5. Validation et récapitulatif ---------- */
formCommande.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  erreurCommande.textContent = "";

  const lignes = [];      // les produits réellement commandés
  let toutValide = true;
  let sousTotalGeneral = 0;

  produits.forEach(function (produit) {
    const quantite = lireQuantite(produit);

    if (quantite < 0) {
      toutValide = false;
    } else if (quantite > 0) {
      const prix = Number(produit.dataset.prix);
      lignes.push({
        nom: produit.dataset.nom,
        prix: prix,
        quantite: quantite,
        total: prix * quantite
      });
      sousTotalGeneral += prix * quantite;
    }
  });

  if (!toutValide) {
    erreurCommande.textContent = "Corrigez les quantités signalées en rouge.";
    recapCommande.classList.add("cache");
    return;
  }

  if (lignes.length === 0) {
    erreurCommande.textContent = "Votre panier est vide : choisissez au moins un produit.";
    recapCommande.classList.add("cache");
    return;
  }

  afficherRecapitulatif(lignes, sousTotalGeneral);
});

/* ---------- 6. Construction du tableau récapitulatif ---------- */
function afficherRecapitulatif(lignes, sousTotalGeneral) {
  // Livraison offerte au-dessus du seuil
  const livraison = sousTotalGeneral >= SEUIL_LIVRAISON_GRATUITE ? 0 : FRAIS_LIVRAISON;
  const totalFinal = sousTotalGeneral + livraison;

  let html = "<h2>🧾 Récapitulatif de votre commande</h2>";
  html += '<div class="tableau-defilant"><table>';
  html += "<thead><tr><th>Produit</th><th>Prix unitaire</th><th>Quantité</th><th>Total</th></tr></thead><tbody>";

  lignes.forEach(function (ligne) {
    html += "<tr>" +
              "<td>" + ligne.nom + "</td>" +
              "<td>" + ligne.prix + " DT</td>" +
              "<td>" + ligne.quantite + "</td>" +
              "<td>" + ligne.total + " DT</td>" +
            "</tr>";
  });

  html += "</tbody><tfoot>";
  html += '<tr><td colspan="3">Sous-total</td><td>' + sousTotalGeneral + " DT</td></tr>";
  html += '<tr><td colspan="3">Livraison' +
          (livraison === 0 ? " (offerte dès " + SEUIL_LIVRAISON_GRATUITE + " DT)" : "") +
          "</td><td>" + (livraison === 0 ? "Gratuite" : livraison + " DT") + "</td></tr>";
  html += '<tr class="ligne-total"><td colspan="3">TOTAL À PAYER</td><td>' + totalFinal + " DT</td></tr>";
  html += "</tfoot></table></div>";
  html += "<p>Merci pour votre commande ! Vous serez contacté pour confirmer la livraison.</p>";

  recapCommande.innerHTML = html;
  recapCommande.classList.remove("cache");
  recapCommande.scrollIntoView({ behavior: "smooth" });
}

/* ---------- 7. Bouton « Vider le panier » ---------- */
document.getElementById("btnVider").addEventListener("click", function () {
  produits.forEach(function (produit) {
    produit.querySelector(".quantite").value = 0;
  });
  mettreAJourTotaux();
  erreurCommande.textContent = "";
  recapCommande.classList.add("cache");
});
