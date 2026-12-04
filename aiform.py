import json
from typing import List, TypedDict

import requests

from carte_manager import Card, Carte_musee


url = "http://localhost:3000/api/gemini"


class Quiz(TypedDict):
    question: str
    reponses: List[str]
    bonne_reponse: str


def create_request(carte: Card) -> Quiz:
    """Demande à l'IA une question à choix multiples fondée sur une carte."""
    payload = {
        "system": (
            "Tu crées une question de quiz en français à partir de la description "
            "d'une carte. Génère une question avec exactement trois réponses "
            "possibles : une seule correcte et deux incorrectes mais plausibles. "
            "La réponse correcte doit être reprise à l'identique dans la liste "
            "des réponses. Réponds uniquement avec un objet JSON valide, sans "
            "Markdown ni texte autour, au format exact suivant : "
            '{"question": "texte", "reponses": ["choix 1", "choix 2", '
            '"choix 3"], "bonne_reponse": "choix correct"}.'
        ),
        "prompt": carte.description,
    }

    response = requests.post(url, json=payload, timeout=30)
    response.raise_for_status()
    body = response.json()

    if isinstance(body, dict) and isinstance(body.get("text"), str):
        try:
            quiz_data = json.loads(body["text"])
        except json.JSONDecodeError as error:
            raise ValueError("La réponse de l'IA ne contient pas un JSON valide.") from error
    else:
        quiz_data = body

    return _validate_quiz(quiz_data)


def _validate_quiz(quiz_data: object) -> Quiz:
    if not isinstance(quiz_data, dict):
        raise ValueError("La réponse de l'IA doit être un objet JSON.")

    question = quiz_data.get("question")
    reponses = quiz_data.get("reponses")
    bonne_reponse = quiz_data.get("bonne_reponse")
    if not isinstance(question, str) or not question.strip():
        raise ValueError("Le JSON de l'IA doit contenir une question non vide.")
    if (
        not isinstance(reponses, list)
        or len(reponses) != 3
        or any(not isinstance(reponse, str) or not reponse.strip() for reponse in reponses)
    ):
        raise ValueError("Le JSON de l'IA doit contenir exactement trois réponses non vides.")

    reponses = [reponse.strip() for reponse in reponses]
    if len({reponse.casefold() for reponse in reponses}) != 3:
        raise ValueError("Les trois réponses proposées doivent être différentes.")
    if not isinstance(bonne_reponse, str) or not bonne_reponse.strip():
        raise ValueError("Le JSON de l'IA doit indiquer une bonne réponse.")

    bonne_reponse = bonne_reponse.strip()
    if bonne_reponse not in reponses:
        raise ValueError("La bonne réponse doit correspondre à l'une des trois réponses.")

    return {
        "question": question.strip(),
        "reponses": reponses,
        "bonne_reponse": bonne_reponse,
    }


def lancer_quiz(stock_musee: Carte_musee) -> bool:
    """Tire une carte, génère son quiz et interroge le joueur dans le terminal."""
    carte = stock_musee.get_random_card()
    if carte is None:
        raise ValueError("Aucune carte disponible pour lancer le quiz.")

    quiz = create_request(carte)
    print(quiz["question"])
    for index, reponse in enumerate(quiz["reponses"], start=1):
        print(f"{index}. {reponse}")

    choix = ""
    while choix not in {"1", "2", "3"}:
        choix = input("Votre réponse (1, 2 ou 3) : ").strip()
        if choix not in {"1", "2", "3"}:
            print("Choix invalide. Entrez 1, 2 ou 3.")

    reponse_choisie = quiz["reponses"][int(choix) - 1]
    if reponse_choisie == quiz["bonne_reponse"]:
        print("Bonne réponse !")
        return True

    print(f"Mauvaise réponse. La bonne réponse était : {quiz['bonne_reponse']}")
    return False
