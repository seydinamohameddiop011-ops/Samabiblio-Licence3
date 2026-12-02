import java.util.ArrayList;
import java.util.List;

public class Bibliotheque {

    private static final int MAX_EMPRUNT = 3;

    private List<Livre> livres = new ArrayList<>();
    private List<Etudiant> etudiants = new ArrayList<>();
    private List<Emprunt> emprunts = new ArrayList<>();

    public void ajouterLivre(Livre livre) {
        livres.add(livre);
        System.out.println("Livre ajouté avec succès.");
    }

    public void afficherLivres() {
        for (Livre livre : livres) {
            livre.afficherInformations();
            System.out.println("-------------------");
        }
    }

    public Livre rechercherLivre(String titre) {
        for (Livre livre : livres) {
            if (livre.getTitre().equalsIgnoreCase(titre)) {
                return livre;
            }
        }
        return null;
    }

    public void inscrireEtudiant(Etudiant etudiant) {
        etudiants.add(etudiant);
        System.out.println("Étudiant inscrit avec succès.");
    }

    public Etudiant rechercherEtudiant(String numero) {
        for (Etudiant etudiant : etudiants) {
            if (etudiant.getNumero().equals(numero)) {
                return etudiant;
            }
        }
        return null;
    }

    public int compterEmpruntsEtudiant(String numero) {
        int compteur = 0;

        for (Emprunt emprunt : emprunts) {
            if (emprunt.getEtudiant().getNumero().equals(numero)
                    && !emprunt.estTermine()) {
                compteur++;
            }
        }

        return compteur;
    }

    public void emprunterLivre(String numeroEtudiant, String titre) {
        Etudiant etudiant = rechercherEtudiant(numeroEtudiant);
        Livre livre = rechercherLivre(titre);

        if (etudiant == null || livre == null) {
            System.out.println("Étudiant ou livre introuvable.");
            return;
        }

        if (compterEmpruntsEtudiant(numeroEtudiant) >= MAX_EMPRUNT) {
            System.out.println("Limite de 3 emprunts atteinte.");
            return;
        }

        if (!livre.emprunter()) {
            System.out.println("Ce livre n'est pas disponible.");
            return;
        }

        emprunts.add(new Emprunt(etudiant, livre));
        System.out.println("Emprunt effectué avec succès.");
    }

    public void retournerLivre(String titre) {
        for (Emprunt emprunt : emprunts) {
            if (emprunt.getLivre().getTitre().equalsIgnoreCase(titre)
                    && !emprunt.estTermine()) {
                emprunt.enregistrerRetour();
                System.out.println("Livre retourné avec succès.");
                return;
            }
        }

        System.out.println("Aucun emprunt actif trouvé.");
    }

    public void afficherEmprunts() {
        for (Emprunt emprunt : emprunts) {
            emprunt.afficherInformations();
            System.out.println("-------------------");
        }
    }

    public void afficherEtudiants() {
        for (Etudiant etudiant : etudiants) {
            etudiant.afficherInformations();
            System.out.println("-------------------");
        }
    }

    public List<Livre> getLivres() {
        return livres;
    }

    public List<Etudiant> getEtudiants() {
        return etudiants;
    }

    public List<Emprunt> getEmprunts() {
        return emprunts;
    }
}