from user_management import UserProfile
from health_considerations import adjust_for_health_conditions
from recommendation_engine import load_model, recommend_diet
import os

# ---------------- RULE-BASED DIET LOGIC ----------------
def generate_rule_based_diet(user):
    region = getattr(user, 'region', 'General')
    conditions = getattr(user, 'health_conditions', [])
    goal = getattr(user, 'goal', 'general')

    # ✅ Define region + condition-based rules
    rules = {
        "South India": {
            "Diabetes": ["Ragi idli", "Vegetable upma", "Millet dosa"],
            "Hypertension": ["Coconut water", "Steamed veggies", "Low-salt sambar"],
            "Obesity": ["Oats porridge", "Sprout salad", "Ragi roti"]
        },
        "North India": {
            "Diabetes": ["Multigrain roti", "Moong dal", "Lauki sabzi"],
            "Hypertension": ["Low-salt dal", "Boiled veggies", "Brown rice khichdi"],
            "Obesity": ["Sprout salad", "Boiled egg whites", "Low-oil dal"]
        },
        "West India": {
            "Diabetes": ["Jowar roti", "Bhindi sabzi", "Moong dal khichdi"],
            "Hypertension": ["Steamed fish", "Low-salt poha", "Lentil soup"],
        },
        "East India": {
            "Diabetes": ["Brown rice", "Mixed veg curry", "Steamed fish"],
            "Hypertension": ["Boiled veggies", "Lentil soup", "Green salad"],
        },
        "General": {
            "Diabetes": ["Oats porridge", "Vegetable soup", "Fruit bowl"],
            "Hypertension": ["Low-salt salad", "Coconut water", "Steamed veggies"],
        }
    }

    # Pick diet plan based on user's first health condition
    condition = conditions[0] if conditions else "General"
    region_rules = rules.get(region, rules["General"])
    diet_plan = region_rules.get(condition, ["Balanced regional meals"])

    return diet_plan


# ---------------- MAIN FUNCTION ----------------
def main():
    try:
        # Create example user
        user = UserProfile(
            user_id=1,
            age=30,
            gender='Male',
            weight=70,
            height=175,
            activity_level='Moderately Active',
            dietary_restrictions=['Vegan'],
            health_conditions=['Diabetes'],
        )
        user.region = "South India"
        user.goal = "weight_loss"

        print(f"User Profile: {vars(user)}")

        # ✅ Generate personalized diet plan (no database)
        diet_plan = generate_rule_based_diet(user)
        print("\nRule-Based Diet Plan:")
        for i, meal in enumerate(diet_plan, 1):
            print(f"Meal {i}: {meal}")

        # ✅ Adjust for health conditions (optional enhancement)
        adjusted_plan = adjust_for_health_conditions(diet_plan, user.health_conditions)
        print("\nAdjusted Diet Plan:")
        for i, meal in enumerate(adjusted_plan, 1):
            print(f"Meal {i}: {meal}")

        # ✅ Optional AI recommendation model
        try:
            model_path = '../models/diet_recommender.pkl'
            if os.path.exists(model_path):
                model = load_model(model_path)
                recommended_diet = recommend_diet(vars(user), model)
                print("\nRecommended Diet from Model:", recommended_diet)
            else:
                print("\nNote: No trained model found, skipping ML recommendations.")
        except Exception as e:
            print(f"\nModel Error: {e}")

    except Exception as e:
        print(f"\nUnexpected Error: {str(e)}")


if __name__ == "__main__":
    main()
