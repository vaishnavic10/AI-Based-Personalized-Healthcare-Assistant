def get_diet_by_city_or_region(city, region=None, country=None):
    city = city.lower().strip() if city else ""
    country = country.lower().strip() if country else ""

    # Expanded city-country to region mapping
    city_country_to_region = {
        ("delhi", "india"): "north india",
        ("chandigarh", "india"): "north india",
        ("lucknow", "india"): "north india",
        ("chennai", "india"): "south india",
        ("bangalore", "india"): "south india",
        ("hyderabad", "india"): "south india",
        ("mumbai", "india"): "west india",
        ("pune", "india"): "west india",
        ("nagpur", "india"): "west india",
        ("kolkata", "india"): "east india",
        ("guwahati", "india"): "east india",
        ("patna", "india"): "east india",
        ("new york", "usa"): "north america",
        ("los angeles", "usa"): "north america",
        ("chicago", "usa"): "north america",
        ("miami", "usa"): "south america",
        ("houston", "usa"): "south america",
        ("london", "uk"): "europe",
        ("manchester", "uk"): "europe",
        ("birmingham", "uk"): "europe",
    }

    # Fallback to region if provided
    detected_region = city_country_to_region.get((city, country))
    if not detected_region and region:
        region_lower = region.lower()
        if "north" in region_lower:
            detected_region = "north india" if country == "india" else "north america"
        elif "south" in region_lower:
            detected_region = "south india" if country == "india" else "south america"
        elif "east" in region_lower:
            detected_region = "east india" if country == "india" else "europe"
        elif "west" in region_lower:
            detected_region = "west india" if country == "india" else "north america"
        else:
            detected_region = "other"

    final_region = detected_region or "other"

    # Updated region diets with country-specific foods
    region_diets = {
        "north india": ["Paratha", "Dal Makhani", "Roti"],
        "south india": ["Idli", "Dosa", "Sambar"],
        "west india": ["Poha", "Roti", "Sabzi"],
        "east india": ["Rice", "Fish Curry", "Vegetable Curry"],
        "north america": ["Pancakes", "Sandwiches", "Burgers"],
        "south america": ["Tacos", "Chili", "Burritos"],
        "europe": ["Fish and Chips", "Shepherd's Pie", "Roast Dinner"],
        "other": ["Fruits", "Vegetables", "Balanced Meal"],
    }

    return {
        "region": final_region.replace(" ", " ").title(),
        "diet": region_diets.get(final_region, region_diets["other"]),
    }
