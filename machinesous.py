##########################################

import random 

money = 0 

def generate_random_number(min_value, max_value):
    x = random.randint(min_value, max_value)
    return x

def random3():
   a = generate_random_number(0,5)
   b = generate_random_number(0,5)
   c = generate_random_number(0,5)
   return a,b,c

def launch_machine(money):
    a , b ,c = random3()
    if  a == b and b == c:
        money += 100
    elif a==b or b==c or a==c:
        money += 50
    else :
        money -= 10
    return money


######################################## 


for i in range(10):
    money = launch_machine(money)
    print(money)

########################################

import random

money = 0


def generate_random_number(min_value, max_value):
    return random.randint(min_value, max_value)


def fortune_wheel():
    return generate_random_number(0, 10)


def launch_fortune_wheel(current_money):
    roll = fortune_wheel()

    if roll in (10, 4):
        current_money += 150
    elif roll in (9, 2):
        current_money += 50
    elif roll == 0:
        print("lose")
    elif roll in (8, 1):
        current_money += 20
    elif roll in (7, 3):
        current_money -= 100
    elif roll in (6, 5):
        print("relaunch")
        current_money = launch_fortune_wheel(current_money)

    return current_money


for i in range(1):
    money = launch_fortune_wheel(money)
    print(money)






