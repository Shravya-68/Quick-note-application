# Quick Note Application

Simple single-page notes app using Flask and SQLite.

Quick start (Windows):

1. Create a virtual environment and activate it:

```powershell
python -m venv venv
venv\Scripts\Activate.ps1  # or venv\Scripts\activate
```

2. Install requirements:

```powershell
pip install -r requirements.txt
```

3. Run the app:

```powershell
python app.py
```

4. Open http://127.0.0.1:5000 in your browser.

Files:
- `app.py` - Flask backend and API
- `templates/index.html` - Single-page frontend
- `static/style.css` and `static/app.js` - Frontend assets
