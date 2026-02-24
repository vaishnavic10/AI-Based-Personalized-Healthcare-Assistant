import pandas as pd
import os
import logging

logger = logging.getLogger(__name__)

def generate_diet_plan(user, food_database):
    """
    Generate a region-aware diet plan based on the user's profile and food database.
    """
    try:
        user_data = vars(user)
        region = user_data.get('region', '').strip().lower()
        country = user_data.get('country', '').strip().lower()
        dietary_restrictions = user_data.get('dietary_restrictions', [])
        if isinstance(dietary_restrictions, str):
            dietary_restrictions = [r.strip().lower() for r in dietary_restrictions.split(',') if r]

        data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
        regional_file = os.path.join(data_dir, 'regional_foods.csv')
        df_region = pd.DataFrame()

        if os.path.exists(regional_file):
            df_region = pd.read_csv(regional_file)
            # Filter by country first, then by region
            if country:
                df_region = df_region[df_region['country'].str.lower() == country]
            if region:
                df_region = df_region[df_region['region'].str.lower().str.contains(region)]
            if not df_region.empty:
                logger.info(f"Loaded {len(df_region)} regional foods for country: {country}, region: {region}")
            else:
                logger.warning(f"No regional foods found for country: {country or 'Unknown'}, region: {region or 'Unknown'}")

        # Convert main database dict → DataFrame
        df_food = pd.DataFrame([
            {"food_name": name, **vals} for name, vals in food_database.items()
        ])

        # Merge regional + main foods
        if not df_region.empty:
            df_food = pd.concat([df_food, df_region], ignore_index=True)

        # Apply dietary restrictions
        if not df_food.empty and dietary_restrictions:
            df_food = df_food[~df_food['diet_type'].str.lower().isin(dietary_restrictions)]

        # Ensure numeric types
        if 'calories' in df_food.columns:
            df_food['calories'] = pd.to_numeric(df_food['calories'], errors='coerce').fillna(0.0)
        if 'protein' in df_food.columns:
            df_food['protein'] = pd.to_numeric(df_food['protein'], errors='coerce').fillna(0.0)

        if df_food.empty:
            logger.warning("No matching foods after filtering; returning fallback diet")
            return [{"food_name": "Salad", "meal_type": "Lunch", "diet_type": "vegetarian", "calories": 150, "protein": 5}]

        # Pick sample plan
        diet_plan = df_food.sample(n=min(6, len(df_food))).to_dict(orient="records")
        logger.info(f"Generated diet plan with {len(diet_plan)} items for country {country or 'Unknown'}, region {region or 'Unknown'}")

        return diet_plan

    except Exception as e:
        logger.error(f"Error generating diet plan: {str(e)}")
        raise
