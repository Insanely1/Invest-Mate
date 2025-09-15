

import pymysql
import os
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text
from flask_cors import CORS  # Import CORS
from dotenv import load_dotenv  # Import dotenv to load .env file

load_dotenv()  # Load environment variables from .env file

app = Flask(__name__)

# Enable CORS for all routes and all domains
CORS(app)

# Retrieve the MySQL connection string from the environment variable
mysql_url = os.getenv('MYSQL_URL')

# Check if the environment variable is set
if mysql_url is None:
    raise ValueError("MYSQL_URL environment variable is not set")

# Set the database URI using the environment variable
app.config['SQLALCHEMY_DATABASE_URI'] = mysql_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Define the Stock model


class Stock(db.Model):
    __tablename__ = 'stock'  # Table name

    id = db.Column(db.Integer, primary_key=True)  # Primary key
    # Stock name, cannot be null
    stock_name = db.Column(db.String(255), nullable=False)
    # Stock price, cannot be null
    price = db.Column(db.Integer, nullable=False)

    def __init__(self, stock_name, price):
        self.stock_name = stock_name
        self.price = price

    def to_dict(self):
        """Convert the Stock object to a dictionary."""
        return {
            'id': self.id,
            'stock_name': self.stock_name,
            'price': self.price
        }

# Function to convert the result into a dictionary (used for raw SQL queries)


def row_to_dict(row):
    return dict(row._mapping)

# Test route to check MySQL connection


@app.route('/test-connection', methods=['GET'])
def test_connection():
    try:
        with app.app_context():
            result = db.session.execute(text('SELECT 1'))
            result = row_to_dict(result.fetchone())
        return jsonify({'message': 'Connection successful!', 'result': result}), 200
    except Exception as e:
        return jsonify({'message': 'Connection failed!', 'error': str(e)}), 500

# 1. CREATE - Add a new stock


@app.route('/stock', methods=['POST'])
def add_stock():
    data = request.get_json()  # Get the data from the POST request
    stock_name = data.get('stock_name')
    price = data.get('price')

    if not stock_name or not price:
        return jsonify({'message': 'Stock name and price are required!'}), 400

    # Create a new Stock record
    new_stock = Stock(stock_name=stock_name, price=price)

    try:
        db.session.add(new_stock)
        db.session.commit()
        return jsonify({'message': 'Stock added successfully!', 'stock': new_stock.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Error adding stock', 'error': str(e)}), 500

# 2. READ - Get a stock by its ID


@app.route('/stock/<int:id>', methods=['GET'])
def get_stock(id):
    stock = Stock.query.get(id)  # Get stock by its ID
    if stock:
        return jsonify({'stock': stock.to_dict()}), 200
    else:
        return jsonify({'message': 'Stock not found'}), 404

# 3. UPDATE - Update stock details


@app.route('/stock/<int:id>', methods=['PUT'])
def update_stock(id):
    stock = Stock.query.get(id)  # Get stock by its ID
    if not stock:
        return jsonify({'message': 'Stock not found'}), 404

    data = request.get_json()  # Get data from the request
    stock_name = data.get('stock_name', stock.stock_name)
    price = data.get('price', stock.price)

    # Update the stock
    stock.stock_name = stock_name
    stock.price = price

    try:
        db.session.commit()
        return jsonify({'message': 'Stock updated successfully!', 'stock': stock.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Error updating stock', 'error': str(e)}), 500

# 4. DELETE - Delete a stock by its ID


@app.route('/stock/<int:id>', methods=['DELETE'])
def delete_stock(id):
    stock = Stock.query.get(id)  # Get stock by its ID
    if not stock:
        return jsonify({'message': 'Stock not found'}), 404

    try:
        db.session.delete(stock)
        db.session.commit()
        return jsonify({'message': 'Stock deleted successfully!'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Error deleting stock', 'error': str(e)}), 500

# 5. READ - Fetch all stocks


@app.route('/stocks', methods=['GET'])
def get_all_stocks():
    try:
        # Query all stocks from the database
        stocks = Stock.query.all()
        # Convert the list of Stock objects to a list of dictionaries
        stock_list = [stock.to_dict() for stock in stocks]
        return jsonify({'message': 'Stocks fetched successfully!', 'stocks': stock_list}), 200
    except Exception as e:
        return jsonify({'message': 'Error fetching stocks', 'error': str(e)}), 500


# Start the Flask app
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
