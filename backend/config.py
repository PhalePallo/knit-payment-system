from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path


@dataclass(frozen=True)
class Config:
    debug: bool = os.getenv("FLASK_DEBUG", "0") == "1"
    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    sqlalchemy_database_uri: str = field(default_factory=lambda: _default_db_uri())
    sqlalchemy_track_modifications: bool = False
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:3000")


@dataclass(frozen=True)
class DevelopmentConfig(Config):
    debug: bool = True
    sqlalchemy_database_uri: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{Path(__file__).resolve().parent / 'knit_payments.db'}",
    )


@dataclass(frozen=True)
class ProductionConfig(Config):
    debug: bool = False
    cors_origins: str = os.getenv("CORS_ORIGINS", "https://yourdomain.com")


@dataclass(frozen=True)
class TestingConfig(Config):
    testing: bool = True
    sqlalchemy_database_uri: str = "sqlite:///:memory:"


def _default_db_uri() -> str:
    base = Path(__file__).resolve().parent
    return f"sqlite:///{base / 'knit_payments.db'}"


_ENV_MAP: dict[str, type[Config]] = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}


def load_config() -> Config:
    env = os.getenv("FLASK_ENV", "development")
    config_cls = _ENV_MAP.get(env, DevelopmentConfig)
    return config_cls()
