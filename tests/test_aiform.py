import json
import unittest
from unittest.mock import patch

from aiform import create_request, lancer_quiz
from carte_manager import Carte_musee, Card


class AiformTests(unittest.TestCase):
    def setUp(self):
        self.carte = Card(
            1,
            "La machine",
            1769,
            "James Watt",
            "Une machine qui transforme la vapeur en mouvement mécanique.",
        )
        self.quiz = {
            "question": "Que transforme la machine à vapeur ?",
            "reponses": [
                "La vapeur en mouvement mécanique",
                "La lumière en chaleur",
                "L'électricité en vapeur",
            ],
            "bonne_reponse": "La vapeur en mouvement mécanique",
        }

    @patch("aiform.requests.post")
    def test_create_request_sends_card_description_and_validates_json(self, post):
        response = post.return_value
        response.json.return_value = {"text": json.dumps(self.quiz)}

        result = create_request(self.carte)

        self.assertEqual(result, self.quiz)
        post.assert_called_once()
        self.assertEqual(post.call_args.kwargs["json"]["prompt"], self.carte.description)
        self.assertIn('"bonne_reponse"', post.call_args.kwargs["json"]["system"])
        self.assertEqual(post.call_args.kwargs["timeout"], 30)

    @patch("aiform.create_request")
    @patch("builtins.input", return_value="1")
    @patch("builtins.print")
    def test_lancer_quiz_draws_card_and_accepts_answer(self, _print, _input, create):
        stock = Carte_musee()
        stock.card_list.append(self.carte)
        create.return_value = self.quiz

        result = lancer_quiz(stock)

        self.assertTrue(result)
        create.assert_called_once_with(self.carte)

    def test_lancer_quiz_rejects_malformed_ai_output(self):
        from aiform import _validate_quiz

        invalid_quiz = {**self.quiz, "reponses": ["Une seule réponse"]}
        with self.assertRaisesRegex(ValueError, "exactement trois réponses"):
            _validate_quiz(invalid_quiz)

    @patch("carte_manager.random.choice")
    def test_random_card_uses_stock_and_rejects_empty_stock(self, random_choice):
        stock = Carte_musee()
        stock.card_list.extend([self.carte, Card(2, "Autre", 1800, "Auteur", "Description")])
        random_choice.return_value = self.carte

        self.assertIs(stock.get_random_card(), self.carte)
        random_choice.assert_called_once_with(stock.card_list)

        stock.card_list.clear()
        with self.assertRaisesRegex(ValueError, "Aucune carte disponible"):
            stock.get_random_card()


if __name__ == "__main__":
    unittest.main()
