from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_cors import CORS
import os
from dotenv import load_dotenv
from supabase import create_client, Client
from werkzeug.security import generate_password_hash, check_password_hash
import uuid
from datetime import datetime

# Load environment variables
load_dotenv()

# Created Flask app
app = Flask(__name__, template_folder="templates", static_folder="static")
app.secret_key = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
CORS(app)

# Supabase client setup
supabase: Client = create_client(
    os.getenv('SUPABASE_URL'),
    os.getenv('SUPABASE_KEY')
)

# Home route
@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('classroom'))
    return redirect(url_for('login'))

# Login route
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')

        try:
            response = supabase.table('users').select('*').eq('email', email).maybeSingle().execute()
            user = response.data

            if user and check_password_hash(user['password'], password):
                session['user_id'] = user['id']
                session['username'] = user['username']
                session['role'] = user['role']
                return jsonify({'success': True, 'redirect': '/classroom'})
            else:
                return jsonify({'success': False, 'message': 'Invalid email or password'}), 401
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500

    return render_template('login.html')

# Register route
@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    username = data.get('username')
    role = data.get('role', 'student')

    try:
        existing_user = supabase.table('users').select('*').eq('email', email).maybeSingle().execute()

        if existing_user.data:
            return jsonify({'success': False, 'message': 'Email already registered'}), 400

        user_id = str(uuid.uuid4())
        hashed_password = generate_password_hash(password)

        supabase.table('users').insert({
            'id': user_id,
            'email': email,
            'username': username,
            'password': hashed_password,
            'role': role,
            'created_at': datetime.utcnow().isoformat()
        }).execute()

        session['user_id'] = user_id
        session['username'] = username
        session['role'] = role

        return jsonify({'success': True, 'redirect': '/classroom'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Classroom dashboard
@app.route('/classroom')
def classroom():
    if 'user_id' not in session:
        return redirect(url_for('login'))

    return render_template('classroom.html', username=session.get('username'), role=session.get('role'))

# Logout route
@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

# Activities API
@app.route('/api/activities', methods=['GET', 'POST'])
def activities():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401

    if request.method == 'POST':
        data = request.get_json()
        try:
            activity = {
                'id': str(uuid.uuid4()),
                'user_id': session['user_id'],
                'title': data.get('title'),
                'description': data.get('description'),
                'type': data.get('type'),
                'created_at': datetime.utcnow().isoformat()
            }
            supabase.table('activities').insert(activity).execute()
            return jsonify({'success': True, 'activity': activity}), 201
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500

    try:
        response = supabase.table('activities').select('*').eq('user_id', session['user_id']).execute()
        return jsonify({'success': True, 'activities': response.data}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Progress API
@app.route('/api/progress', methods=['GET', 'POST'])
def progress():
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401

    if request.method == 'POST':
        data = request.get_json()
        try:
            progress_record = {
                'id': str(uuid.uuid4()),
                'user_id': session['user_id'],
                'activity_id': data.get('activity_id'),
                'score': data.get('score'),
                'completed': data.get('completed', False),
                'timestamp': datetime.utcnow().isoformat()
            }
            supabase.table('progress').insert(progress_record).execute()
            return jsonify({'success': True, 'progress': progress_record}), 201
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500

    try:
        response = supabase.table('progress').select('*').eq('user_id', session['user_id']).execute()
        return jsonify({'success': True, 'progress': response.data}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Run the app
if __name__ == '__main__':
    app.run(debug=True, port=5000)