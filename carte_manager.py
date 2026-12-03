import json

path_fichier = "./data/card/carte_musee.json"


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
        return f"Card({self.id}: '{self.titre}' - {self.annee})"


class Classeur:

    def __init__(self): 
        self.card_list = []

    def find_card_by_id(self, id):
        for card in self.card_list:
            if card.id == id:
                return card
        return None

    def add_card(self):
        pass



class Carte_musee:

    def __init__(self):
        self.card_list = []

    def add_card(self, id, title, annee, inventeur, description):
        nouvelle_carte = Card(id, title, annee, inventeur, description)
        self.card_list.append(nouvelle_carte)

    def remove_card(self, id):
        """Supprime une carte par son ID"""
        self.card_list = [card for card in self.card_list if card.id != id]


def load_json(chemin_fichier):
    """Ouvre un fichier JSON et retourne uniquement la liste des cartes."""
    try:
        with open(chemin_fichier, "r", encoding="utf-8") as fichier:
            donnees = json.load(fichier)
            return donnees.get("cartes", [])
    except FileNotFoundError:
        print(f"Erreur : Le fichier '{chemin_fichier}' est introuvable.")
        return []
    except json.JSONDecodeError:
        print(f"Erreur : Le fichier '{chemin_fichier}' n'est pas un JSON valide.")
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

load_card_byjson(path_fichier, stock_musee)
print(stock_musee.card_list)
