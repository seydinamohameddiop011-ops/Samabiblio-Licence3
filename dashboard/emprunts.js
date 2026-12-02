// Les emprunts, les livres et les étudiants sont gardés dans le navigateur (localStorage),
// avec les mêmes clés que les pages Livres et Étudiants.
var CLE_EMPRUNTS = "samabiblio_emprunts";
var CLE_LIVRES = "samabiblio_livres";
var CLE_ETUDIANTS = "samabiblio_etudiants";
var JOURS_PRET = 14;
var minuteur = null;

function ilYa(n){ var d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); }

function livresExemple(){
  return [
    { titre: "Une si longue lettre", auteur: "Mariama Bâ",               isbn: "978-2-00-000001-1", disponible: true  },
    { titre: "L’Aventure ambiguë",   auteur: "Cheikh Hamidou Kane",      isbn: "978-2-00-000002-8", disponible: false },
    { titre: "Le Petit Prince",      auteur: "Antoine de Saint-Exupéry", isbn: "978-2-00-000003-5", disponible: true  },
    { titre: "Les Misérables",       auteur: "Victor Hugo",              isbn: "978-2-00-000004-2", disponible: true  },
    { titre: "Bases de données",     auteur: "Collectif",                isbn: "978-2-00-000005-9", disponible: false }
  ];
}
function etudiantsExemple(){
  return [
    { numero: "E2026-001", nom: "Diop",   prenom: "Awa" },
    { numero: "E2026-002", nom: "Fall",   prenom: "Moussa" },
    { numero: "E2026-003", nom: "Ndiaye", prenom: "Fatou" },
    { numero: "E2026-004", nom: "Sow",    prenom: "Ibrahima" },
    { numero: "E2026-005", nom: "Sarr",   prenom: "Khady" },
    { numero: "E2026-006", nom: "Ba",     prenom: "Cheikh" }
  ];
}
function empruntsExemple(){
  return [
    { id: "s1", etudiant: "Moussa Fall",  numero: "E2026-002", titre: "L’Aventure ambiguë",   isbn: "978-2-00-000002-8", date: ilYa(5),  rendu: false },
    { id: "s2", etudiant: "Fatou Ndiaye", numero: "E2026-003", titre: "Bases de données",     isbn: "978-2-00-000005-9", date: ilYa(20), rendu: false },
    { id: "s3", etudiant: "Awa Diop",     numero: "E2026-001", titre: "Une si longue lettre", isbn: "978-2-00-000001-1", date: ilYa(9),  rendu: true  }
  ];
}
function charger(cle, exemple){
  try {
    var s = localStorage.getItem(cle);
    if (s) return JSON.parse(s);
  } catch (e) {}
  return exemple();
}
function sauver(){
  try {
    localStorage.setItem(CLE_EMPRUNTS, JSON.stringify(emprunts));
    localStorage.setItem(CLE_LIVRES, JSON.stringify(livres));
  } catch (e) {}
}
var emprunts = charger(CLE_EMPRUNTS, empruntsExemple);
var livres = charger(CLE_LIVRES, livresExemple);
var etudiants = charger(CLE_ETUDIANTS, etudiantsExemple);

/* ---------- Utilitaires ---------- */
function esc(t){
  return String(t).replace(/[&<>"']/g, function(c){
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function initiales(nom){
  return nom.split(" ").map(function(p){ return p[0]; }).join("").slice(0,2).toUpperCase();
}
function formatDate(iso){
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}
function statut(e){
  if (e.rendu) return { cls: "b-rendu", txt: "Rendu" };
  var jours = Math.floor((new Date() - new Date(e.date)) / 86400000);
  return jours > JOURS_PRET ? { cls: "b-retard", txt: "En retard" } : { cls: "b-cours", txt: "En cours" };
}
function toast(message){
  var t = document.getElementById("toast");
  t.textContent = message;
  t.classList.add("visible");
  clearTimeout(minuteur);
  minuteur = setTimeout(function(){ t.classList.remove("visible"); }, 3200);
}

/* ---------- Affichage ---------- */
function majListes(){
  document.getElementById("listeNumeros").innerHTML = etudiants.map(function(e){
    return '<option value="' + esc(e.numero) + '" label="' + esc(e.prenom + " " + e.nom) + '">';
  }).join("");
  document.getElementById("listeIsbn").innerHTML = livres.filter(function(l){ return l.disponible; }).map(function(l){
    return '<option value="' + esc(l.isbn) + '" label="' + esc(l.titre) + '">';
  }).join("");
}
function afficher(filtre){
  var q = (filtre || "").toLowerCase();
  var tbody = document.getElementById("tableEmprunts");
  var lignes = emprunts.filter(function(e){
    return (e.etudiant + " " + e.titre + " " + e.numero + " " + e.isbn).toLowerCase().indexOf(q) !== -1;
  });
  document.getElementById("compteEmprunts").textContent = emprunts.length;
  if (!lignes.length){
    tbody.innerHTML = '<tr><td colspan="5" class="empty">' +
      (emprunts.length ? "Aucun emprunt ne correspond à cette recherche." : "Aucun emprunt pour le moment. Enregistre le premier avec le formulaire ci-dessus.") +
      '</td></tr>';
    return;
  }
  tbody.innerHTML = lignes.map(function(e){
    var s = statut(e);
    var action = e.rendu
      ? '<span class="muted">—</span>'
      : '<button type="button" class="btn-table" data-id="' + esc(e.id) + '">Marquer rendu</button>';
    return '<tr><td><div class="who"><span class="avatar">' + esc(initiales(e.etudiant)) + '</span>' + esc(e.etudiant) +
      '</div></td><td>' + esc(e.titre) + '</td><td>' + formatDate(e.date) +
      '</td><td><span class="badge ' + s.cls + '">' + s.txt + '</span></td><td>' + action + '</td></tr>';
  }).join("");
}

/* ---------- Nouvel emprunt ---------- */
document.getElementById("formEmprunt").addEventListener("submit", function(ev){
  ev.preventDefault();
  var numero = document.getElementById("numeroEtudiant").value.trim();
  var isbn = document.getElementById("isbnLivre").value.trim();
  if (!numero || !isbn) return;

  var etu = etudiants.filter(function(e){ return e.numero.toLowerCase() === numero.toLowerCase(); })[0];
  if (!etu){ toast("Numéro étudiant introuvable. Inscris-le d’abord dans Étudiants."); return; }

  var livre = livres.filter(function(l){ return l.isbn.toLowerCase() === isbn.toLowerCase(); })[0];
  if (!livre){ toast("ISBN introuvable. Ajoute d’abord le livre dans Livres."); return; }
  if (!livre.disponible){ toast("Ce livre est déjà emprunté."); return; }

  emprunts.unshift({
    id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
    etudiant: etu.prenom + " " + etu.nom,
    numero: etu.numero,
    titre: livre.titre,
    isbn: livre.isbn,
    date: new Date().toISOString(),
    rendu: false
  });
  livre.disponible = false;
  sauver();
  this.reset();
  document.getElementById("recherche").value = "";
  majListes();
  afficher("");
  toast("Emprunt enregistré : " + livre.titre);
});

/* ---------- Retour d’un livre ---------- */
document.getElementById("tableEmprunts").addEventListener("click", function(ev){
  var btn = ev.target.closest("button[data-id]");
  if (!btn) return;
  var emprunt = emprunts.filter(function(e){ return e.id === btn.getAttribute("data-id"); })[0];
  if (!emprunt) return;
  emprunt.rendu = true;
  livres.forEach(function(l){ if (l.isbn === emprunt.isbn) l.disponible = true; });
  sauver();
  majListes();
  afficher(document.getElementById("recherche").value);
  toast("Livre rendu : " + emprunt.titre);
});

document.getElementById("recherche").addEventListener("input", function(e){ afficher(e.target.value); });

majListes();
afficher("");