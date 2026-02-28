# SeniorVoice Frontend - AI Integration Guide pour les développeurs Back-end (Python)

Salut l'équipe ! 👋

Voici le guide d'intégration pour connecter vos APIs Python au React Frontend.
L'objectif est que le Frontend reste très basique (Dumb UI) :
1. J'envoie le fichier Audio (Blob/Webm) à l'API 1 (Speech).
2. L'API 1 me renvoie le Texte (`{"text": "..."}`).
3. J'envoie ce Texte à l'API 2 (Intent).
4. L'API 2 me renvoie l'Intent en JSON (`{"intent": "...", "entities": {...}}`).
5. Le Frontend affiche le Popup tout seul basé sur ce JSON.

Voici ce que vous devez configurer dans votre code Python pour que la liaison marche 100% avec le bouton Micro.

---

## 🎧 API 1 : Speech-to-Text (Le Transcripteur)
**Ce que mon bouton React fait :** 
Quand l'utilisateur arrête de parler, mon code prend l'audio (format `webm` encapsulé) et l'envoie via une requête `POST` "Multipart Form-Data" sous la clé form `audio`.

### Ce que votre serveur Python doit recevoir :
- **Endpoint idéal** : `POST /api/speech` (configurable dans mon fichier `.env` via `VITE_SPEECH_API_URL`)
- **Type de contenu** : `multipart/form-data`
- **Nom du paramètre attendu** : `audio`

### Ce que votre serveur Python DOIT retourner :
Le Frontend s'attend à recevoir exactement ce format JSON :
```json
{
  "text": "la phrase que le senior a dite"
}
```

### Exemple en Python (FastAPI/Flask) :
Si vous utilisez FastAPI par exemple, voici comment attraper ce que le React bouton vous envoie :

```python
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# N'OUBLIEZ PAS LE CORS POUR QUE REACT (Localhost:5173/5175) PUISSE PARLER A PYTHON !
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Ou specifier http://localhost:5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/speech")
async def transcribe(audio: UploadFile = File(...)):
    # 1. Sauvegarder ou traiter le fichier audio entrant (souvent .webm venant du web)
    # my_text = votre_modele_ia.process(audio.file)
    
    # 2. Retourner EXACTEMENT ce format JSON
    return {"text": "Bonjour, pouvez vous me rappeler mon médicament ?"}
```

---

## 🧠 API 2 : Intent & Entity Extraction (Le Cerveau NLP)

**Ce que l'orchestrateur React fait :** 
Dès que je reçois le texte de l'API 1, je l'envoie en JSON direct via une requête `POST` à l'API 2.

### Ce que votre serveur Python doit recevoir :
- **Endpoint idéal** : `POST /api/intent` (configurable dans mon fichier `.env` via `VITE_INTENT_API_URL`)
- **Type de contenu** : `application/json`
- **Body reçu depuis React :**
```json
{
  "text": "Bonjour, pouvez vous me rappeler mon médicament ?"
}
```

### Ce que votre serveur Python DOIT retourner :
C'est ici que toute l'intelligence se passe. Mon frontend ne fait **aucun IF/ELSE sur le texte**. Il va juste lire le JSON que vous me retournez pour dessiner la popup. 

Vous devez me retourner :
```json
{
  "intent": "medication",
  "entities": {
    "time": "14:00"
  }
}
```

*Note : L'objet `entities` peut contenir n'importe quelles clés (date, personne, etc.), le React va juste boucler dessus et les afficher dans le popup automatiquement.*

### Exemple en Python (FastAPI/Flask) :
```python
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Toujours le CORS !
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextRequest(BaseModel):
    text: str

@app.post("/api/intent")
async def get_intent(req: TextRequest):
    # 1. Analyser le texte entrant (req.text) avec GPT, SpaCy, etc.
    # intent_data = mon_nlp_model.predict(req.text)
    
    # 2. Retourner STRICTEMENT la structure {intent, entities}
    return {
        "intent": "medication", 
        "entities": {
            "time": "14:00"
        }
    }
```

---

## 🚀 Comment lier vos APIs avec mon code React ?

C'est super simple, l'intégration est déjà codée de mon côté dans les fichiers `src/services/speechApi.ts` et `src/services/intentApi.ts`.

Tout ce que vous avez à faire, c'est de m'indiquer vos URLs (exemple : `http://127.0.0.1:8000`), et je les mettrai dans mon fichier `.env` :

```env
# Dans le dossier React "seniorvoice", créez ou modifiez le fichier .env :

VITE_SPEECH_API_URL=http://localhost:8000/api/speech    # Donnez-moi l'URL du gars 1
VITE_INTENT_API_URL=http://localhost:8001/api/intent    # Donnez-moi l'URL du gars 2
```

Dès que vos APIs Python (FastAPI/Flask) tournent sur vos machines (ou sur un serveur partagé comme ngrok/render), le bouton micro va magiquement :
1. S'animer en enregistrant l'audio.
2. Appeler l'URL du gars 1 -> affichera "*Transcribing...*"
3. Prendre son texte et l'envoyer à l'URL du gars 2 -> affichera "*Understanding...*"
4. Afficher la superbe carte popup avec les informations exactes du dictionnaire `"entities"` !

**Point Critique :** Pensez bien à configurer `CORS` sur vos serveurs Python. Sinon le navigateur bloquera les requêtes entre le React (port 5173/5175) et votre Python (Port 8000/5000) !!!
