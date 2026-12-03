from carte_manager import Carte_musee, Classeur, load_data, save
import store

solde = 200

path_fichier = "./data/card/carte_musee.json"
path_sauvegarde = "./data/card/mon_carnet.json"

classeur = Classeur()
stock_musee = Carte_musee()

load_data(path_fichier, path_sauvegarde, stock_musee, classeur)
save(path_sauvegarde, classeur)

store.paid_element(solde, stock_musee, classeur)
