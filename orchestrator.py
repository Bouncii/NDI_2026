from carte_manager import Carte_musee, Classeur, load_data, save
import store
from aiform import lancer_quiz

solde = 200

path_fichier = "./data/card/carte_musee.json"
path_sauvegarde = "./data/card/mon_carnet.json"

classeur = Classeur()
stock_musee = Carte_musee()

load_data(path_fichier, path_sauvegarde, stock_musee, classeur)
save(path_sauvegarde, classeur)

try :
    lancer_quiz(stock_musee) #Ici si true on ajoute de l'argent au solde sinon on ne fait rien
except ValueError as e:
    print(f"Erreur lors du lancement du quiz : {e}")

store.paid_element(solde, stock_musee, classeur)
