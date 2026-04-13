from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, Task, Habit, Thought, DiaryEntry
from datetime import datetime
import json
import os

app = Flask(__name__, template_folder='../templates', static_folder='../static')
app.config['SECRET_KEY'] = 'dayflow-super-secret-key-123'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:////tmp/dayflow.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

login_manager = LoginManager()
login_manager.login_view = 'login'
login_manager.init_app(app)

@app.before_request
def create_tables():
    # Only create if they don't exist yet in the session
    # In Vercel, this runs in the serverless instance
    if not os.path.exists('/tmp/dayflow.db'):
        with app.app_context():
            db.create_all()

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# --- ROUTES ---

@app.route('/')
def index():
    thoughts = Thought.query.order_by(Thought.timestamp.desc()).limit(15).all()
    # Provide simple time formatting
    for t in thoughts:
        diff = datetime.utcnow() - t.timestamp
        hours = diff.total_seconds() / 3600
        if hours < 1:
            t.time_str = "Just now"
        elif hours < 24:
            t.time_str = f"{int(hours)}h ago"
        else:
            t.time_str = f"{int(hours/24)}d ago"
    return render_template('index.html', thoughts=thoughts)

@app.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
        
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        user = User.query.filter_by(email=email).first()
        
        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            return redirect(url_for('dashboard'))
        else:
            flash('Login failed. Check your email and password.')
            
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('dashboard'))
        
    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        password = request.form.get('password')
        
        user_exists = User.query.filter_by(email=email).first()
        if user_exists:
            flash('Email already used.')
            return redirect(url_for('register'))
            
        hashed_password = generate_password_hash(password)
        new_user = User(name=name, email=email, password_hash=hashed_password)
        db.session.add(new_user)
        db.session.commit()
        
        login_user(new_user)
        return redirect(url_for('dashboard'))
        
    return render_template('register.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

@app.route('/dashboard')
@login_required
def dashboard():
    today = datetime.utcnow().date()
    # Get today's tasks
    tasks = Task.query.filter_by(user_id=current_user.id, date=today).all()
    # Get habits
    habits = Habit.query.filter_by(user_id=current_user.id).all()
    
    # Calculate progress
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.is_completed)
    progress_pct = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
    
    return render_template('dashboard.html', 
                          tasks=tasks, 
                          habits=habits,
                          total=total_tasks,
                          done=completed_tasks,
                          progress=progress_pct)

@app.route('/diary', methods=['GET', 'POST'])
@login_required
def diary():
    if request.method == 'POST':
        text = request.form.get('text')
        if text:
            entry = DiaryEntry(user_id=current_user.id, text=text)
            db.session.add(entry)
            db.session.commit()
            flash('Diary entry saved.')
            return redirect(url_for('diary'))
            
    entries = DiaryEntry.query.filter_by(user_id=current_user.id).order_by(DiaryEntry.timestamp.desc()).all()
    # Format entries
    for e in entries:
        e.date_str = e.timestamp.strftime('%B %d, %Y - %I:%M %p')
    return render_template('diary.html', entries=entries)

# --- API ENDPOINTS ---

@app.route('/add_thought', methods=['POST'])
def add_thought():
    data = request.json
    mood = data.get('mood', '✨')
    text = data.get('text', '')
    if text:
        new_thought = Thought(mood=mood, text=text)
        db.session.add(new_thought)
        db.session.commit()
        return jsonify({"success": True})
    return jsonify({"success": False, "error": "Empty text"})

@app.route('/add_task', methods=['POST'])
@login_required
def add_task():
    data = request.json
    title = data.get('title')
    category = data.get('category', 'work')
    if title:
        new_task = Task(title=title, category=category, user_id=current_user.id)
        db.session.add(new_task)
        db.session.commit()
        return jsonify({"success": True, "id": new_task.id})
    return jsonify({"success": False})

@app.route('/toggle_task/<int:task_id>', methods=['POST'])
@login_required
def toggle_task(task_id):
    task = Task.query.get_or_404(task_id)
    if task.user_id == current_user.id:
        task.is_completed = not task.is_completed
        db.session.commit()
        return jsonify({"success": True, "state": task.is_completed})
    return jsonify({"success": False}), 403

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=8000)
