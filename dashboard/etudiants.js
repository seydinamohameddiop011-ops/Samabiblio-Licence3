// Les étudiants sont gardés dans le navigateur (localStorage) pour survivre au rechargement.
var CLE = "samabiblio_etudiants";
var minuteur = null;

function exemple(){
  return [
    { numero: "E2026-001", nom: "Diop",   prenom: "Awa" },
    { numero: "E2026-002", nom: "Fall",   prenom: "Moussa" },
    { numero: "E2026-003", nom: "Ndiaye", prenom: "Fatou" },
    { numero: "E2026-004", nom: "Sow",    prenom: "Ibrahima" },
    { numero: "E2026-005", nom: "Sarr",   prenom: "Khady" },
    { numero: "E2026-006", nom: "Ba",     prenom: "Cheikh" }
  ];
}
function charger(){
  try {
    var s = localStorage.getItem(CLE);
    if (s) return JSON.parse(s);
  } catch (e) {}
  return exemple();
}
function sauver(){
  try { localStorage.setItem(CLE, JSON.stringify(etudiants)); } catch (e) {}
}
var etudiants = charger();

function esc(t){
  return String(t).replace(/[&<>"']/g, function(c){
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function initiales(e){
  return ((e.prenom[0] || "") + (e.nom[0] || "")).toUpperCase();
}
function toast(message){
  var t = document.getElementById("toast");
  t.textContent = message;
  t.classList.add("visible");
  clearTimeout(minuteur);
  minuteur = setTimeout(function(){ t.classList.remove("visible"); }, 2800);
}

function afficher(filtre){
  var q = (filtre || "").toLowerCase();
  var tbody = document.getElementById("tableEtudiants");
  var lignes = etudiants.filter(function(e){
    return (e.numero + " " + e.nom + " " + e.prenom).toLowerCase().indexOf(q) !== -1;
  });
  document.getElementById("compteEtudiants").textContent = etudiants.length;
  if (!lignes.length){
    tbody.innerHTML = '<tr><td colspan="3" class="empty">' +
      (etudiants.length ? "Aucun étudiant ne correspond à cette recherche." : "Aucun étudiant inscrit pour le moment. Inscris le premier avec le formulaire ci-dessus.") +
      '</td></tr>';
    return;
  }
  tbody.innerHTML = lignes.map(function(e){
    return '<tr><td>' + esc(e.numero) + '</td><td><div class="who"><span class="avatar">' + esc(initiales(e)) +
      '</span>' + esc(e.nom) + '</div></td><td>' + esc(e.prenom) + '</td></tr>';
  }).join("");
}

document.getElementById("formEtudiant").addEventListener("submit", function(ev){
  ev.preventDefault();
  var numero = document.getElementById("numero").value.trim();
  var nom = document.getElementById("nom").value.trim();
  var prenom = document.getElementById("prenom").value.trim();
  if (!numero || !nom || !prenom) return;
  var existe = etudiants.some(function(e){ return e.numero.toLowerCase() === numero.toLowerCase(); });
  if (existe){
    toast("Ce numéro étudiant existe déjà.");
    return;
  }
  etudiants.unshift({ numero: numero, nom: nom, prenom: prenom });
  sauver();
  this.reset();
  document.getElementById("recherche").value = "";
  afficher("");
  toast("Étudiant inscrit : " + prenom + " " + nom);
});
document.getElementById("recherche").addEventListener("input", function(e){ afficher(e.target.value); });

afficher("");