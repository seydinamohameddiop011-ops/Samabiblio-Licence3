import java.util.Scanner;

public class Main {

    public static void main(String[] args) {

        Bibliotheque bibliotheque = new Bibliotheque();
        Scanner scanner = new Scanner(System.in);

        int choix;

        do {
            System.out.println("\n===== SAMABIBLIO =====");
            System.out.println("1. Ajouter un livre");
            System.out.println("2. Afficher les livres");
            System.out.println("3. Inscrire un étudiant");
            System.out.println("4. Emprunter un livre");
            System.out.println("5. Retourner un livre");
            System.out.println("6. Afficher les emprunts");
            System.out.println("7. Afficher les étudiants");
            System.out.println("0. Quitter");
            System.out.print("Votre choix : ");

            choix = scanner.nextInt();
            scanner.nextLine();

            switch (choix) {

                case 1:
                    System.out.print("Titre : ");
                    String titre = scanner.nextLine();

                    System.out.print("Auteur : ");
                    String auteur = scanner.nextLine();

                    System.out.print("ISBN : ");
                    String isbn = scanner.nextLine();

                    bibliotheque.ajouterLivre(
                        new Livre(titre, auteur, isbn)
                    );
                    break;

                case 2:
                    bibliotheque.afficherLivres();
                    break;

                case 3:
                    System.out.print("Numéro étudiant : ");
                    String numero = scanner.nextLine();

                    System.out.print("Nom : ");
                    String nom = scanner.nextLine();

                    System.out.print("Prénom : ");
                    String prenom = scanner.nextLine();

                    bibliotheque.inscrireEtudiant(
                        new Etudiant(numero, nom, prenom)
                    );
                    break;

                case 4:
                    System.out.print("Numéro étudiant : ");
                    String numEtudiant = scanner.nextLine();

                    System.out.print("Titre du livre : ");
                    String titreLivre = scanner.nextLine();

                    bibliotheque.emprunterLivre(
                        numEtudiant, titreLivre
                    );
                    break;

                case 5:
                    System.out.print("Titre du livre : ");
                    String titreRetour = scanner.nextLine();

                    bibliotheque.retournerLivre(titreRetour);
                    break;

                case 6:
                    bibliotheque.afficherEmprunts();
                    break;

                case 7:
                    bibliotheque.afficherEtudiants();
                    break;

                case 0:
                    System.out.println("Au revoir !");
                    break;

                default:
                    System.out.println("Choix invalide.");
            }

        } while (choix != 0);

        scanner.close();
    }
}