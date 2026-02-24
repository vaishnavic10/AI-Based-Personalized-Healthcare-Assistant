from flask import Flask, request, jsonify
from flask_cors import CORS
from region import get_diet_by_city_or_region
from meal_api import fetch_meal_plan
from health_risk import calculate_health_risk
import pandas as pd
import os
from auth import auth   
app = Flask(__name__)
CORS(app)


app.register_blueprint(auth, url_prefix="/api/auth")

@app.route("/", methods=["GET"])
def home():
    return {"message": "Backend running successfully!"}

if __name__ == "__main__":
    app.run(debug=True)

app = Flask(__name__)
CORS(app)

users = {}

@app.route("/api/user", methods=["POST"])
def create_user():
    data = request.get_json()
    users["user"] = data
    return jsonify({"message": "User created", "user": data}), 201


@app.route("/api/user/location", methods=["PUT"])
def update_location():
    data = request.get_json()
    users["user"]["city"] = data.get("city")
    users["user"]["pincode"] = data.get("pincode")
    users["user"]["region"] = data.get("region")
    return jsonify({"message": "Location updated", "user": users["user"]}), 200


@app.route("/api/regional-foods", methods=["GET"])
def get_regional_foods():
    country = request.args.get('country', '').lower().strip()
    region = request.args.get('region', '').lower().strip()

    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    regional_file = os.path.join(data_dir, 'regional_foods.csv')

    if not os.path.exists(regional_file):
        return jsonify({"error": "Regional foods data not found"}), 404

    df = pd.read_csv(regional_file)
    df['country'] = df['country'].str.lower()
    df['region'] = df['region'].str.lower()

    filtered = df
    if country:
        filtered = filtered[filtered['country'] == country]
    if region:
        filtered = filtered[filtered['region'].str.contains(region)]

    foods = filtered.to_dict(orient='records')
    return jsonify(foods)


@app.route("/api/diet", methods=["POST"])
def get_diet():
    data = request.get_json()
    city = data.get("city", "")
    region = data.get("region", "")
    country = data.get("country", "")
    pincode = data.get("pincode", "")
    diet_type = data.get("diet_type", "vegetarian")
    calories = data.get("target_calories", 2000)
    protein_goal = data.get("protein_goal", 150)
    carbs_goal = data.get("carbs_goal", 250)
    fat_goal = data.get("fat_goal", 70)
    seed = data.get("seed", "")

    # 1️⃣ Get region-based fallback meals (your local data)
    region_meals = get_diet_by_city_or_region(city, region, country)

    # 2️⃣ Get regional foods for inclusion in meal plan
    regional_foods = []
    data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
    regional_file = os.path.join(data_dir, 'regional_foods.csv')
    if os.path.exists(regional_file):
        df = pd.read_csv(regional_file)
        df['country'] = df['country'].str.lower()
        df['region'] = df['region'].str.lower()
        filtered = df
        if country:
            filtered = filtered[filtered['country'] == country.lower()]
        if region:
            filtered = filtered[filtered['region'].str.contains(region.lower())]
        regional_foods = filtered['food_name'].tolist()[:5]  # Top 5 for inclusion

    # 3️⃣ Fetch personalized online meal plan with seed for variation and regional foods included
    api_meals = fetch_meal_plan(calories=calories, diet=diet_type, seed=seed, include_ingredients=regional_foods)

    # 4️⃣ Scale meals to match user's macro goals
    if "meals" in api_meals and api_meals["meals"]:
        scaled_meals = scale_meals_to_goals(api_meals["meals"], calories, protein_goal, carbs_goal, fat_goal)
        api_meals["meals"] = scaled_meals

    # 5️⃣ Combine both results
    return jsonify({
        "region": region_meals.get("region"),
        "region_diet": region_meals.get("diet"),
        "personalized_plan": api_meals.get("meals", []),
        "nutrients": api_meals.get("nutrients", {}),
    })

def scale_meals_to_goals(meals, total_calories, protein_goal, carbs_goal, fat_goal):
    """
    Scale meal macros to match user's goals while maintaining proportions
    """
    # Calculate target macros per meal (assuming 3 meals per day)
    meals_per_day = 3
    protein_per_meal = protein_goal / meals_per_day
    carbs_per_meal = carbs_goal / meals_per_day
    fat_per_meal = fat_goal / meals_per_day
    calories_per_meal = total_calories / meals_per_day

    scaled_meals = []
    for meal in meals:
        if "nutrition" in meal and "nutrients" in meal["nutrition"]:
            nutrients = meal["nutrition"]["nutrients"]

            # Get current values
            current_calories = nutrients.get("calories", 0)
            current_protein = nutrients.get("protein", 0)
            current_carbs = nutrients.get("carbohydrates", 0)
            current_fat = nutrients.get("fat", 0)

            if current_calories > 0:
                # Calculate scaling factors
                calorie_scale = calories_per_meal / current_calories
                protein_scale = protein_per_meal / current_protein if current_protein > 0 else calorie_scale
                carbs_scale = carbs_per_meal / current_carbs if current_carbs > 0 else calorie_scale
                fat_scale = fat_per_meal / current_fat if current_fat > 0 else calorie_scale

                # Use average scaling factor to maintain balance
                avg_scale = (calorie_scale + protein_scale + carbs_scale + fat_scale) / 4

                # Apply scaling
                nutrients["calories"] = round(calories_per_meal, 1)
                nutrients["protein"] = round(current_protein * avg_scale, 1)
                nutrients["carbohydrates"] = round(current_carbs * avg_scale, 1)
                nutrients["fat"] = round(current_fat * avg_scale, 1)

        scaled_meals.append(meal)

    return scaled_meals


@app.route("/api/health-risk", methods=["POST"])
def get_health_risk():
    """Calculate and return health risk score based on user data"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No user data provided"}), 400

        # Calculate health risk
        risk_assessment = calculate_health_risk(data)

        return jsonify(risk_assessment), 200

    except Exception as e:
        return jsonify({"error": f"Failed to calculate health risk: {str(e)}"}), 500
