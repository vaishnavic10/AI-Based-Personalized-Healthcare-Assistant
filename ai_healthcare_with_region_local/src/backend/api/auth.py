from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import jwt
from pymongo import MongoClient

auth = Blueprint('auth', __name__)

# ----------------------------
# ⭐ MongoDB Atlas Connection
# ----------------------------
client = MongoClient(
    "mongodb+srv://vaishnavichopade2004:vaivi1977@cluster0.ybffv.mongodb.net/"
)

db = client["healthcare_assistant"]
users = db["users"]
login_logs = db["login_logs"]

# ----------------------------
# JWT Secret Key
# ----------------------------
SECRET_KEY = "your-secret-key"


# ----------------------------
# User Registration
# ----------------------------
@auth.route("/register", methods=["POST"])
def register():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    # Check if user exists
    if users.find_one({"email": email}):
        return jsonify({"error": "User already exists"}), 400

    # Hash the password
    hashed_password = generate_password_hash(password)

    # Insert into DB
    users.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "created_at": datetime.utcnow()
    })

    return jsonify({"message": "User registered successfully"}), 201


# ----------------------------
# User Login
# ----------------------------
@auth.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    user = users.find_one({"email": email})

    # Authentication failure
    if not user or not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid email or password"}), 401

    # Create JWT Token
    token = jwt.encode(
        {
            "email": user["email"],
            "exp": datetime.utcnow() + timedelta(hours=24)
        },
        SECRET_KEY,
        algorithm="HS256"
    )

    # Store login time in MongoDB
    login_logs.insert_one({
        "email": email,
        "login_time": datetime.utcnow()
    })

    return jsonify({
        "message": "Login successful",
        "token": token
    }), 200
