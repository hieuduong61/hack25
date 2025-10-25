import os
from datetime import timedelta

class Config:
    """Flask application configuration"""

    # Flask settings
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    DEBUG = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'

    # Server settings
    HOST = os.environ.get('FLASK_HOST', '0.0.0.0')
    PORT = int(os.environ.get('FLASK_PORT', 5000))

    # Database settings (SQLite for simplicity)
    DATABASE_PATH = os.environ.get('DATABASE_PATH', 'data/html_reader.db')

    # File upload settings
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', 'data/uploads')
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB max file size

    # CORS settings
    CORS_HEADERS = 'Content-Type'

    # Session settings
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)

    # API settings
    API_TITLE = 'HTML Reader API'
    API_VERSION = '1.0.0'

    # Pagination settings
    DEFAULT_PAGE_SIZE = 10
    MAX_PAGE_SIZE = 100

    # Storage settings
    STORAGE_TYPE = os.environ.get('STORAGE_TYPE', 'json')  # 'json' or 'sqlite'
    JSON_STORAGE_PATH = os.environ.get('JSON_STORAGE_PATH', 'data/html_data.json')

    # Logging settings
    LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
    LOG_FILE = os.environ.get('LOG_FILE', 'data/app.log')

    @staticmethod
    def init_app(app):
        """Initialize application"""
        # Create necessary directories
        os.makedirs('data', exist_ok=True)
        os.makedirs('data/uploads', exist_ok=True)


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    # In production, ensure SECRET_KEY is set via environment variable


class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    DATABASE_PATH = ':memory:'


# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
