import os
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

app = Flask(__name__, static_folder='static', template_folder='templates')
# Use a DATABASE_URL environment variable (Postgres on Render) or fall back to local SQLite
db_url = os.environ.get('DATABASE_URL')
if db_url:
    app.config['SQLALCHEMY_DATABASE_URI'] = db_url
else:
    # ensure instance directory exists and use absolute path for sqlite
    here = os.path.dirname(os.path.abspath(__file__))
    instance_dir = os.path.join(here, 'instance')
    os.makedirs(instance_dir, exist_ok=True)
    sqlite_path = os.path.join(instance_dir, 'notes.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.abspath(sqlite_path)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)


class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'content': self.content,
            'created_at': self.created_at.replace(microsecond=0).isoformat() + 'Z'
        }


def create_tables():
    with app.app_context():
        db.create_all()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/notes', methods=['GET', 'POST'])
def notes():
    if request.method == 'GET':
        notes = Note.query.order_by(Note.created_at.desc()).all()
        return jsonify([n.to_dict() for n in notes])

    data = request.get_json() or {}
    content = (data.get('content') or '').strip()
    if not content:
        return jsonify({'error': 'content required'}), 400
    note = Note(content=content)
    db.session.add(note)
    db.session.commit()
    return jsonify(note.to_dict()), 201


@app.route('/api/notes/<int:note_id>', methods=['PUT', 'DELETE'])
def note_detail(note_id):
    note = Note.query.get_or_404(note_id)
    if request.method == 'PUT':
        data = request.get_json() or {}
        content = (data.get('content') or '').strip()
        if not content:
            return jsonify({'error': 'content required'}), 400
        note.content = content
        db.session.commit()
        return jsonify(note.to_dict())

    # DELETE
    db.session.delete(note)
    db.session.commit()
    return jsonify({'result': True})


if __name__ == '__main__':
    # If using the local SQLite fallback, ensure the parent directory exists
    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
    if db_uri.startswith('sqlite:///'):
        db_path = db_uri.replace('sqlite:///', '')
        db_dir = os.path.dirname(db_path)
        if db_dir and not os.path.exists(db_dir):
            os.makedirs(db_dir, exist_ok=True)

    create_tables()
    app.run(debug=True, host='127.0.0.1', port=5000)
