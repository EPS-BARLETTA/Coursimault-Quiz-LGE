/* Catalogue des classeurs : une entrée par classe, des chapitres, des quiz.
   Pour ajouter un quiz : déposer le fichier .html dans le dossier de la classe,
   ajouter dans son <head> la ligne
     <script src="../assets/garde.js" data-classe="7C2"></script>
   puis ajouter une ligne ci-dessous. */
window.CATALOGUE = {
  annee: '2026-2027',
  prof: 'C. Coursimault',
  ecole: 'LGE',
  classes: [
    {
      id: '7C2', niveau: '7e', titre: 'Classe de 7C2',
      chapitres: [
        { num: 1, titre: 'Ensembles de nombres et chiffres romains', quiz: [
          { fichier: 'ch1-quiz1-ensembles.html', titre: 'Quiz 1 – Ensembles de nombres et chiffres romains',
            info: '28 questions', desc: 'Les ensembles ℕ, ℤ, 𝔻, ℚ, 𝕀, les nombres irrationnels et les chiffres romains.' },
          { fichier: 'ch1-quiz2-ensembles.html', titre: 'Quiz 2 – Révisions pour le devoir',
            info: '40 questions + atelier', desc: 'Vocabulaire, plus petit ensemble, racines carrées, chiffres romains, vrai ou faux. Atelier de chiffres romains à volonté.' }
        ]},
        { num: 3, titre: 'Opérations sur les entiers', quiz: [
          { fichier: 'ch3-operations.html', titre: 'Quiz de répétition – Opérations',
            info: 'Questions au hasard · 10 à 40', desc: 'Vocabulaire, propriétés, puissances, priorités, parenthèses et traductions.' }
        ]}
      ]
    },
    {
      id: '5C4', niveau: '5e', titre: 'Classe de 5C4',
      chapitres: [
        { num: 2, titre: 'Racines carrées et racines cubiques', quiz: [
          { fichier: 'ch2-racines.html', titre: 'Quiz de répétition – Racines carrées et cubiques',
            info: 'Questions au hasard · 10 à 40', desc: 'Carrés et cubes parfaits, encadrements, propriétés, simplification, développement, dénominateurs.' }
        ]}
      ]
    },
    {
      id: '4C4', niveau: '4e', titre: 'Classe de 4C4',
      chapitres: [
        { num: 2, titre: 'Approche graphique d’une fonction', quiz: [
          { fichier: 'ch2-fonctions.html', titre: 'Quiz de répétition – Approche graphique d’une fonction',
            info: 'Questions au hasard · 10 à 40', desc: 'Images et antécédents, domaine, signe, variations, extrema, comparaison de fonctions.' }
        ]}
      ]
    }
  ]
};
