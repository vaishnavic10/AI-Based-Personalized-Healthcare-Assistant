# TODO: Enhance Explore Region Diet Feature in Dashboard

## Steps to Complete

- [ ] Update backend meal generation to incorporate regional foods from CSV based on user's country/region
- [ ] Enhance Dashboard.tsx "Explore" card with preview of 2-3 popular regional foods, professional design (icons, animations, calories)
- [ ] Add logic to fetch/filter regional foods in frontend based on user data
- [ ] Ensure "View More" button redirects to full region diet page
- [ ] Test enhanced dashboard card display
- [ ] Verify meal recommendations include regional foods
- [ ] Ensure professional UI/UX and animations

## Notes
- Use UserContext for user data (country, region).
- Integrate with regional_foods.csv for food data.
- Update backend APIs (meal_api.py or diet_generator.py) for meal generation.
- Keep the card expandable but not overwhelming the dashboard.
