// Les livres sont gardés dans le navigateur (localStorage) pour survivre au rechargement.
var CLE = "samabiblio_livres";
var minuteur = null;

function exemple(){
  return [
    { titre: "Une si longue lettre", auteur: "Mariama Bâ",               isbn: "978-2-00-000001-1", disponible: true  },
    { titre: "L’Aventure ambiguë",   auteur: "Cheikh Hamidou Kane",      isbn: "978-2-00-000002-8", disponible: false },
    { titre: "Le Petit Prince",      auteur: "Antoine de Saint-Exupéry", isbn: "978-2-00-000003-5", disponible: true  },
    { titre: "Les Misérables",       auteur: "Victor Hugo",              isbn: "978-2-00-000004-2", disponible: true  },
    { titre: "Bases de données",     auteur: "Collectif",                isbn: "978-2-00-000005-9", disponible: false }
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
  try { localStorage.setItem(CLE, JSON.stringify(livres)); } catch (e) {}
}
var livres = charger();

function esc(t){
  return String(t).replace(/[&<>"']/g, function(c){
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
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
  var tbody = document.getElementById("tableLivres");
  var lignes = livres.filter(function(l){
    return (l.titre + " " + l.auteur + " " + l.isbn).toLowerCase().indexOf(q) !== -1;
  });
  document.getElementById("compteLivres").textContent = livres.length;
  if (!lignes.length){
    tbody.innerHTML = '<tr><td colspan="4" class="empty">' +
      (livres.length ? "Aucun livre ne correspond à cette recherche." : "Aucun livre pour le moment. Ajoute le premier avec le formulaire ci-dessus.") +
      '</td></tr>';
    return;
  }
  tbody.innerHTML = lignes.map(function(l){
    var badge = l.disponible
      ? '<span class="badge b-rendu">Disponible</span>'
      : '<span class="badge b-cours">Emprunté</span>';
    return '<tr><td><strong>' + esc(l.titre) + '</strong></td><td>' + esc(l.auteur) +
      '</td><td>' + esc(l.isbn) + '</td><td>' + badge + '</td></tr>';
  }).join("");
}

document.getElementById("formLivre").addEventListener("submit", function(e){
  e.preventDefault();
  var titre = document.getElementById("titre").value.trim();
  var auteur = document.getElementById("auteur").value.trim();
  var isbn = document.getElementById("isbn").value.trim();
  if (!titre || !auteur || !isbn) return;
  var existe = livres.some(function(l){ return l.isbn.toLowerCase() === isbn.toLowerCase(); });
  if (existe){
    toast("Cet ISBN existe déjà dans la liste.");
    return;
  }
  livres.unshift({ titre: titre, auteur: auteur, isbn: isbn, disponible: true });
  sauver();
  this.reset();
  document.getElementById("recherche").value = "";
  afficher("");
  toast("Livre ajouté : " + titre);
});
document.getElementById("recherche").addEventListener("input", function(e){ afficher(e.target.value); });

afficher("");