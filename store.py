money = 0
price = 250

def get_card(stock):
    return stock.get_random_card()

def paid_element(solde,stock,classeur):
    if solde>=250:
        solde -=250
        carte_recup = get_card(stock)
        classeur.add_card(carte_recup)