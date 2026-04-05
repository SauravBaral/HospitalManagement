#!/bin/bash

# Setup script for Medicare Connect Django Backend
# This script creates all necessary Django apps

echo "Setting up Medicare Connect Django Backend..."

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Create Django apps
echo "Creating Django apps..."

apps=("patients" "doctors" "appointments" "billing" "medical_records" "prescriptions" "departments")

for app in "${apps[@]}"; do
    if [ ! -d "$app" ]; then
        echo "Creating $app app..."
        python manage.py startapp $app
    else
        echo "$app app already exists, skipping..."
    fi
done

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "Please edit .env file with your configuration"
fi

# Run migrations
echo "Running migrations..."
python manage.py makemigrations
python manage.py migrate

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration"
echo "2. Create superuser: python manage.py createsuperuser"
echo "3. Run server: python manage.py runserver"
echo ""
