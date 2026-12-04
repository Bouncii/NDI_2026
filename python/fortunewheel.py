import random 

def roulette(number_color,money):
    x = random.randint(0,36)
    if x == number_color:
        money = money * 5
    elif x % 2 == number_color % 2:
        money = money * 2
    elif x == 0 == number_color:
        money = money * 10
    else:
        money = 0
    return money