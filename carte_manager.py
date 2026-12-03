import json

path_fichier = "./data/card/carte_musee.json"
path_sauvegarde = "./data/card/mon_carnet.json"

class Card:
    def __init__(self, id, title, annee, inventeur, description):
        self.id = id
        self.titre = title
        self.annee = annee
        self.inventeur = inventeur
        self.description = description
        self.pointatk = 0  # temp
        self.pointdef = 0  # temp

    def __repr__(self):
        """Permet d'afficher la carte proprement dans une liste"""
        return f"Card({self.id}: {self.titre} - {self.annee})"

    def to_dict(self):
        """Convertit l'objet Card en dictionnaire pour la sauvegarde JSON"""
        return {
            "id": self.id,
            "titre": self.titre,
            "annee": self.annee,
            "inventeur": self.inventeur,
            "description": self.description,
            "pointatk": self.pointatk,
            "pointdef": self.pointdef
        }


class Classeur:
    def __init__(self):
        self.card_list = []

    def find_card_by_id(self, id):
        for card in self.card_list:
            if card.id == id:
                return card
        return None

    def add_card(self, card):
        """Ajoute une instance de Card au carnet si elle n'y est pas déjà"""
        if card is None:
            print("Erreur : Carte invalide.")
            return
        if self.find_card_by_id(card.id) is None:
            self.card_list.append(card)
            print(f"Carte '{card.titre}' ajoutée au carnet !")
        else:
            print(f"La carte '{card.titre}' est déjà dans le carnet.")

    def save_to_json(self, chemin_sauvegarde):
        """Sauvegarde toutes les cartes du carnet dans un fichier JSON"""
        donnees = {
            "carnet": [card.to_dict() for card in self.card_list]
        }
        with open(chemin_sauvegarde, "w", encoding="utf-8") as fichier:
            json.dump(donnees, fichier, ensure_ascii=False, indent=4)
        print(f"Carnet sauvegardé dans {chemin_sauvegarde}")


class Carte_musee:
    def __init__(self):
        self.card_list = []

    def add_card(self, id, title, annee, inventeur, description):
        nouvelle_carte = Card(id, title, annee, inventeur, description)
        self.card_list.append(nouvelle_carte)

    def remove_card(self, id):
        """Supprime une carte par son ID"""
        self.card_list = [card for card in self.card_list if card.id != id]

    def find_card_by_id(self, id):
        """Permet de récupérer une carte du musée par son ID"""
        for card in self.card_list:
            if card.id == id:
                return card
        return None


def load_json(chemin_fichier):
    """Ouvre un fichier JSON et retourne uniquement la liste des cartes."""
    try:
        with open(chemin_fichier, "r", encoding="utf-8") as fichier:
            donnees = json.load(fichier)
            return donnees.get("cartes", [])
    except FileNotFoundError:
        print(f"Erreur : Le fichier {chemin_fichier} est introuvable.")
        return []
    except json.JSONDecodeError:
        print(f"Erreur : Le fichier {chemin_fichier} n'est pas un JSON valide.")
        return []


def load_card_byjson(path_fichier, stock_musee):
    data = load_json(path_fichier)
    for element in data:
        stock_musee.add_card(
            element["id"],
            element["titre"],
            element["annee"],
            element["inventeur"],
            element["description"],
        )


# --- Exécution ---
classeur = Classeur()
stock_musee = Carte_musee()

#on charge les cartes depuis le json
load_card_byjson(path_fichier, stock_musee)

#On récupère une carte du musee et on l'ajoute au carnet
carte_trouvee = stock_musee.find_card_by_id(1)
classeur.add_card(carte_trouvee)

#save carnet
classeur.save_to_json(path_sauvegarde)
