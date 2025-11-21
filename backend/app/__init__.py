from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables from backend/.env when the app starts.
# This ensures keys like GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are available
# even if the process wasn't started with those env vars exported.
load_dotenv()
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate

from .config import Config, DevelopmentConfig, ProductionConfig 
from .models import db

# Routers
from .routes.auth import auth_bp
from .routes.usuario_routes import usuario_bp
from .routes.sala_routes import sala_bp
from .routes.tarea_routes import tarea_bp
from .routes.sesion_routes import sesion_bp
from .routes.tecnica_routes import tecnica_bp
from .routes.recompensa_routes import recompensa_bp
from .routes.progreso_routes import progreso_bp
from .routes.dashboard_routes import dashboard_bp
from .routes.estadisticas_routes import estadisticas_bp

# Controllers
from .controllers.pomodoro_controller import pomodoro_controller
from .controllers.meditacion_controller import meditacion_controller
from .controllers.todo_controller import todo_controller
from .controllers.recompensa_controller import recompensa_controller

def create_app(config_name='development'):
    app = Flask(__name__)

    # Cargar configuración
    if config_name == "development":
        app.config.from_object(DevelopmentConfig)
    elif config_name == "production":
        app.config.from_object(ProductionConfig)
    else:
        app.config.from_object(Config)

    # Inicializar extensiones
    db.init_app(app)
    CORS(app, origins=app.config.get('CORS_ORIGINS', '*'))
    jwt = JWTManager(app)
    migrate = Migrate(app, db)

    # Registrar blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(usuario_bp, url_prefix='/api/usuarios')
    app.register_blueprint(sala_bp, url_prefix='/api/salas')
    app.register_blueprint(tarea_bp, url_prefix='/api/tareas')
    app.register_blueprint(sesion_bp, url_prefix='/api/sesiones')
    app.register_blueprint(tecnica_bp, url_prefix='/api/tecnicas')
    app.register_blueprint(recompensa_bp, url_prefix='/api/recompensas')
    app.register_blueprint(progreso_bp, url_prefix='/api/progreso')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    # compat route expected by some frontend code
    app.register_blueprint(estadisticas_bp, url_prefix='/api')

    app.register_blueprint(pomodoro_controller, url_prefix='/api/productividad')
    app.register_blueprint(meditacion_controller, url_prefix='/api/bienestar')
    app.register_blueprint(todo_controller, url_prefix='/api/productividad')
    app.register_blueprint(recompensa_controller, url_prefix='/api/gamificacion')

    return app