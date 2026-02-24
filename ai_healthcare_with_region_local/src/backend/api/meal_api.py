import os
import requests
from dotenv import load_dotenv

load_dotenv()
SPOONACULAR_API_KEY = os.getenv("SPOONACULAR_API_KEY")

def fetch_meal_plan(calories=2000, diet=None, exclude=None, seed=None, include_ingredients=None):
    """
    Fetches a daily meal plan from Spoonacular API.
    Returns JSON with meals and nutrients.
    """
    if not SPOONACULAR_API_KEY:
        return {"error": "Missing Spoonacular API key."}

    url = "https://api.spoonacular.com/mealplanner/generate"

    params = {
        "apiKey": SPOONACULAR_API_KEY,
        "timeFrame": "day",  # day or week
        "targetCalories": calories,
    }

    if diet:
        params["diet"] = diet.lower()
    if exclude:
        params["exclude"] = ",".join(exclude)
    if seed:
        # Use seed to generate consistent but varied results
        # Add timestamp to ensure different results each time regenerate is clicked
        import hashlib
        import time
        timestamp = str(int(time.time() * 1000))  # millisecond precision
        seed_with_time = f"{seed}-{timestamp}"
        hash_obj = hashlib.md5(seed_with_time.encode())
        random_seed = int(hash_obj.hexdigest(), 16) % 1000000
        params["random"] = random_seed
    if include_ingredients:
        params["includeIngredients"] = ",".join(include_ingredients)

    try:
        response = requests.get(url, params=params)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        return {"error": str(e)}
