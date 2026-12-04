import json
import random


class Card:
    """Représente une carte du musée avec toutes ses informations."""

    def __init__(self, id, title, annee, inventeur, description):
        """Initialise une carte avec son identifiant et ses caractéristiques."""
        self.id = id
        self.titre = title
        self.annee = annee
        self.inventeur = inventeur
        self.description = description

    def __repr__(self):
        """Permet d'afficher la carte proprement dans une liste."""
        return f"Card({self.id}: {self.titre} - {self.annee})"

    def to_dict(self):
        """Convertit l'objet Card en dictionnaire pour la sauvegarde JSON."""
        return {
            "id": self.id,
            "titre": self.titre,
            "annee": self.annee,
            "inventeur": self.inventeur,
            "description": self.description,
        }


class Classeur:
    """Représente le carnet du joueur contenant ses cartes et leurs quantités."""

    def __init__(self):
        """Initialise un carnet vide."""
        self.card_list = {}

    def find_card_by_id(self, id):
        """Recherche une carte dans le carnet à partir de son identifiant.

        Args:
            id: Identifiant de la carte recherchée.

        Returns:
            L'objet Card correspondant si la carte existe, sinon None.
        """
        if id in self.card_list:
            return self.card_list[id]["carte"]
        return None

    def add_card(self, carte):
        """Ajoute une carte au carnet ou augmente sa quantité si elle existe déjà.

        Args:
            carte: Objet Card à ajouter au carnet.
        """
        if carte is None:
            print("Erreur : Carte invalide.")
            return

        if carte.id in self.card_list:
            self.card_list[carte.id]["quantite"] += 1
            print(f"Carte '{carte.titre}' ajoutée une nouvelle fois !")
        else:
            self.card_list[carte.id] = {
                "carte": carte,
                "quantite": 1
            }
            print(f"Carte '{carte.titre}' ajoutée au carnet !")

    def save_to_json(self, chemin_sauvegarde):
        """Sauvegarde toutes les cartes du carnet et leurs quantités dans un fichier JSON.

        Args:
            chemin_sauvegarde: Chemin du fichier dans lequel sauvegarder le carnet.
        """
        donnees = {
            "carnet": [
                {
                    **element["carte"].to_dict(),
                    "quantite": element["quantite"]
                }
                for element in self.card_list.values()
            ]
        }

        with open(chemin_sauvegarde, "w", encoding="utf-8") as fichier:
            json.dump(donnees, fichier, ensure_ascii=False, indent=4)

        print(f"Carnet sauvegardé dans {chemin_sauvegarde}")


class Carte_musee:
    """Représente le stock de toutes les cartes disponibles dans le musée."""

    def __init__(self):
        """Initialise le stock du musée avec une liste vide."""
        self.card_list = []

    def add_card(self, id, title, annee, inventeur, description):
        """Crée une nouvelle carte et l'ajoute au stock du musée."""
        nouvelle_carte = Card(id, title, annee, inventeur, description)
        self.card_list.append(nouvelle_carte)

    def remove_card(self, id):
        """Supprime du stock toutes les cartes correspondant à un identifiant."""
        self.card_list = [card for card in self.card_list if card.id != id]

    def find_card_by_id(self, id):
        """Permet de récupérer une carte du musée par son ID.

        Args:
            id: Identifiant de la carte recherchée.

        Returns:
            L'objet Card correspondant si la carte existe, sinon None.
        """
        for card in self.card_list:
            if card.id == id:
                return card
        return None

    def get_random_card(self):
        """Retourne une carte choisie aléatoirement dans le stock du musée."""
        if not self.card_list:
            raise ValueError("Aucune carte disponible dans le stock du musée.")
        return random.choice(self.card_list)


def load_json(chemin_fichier,cle):
    """Ouvre un fichier JSON et retourne la liste associée à la clé demandée.

    Args:
        chemin_fichier: Chemin du fichier JSON à lire.
        cle: Clé du dictionnaire JSON dont on souhaite récupérer les données.

    Returns:
        La liste des données associées à la clé, ou une liste vide en cas d'erreur.
    """
    try:
        with open(chemin_fichier, "r", encoding="utf-8") as fichier:
            donnees = json.load(fichier)
            return donnees.get(cle, [])
    except FileNotFoundError:
        print(f"Erreur : Le fichier {chemin_fichier} est introuvable.")
        return []
    except json.JSONDecodeError:
        print(f"Erreur : Le fichier {chemin_fichier} n'est pas un JSON valide.")
        return []


def load_card_byjson(path_fichier, stock_musee):
    """Charge les cartes du fichier JSON et les ajoute au stock du musée."""
    data = load_json(path_fichier,"cartes")
    for element in data:
        stock_musee.add_card(
            element["id"],
            element["titre"],
            element["annee"],
            element["inventeur"],
            element["description"],
        )


def load_card_inventoryjson(path_fichier, classeur):
    """Charge le carnet sauvegardé et restaure les cartes ainsi que leurs quantités.

    Si aucune quantité n'est indiquée dans le JSON, la quantité par défaut est 1.
    """
    data = load_json(path_fichier, "carnet")

    for element in data:
        carte = Card(
            element["id"],
            element["titre"],
            element["annee"],
            element["inventeur"],
            element["description"],
        )

        quantite = element.get("quantite", 1)

        for i in range(quantite):
            classeur.add_card(carte)


def load_data(path_fichier,path_sauvegarde,stock_musee,classeur):
    #on charge les cartes du musee depuis le json
    load_card_byjson(path_fichier, stock_musee)
    #on charge les cartes de l'inventaire
    load_card_inventoryjson(path_sauvegarde,classeur)

def save(path_sauvegarde,classeur):
    classeur.save_to_json(path_sauvegarde)
