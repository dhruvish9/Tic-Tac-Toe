"""
Tic Tac Toe Web Application - Backend (Flask)
Serves the HTML pages and static files (CSS, JS) for the game.
"""

from flask import Flask, render_template

app = Flask(__name__)

@app.route('/')
def index():
    """Renders the main Tic Tac Toe game page."""
    return render_template('index.html')

if __name__ == '__main__':
    # Run the application locally on localhost, port 5000
    # debug=True allows for auto-reloading during development
    app.run(host='127.0.0.1', port=5000, debug=True)
