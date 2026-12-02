/* ---------- Configuration et données ---------- */

var JOURS_PRET = 14;

var livres = JSON.parse(localStorage.getItem("livres")) || [];
var etudiants = JSON.parse(localStorage.getItem("etudiants")) || [];
var empruntsStockes = JSON.parse(localStorage.getItem("emprunts")) || [];

function sauvegarderDonnees() {
  localStorage.setItem("livres", JSON.stringify(livres));
  localStorage.setItem("etudiants", JSON.stringify(etudiants));
  localStorage.setItem("emprunts", JSON.stringify(empruntsStockes));
}

function convertirDate(date) {
  var d = new Date(date);
  return isNaN(d.getTime()) ? new Date() : d;
}

var emprunts = empruntsStockes.map(function(e) {
  return {
    etudiant: e.etudiant || e.numeroEtudiant || "Étudiant inconnu",
    livre: e.livre || e.isbn || "Livre inconnu",
    date: convertirDate(e.date),
    rendu: e.retourne === true || e.rendu === true
  };
});

function titreLivre(l) {
  return typeof l === "string" ? l : l.titre || l.isbn || "Livre sans titre";
}

function nomEtudiant(e) {
  if (typeof e === "string") return e;
  return e.prenom ? e.prenom + " " + e.nom : e.nom || e.numero || "Étudiant";
}

/* ---------- Affichage ---------- */

function esc(t) {
  return String(t).replace(/[&<>"']/g, function(c) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c];
  });
}

function statut(e) {
  if (e.rendu) return { cls: "b-rendu", txt: "Rendu" };

  var jours = Math.floor((new Date() - e.date) / 86400000);

  return jours > JOURS_PRET
    ? { cls: "b-retard", txt: "En retard" }
    : { cls: "b-cours", txt: "En cours" };
}

function initiales(nom) {
  return nom.split(" ").map(function(p) {
    return p[0] || "";
  }).join("").slice(0, 2).toUpperCase();
}

function formatDate(d) {
  return d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function afficher(filtre) {
  var q = (filtre || "").toLowerCase();
  var tbody = document.getElementById("listeEmprunts");

  var lignes = emprunts.filter(function(e) {
    return (e.etudiant + " " + e.livre).toLowerCase().indexOf(q) !== -1;
  });

  if (!lignes.length) {
    tbody.innerHTML =
      '<tr><td colspan="4" class="empty">Aucun emprunt ne correspond à cette recherche.</td></tr>';
    return;
  }

  tbody.innerHTML = lignes.slice(0, 5).map(function(e) {
    var s = statut(e);

    return '<tr><td><div class="who"><span class="avatar">' +
      esc(initiales(e.etudiant)) + '</span>' + esc(e.etudiant) +
      '</div></td><td>' + esc(e.livre) +
      '</td><td>' + formatDate(e.date) +
      '</td><td><span class="badge ' + s.cls + '">' +
      s.txt + '</span></td></tr>';
  }).join("");
}

function compter(id, valeur) {
  var el = document.getElementById(id);
  var depart = Number(el.dataset.val || 0);
  var debut = null;
  var duree = 700;

  el.dataset.val = valeur;

  function pas(t) {
    if (debut === null) debut = t;

    var p = Math.min((t - debut) / duree, 1);

    el.textContent = Math.round(
      depart + (valeur - depart) * (1 - Math.pow(1 - p, 3))
    ).toLocaleString("fr-FR");

    if (p < 1) requestAnimationFrame(pas);
  }

  requestAnimationFrame(pas);
}

function majStats() {
  compter("totalLivres", livres.length);
  compter("totalEtudiants", etudiants.length);

  compter("totalEmprunts",
    emprunts.filter(function(e) {
      return !e.rendu;
    }).length
  );

  compter("totalRetards",
    emprunts.filter(function(e) {
      return statut(e).txt === "En retard";
    }).length
  );
}

function majListes() {
  var nomsEtudiants = etudiants.map(nomEtudiant);
  var nomsLivres = livres.map(titreLivre);

  function options(liste) {
    return liste.map(function(v) {
      return '<option value="' + esc(v) + '">';
    }).join("");
  }

  var listeE = document.getElementById("listeEtudiants");
  var listeL = document.getElementById("listeLivres");

  if (listeE) listeE.innerHTML = options(nomsEtudiants);
  if (listeL) listeL.innerHTML = options(nomsLivres);
}

/* ---------- Fenêtre de saisie et notification ---------- */

var modal = document.getElementById("modal");
var formModal = document.getElementById("modalForm");
var actionEnCours = null;
var minuteur = null;

function ouvrirModal(titre, champs, action) {
  document.getElementById("modalTitre").textContent = titre;

  document.getElementById("modalChamps").innerHTML =
    champs.map(function(c) {
      return '<label>' + c.label +
        '<input name="' + c.nom + '"' +
        (c.liste ? ' list="' + c.liste + '"' : '') +
        ' required autocomplete="off"></label>';
    }).join("");

  actionEnCours = action;
  modal.showModal();
  formModal.querySelector("input").focus();
}

function fermerModal() {
  modal.close();
}

formModal.addEventListener("submit", function(e) {
  e.preventDefault();

  var data = {};
  var complet = true;

  Array.prototype.forEach.call(
    formModal.querySelectorAll("input"),
    function(el) {
      data[el.name] = el.value.trim();
      if (!data[el.name]) complet = false;
    }
  );

  if (!complet) return;

  actionEnCours(data);
  modal.close();
});

function toast(message) {
  var t = document.getElementById("toast");

  t.textContent = message;
  t.classList.add("visible");

  clearTimeout(minuteur);

  minuteur = setTimeout(function() {
    t.classList.remove("visible");
  }, 2800);
}

/* ---------- Actions rapides ---------- */

function ajouterLivre() {
  ouvrirModal("Ajouter un livre", [
    { label: "Titre du livre", nom: "titre" }
  ], function(d) {
    livres.push({
      titre: d.titre,
      auteur: "",
      isbn: "",
      disponible: true
    });

    sauvegarderDonnees();
    majStats();
    majListes();

    toast("Livre ajouté : " + d.titre);
  });
}

function inscrireEtudiant() {
  ouvrirModal("Inscrire un étudiant", [
    { label: "Nom complet", nom: "nom" }
  ], function(d) {
    var existe = etudiants.some(function(e) {
      return nomEtudiant(e).toLowerCase() === d.nom.toLowerCase();
    });

    if (!existe) {
      etudiants.push({
        numero: "RAPIDE-" + Date.now(),
        nom: d.nom,
        prenom: ""
      });

      sauvegarderDonnees();
      majStats();
      majListes();

      toast("Étudiant inscrit : " + d.nom);
    } else {
      toast("Cet étudiant existe déjà.");
    }
  });
}

function nouvelEmprunt() {
  ouvrirModal("Nouvel emprunt", [
    { label: "Étudiant", nom: "etudiant", liste: "listeEtudiants" },
    { label: "Livre", nom: "livre", liste: "listeLivres" }
  ], function(d) {
    var livreTrouve = livres.find(function(l) {
      return titreLivre(l) === d.livre;
    });

    if (!livreTrouve) {
      toast("Livre introuvable.");
      return;
    }

    if (typeof livreTrouve !== "string" &&
        livreTrouve.disponible === false) {
      toast("Ce livre n'est pas disponible.");
      return;
    }

    var nouveau = {
      etudiant: d.etudiant,
      livre: d.livre,
      date: new Date().toISOString(),
      retourne: false
    };

    empruntsStockes.push(nouveau);
    emprunts.unshift({
      etudiant: d.etudiant,
      livre: d.livre,
      date: new Date(),
      rendu: false
    });

    if (typeof livreTrouve !== "string") {
      livreTrouve.disponible = false;
    }

    sauvegarderDonnees();

    document.getElementById("recherche").value = "";

    afficher("");
    majStats();
    majListes();

    toast("Emprunt enregistré pour " + d.etudiant);
  });
}

function voirEmprunts() {
  var carte = document.getElementById("carteEmprunts");

  document.getElementById("recherche").value = "";
  afficher("");

  carte.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  carte.classList.remove("flash");
  void carte.offsetWidth;
  carte.classList.add("flash");
}

/* ---------- Démarrage ---------- */

majStats();
majListes();
afficher("");

document.getElementById("recherche").addEventListener("input", function(e) {
  afficher(e.target.value);
});