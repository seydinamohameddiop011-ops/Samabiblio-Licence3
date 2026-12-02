import java.time.LocalDate;

public class Emprunt {
    private Etudiant etudiant;
    private Livre livre;
    private LocalDate dateEmprunt;
    private LocalDate dateRetour;

    public Emprunt(Etudiant etudiant, Livre livre) {
        this.etudiant = etudiant;
        this.livre = livre;
        this.dateEmprunt = LocalDate.now();
        this.dateRetour = null;
    }

    public boolean estTermine() {
        return dateRetour != null;
    }

    public void enregistrerRetour() {
        livre.retourner();
        dateRetour = LocalDate.now();
    }

    public Etudiant getEtudiant() {
        return etudiant;
    }

    public Livre getLivre() {
        return livre;
    }

    public LocalDate getDateEmprunt() {
        return dateEmprunt;
    }

    public LocalDate getDateRetour() {
        return dateRetour;
    }

    public void afficherInformations() {
        System.out.println("Étudiant : " + etudiant.getNomComplet());
        System.out.println("Livre : " + livre.getTitre());
        System.out.println("Date d'emprunt : " + dateEmprunt);
        System.out.println("Date de retour : " +
                (dateRetour == null ? "En cours" : dateRetour));
    }
}