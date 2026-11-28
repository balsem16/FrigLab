\# FrigLab



Application web intelligente permettant de détecter des ingrédients alimentaires à partir d'images et de faciliter la gestion des recettes et des listes de courses.



\## Technologies utilisées



\- \*\*Backend :\*\* Python, Django, Django REST Framework

\- \*\*Frontend :\*\* React, Vite, Axios

\- \*\*Base de données :\*\* PostgreSQL

\- \*\*Intelligence artificielle :\*\* YOLO11 (Ultralytics)

\- \*\*Authentification :\*\* JWT



\## Prérequis



Avant de commencer, installer :



\- Python

\- Node.js et npm

\- PostgreSQL

\- Git



\## Installation et configuration



\### 1. Cloner le projet



```bash

git clone https://github.com/balsem16/FrigLab.git

cd FrigLab

```



\### 2. Configurer le Backend



Créer un environnement virtuel :



```bash

python -m venv venv

```



Activer l'environnement sous Windows :



```powershell

venv\\Scripts\\activate

```



Installer les dépendances :



```bash

pip install -r requirements.txt

```



\### 3. Configurer la base de données PostgreSQL



1\. Ouvrir PostgreSQL avec pgAdmin.

2\. Créer une base de données nommée `friglab\_db`.

3\. Copier le fichier `.env.example` et le renommer en `.env`.

4\. Modifier les informations de connexion selon votre configuration PostgreSQL.



\### 4. Configurer le fichier `.env`



Exemple :



```env

SECRET\_KEY=generate\_your\_own\_secret\_key

DB\_NAME=friglab\_db

DB\_USER=postgres

DB\_PASSWORD=your\_postgresql\_password

DB\_HOST=localhost

DB\_PORT=5432

```



\*\*Important :\*\* Chaque développeur doit utiliser ses propres identifiants PostgreSQL et générer sa propre clé secrète Django. Ne jamais publier le fichier `.env` sur GitHub.



\### 5. Appliquer les migrations



À la racine du projet :



```bash

python manage.py migrate

```



\### 6. Lancer le Backend



```bash

python manage.py runserver

```



Le Backend sera accessible à :



http://127.0.0.1:8000/



\### 7. Configurer le Frontend



Ouvrir un deuxième terminal :



```bash

cd frontend

npm install

```



\### 8. Lancer le Frontend



```bash

npm run dev

```



Le Frontend sera accessible à :



http://localhost:5173/



\## Modèle d'intelligence artificielle



Le modèle YOLO utilisé pour la détection des ingrédients est situé dans :



```text

ingredients/ai/weights/best.pt

```



Ce fichier est inclus dans le dépôt GitHub.



\## Structure du projet



```text

FrigLab/

├── accounts/

├── config/

├── ingredients/

│   └── ai/

│       └── weights/

│           └── best.pt

├── recipes/

├── shopping/

├── frontend/

├── ml\_training/

├── manage.py

├── requirements.txt

├── .env.example

└── README.md

```



\## Remarques



\- Vérifier que PostgreSQL est démarré avant de lancer Django.

\- Lancer le Backend et le Frontend dans deux terminaux différents.

\- Ne jamais partager le fichier `.env`.

\- Chaque développeur doit créer son propre fichier `.env` localement.

