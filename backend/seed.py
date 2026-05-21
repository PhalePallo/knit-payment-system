"""Standalone seeding script. Run: python seed.py"""

from app import create_app, seed_data

if __name__ == "__main__":
    app = create_app()
    seed_data(app)
    print("Seeding complete.")
