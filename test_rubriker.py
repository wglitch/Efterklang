import unittest
from unittest.mock import patch
from rubriker import headlines,review,similar

class HeadlinesTest(unittest.TestCase):
    def test_details_of_one_event(self):
        titles=review({1:'Man häktad i Karlskoga',2:'Vapenvila mellan Ukraina och Ryssland',
                       3:'USA och Kina förlänger tullpausen',5:'USA pausar tullar mot Kina'})
        self.assertEqual(len(titles),3)
        self.assertIn('Vapenvila',titles[1])

    def test_new_legal_stage(self):
        self.assertFalse(similar('En gripen efter rånet i Flen','En häktad efter rånet i Flen'))

    def test_one_start_one_headline(self):
        with patch('rubriker.summarize',return_value=[
            {'start':1,'rubrik':'Brand i en skola i Lund'},
            {'start':1,'rubrik':'Rektorn stänger skolan'},
            {'start':2,'rubrik':'Tågen går igen i Kiruna'}]):
            self.assertEqual(len(headlines(['ABC '*40,'DEF '*40])),2)
