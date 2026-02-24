import logging
from typing import Dict, List, Any

logger = logging.getLogger(__name__)

class HealthRiskCalculator:
    def __init__(self):
        # Risk thresholds based on standard medical guidelines
        self.bmi_thresholds = {
            'underweight': 18.5,
            'normal': 25,
            'overweight': 30,
            'obese': 35
        }

        # Age risk factors (multipliers)
        self.age_risk_factors = {
            'diabetes': {20: 1.0, 30: 1.2, 40: 1.5, 50: 2.0, 60: 2.5, 70: 3.0},
            'hypertension': {20: 1.0, 30: 1.1, 40: 1.3, 50: 1.8, 60: 2.2, 70: 2.8},
            'heart_disease': {20: 1.0, 30: 1.2, 40: 1.6, 50: 2.2, 60: 2.8, 70: 3.5}
        }

        # Activity level risk modifiers
        self.activity_modifiers = {
            'sedentary': 1.3,
            'lightly active': 1.1,
            'moderately active': 1.0,
            'very active': 0.8
        }

    def calculate_bmi(self, weight: float, height: float) -> float:
        """Calculate BMI from weight (kg) and height (cm)"""
        height_m = height / 100
        return round(weight / (height_m ** 2), 1)

    def get_bmi_category(self, bmi: float) -> str:
        """Get BMI category"""
        if bmi < self.bmi_thresholds['underweight']:
            return 'underweight'
        elif bmi < self.bmi_thresholds['normal']:
            return 'normal'
        elif bmi < self.bmi_thresholds['overweight']:
            return 'overweight'
        elif bmi < self.bmi_thresholds['obese']:
            return 'obese'
        else:
            return 'severely obese'

    def get_age_risk_factor(self, age: int, condition: str) -> float:
        """Get age-based risk factor for a condition"""
        if condition not in self.age_risk_factors:
            return 1.0

        factors = self.age_risk_factors[condition]
        # Find the appropriate age bracket
        for age_threshold in sorted(factors.keys(), reverse=True):
            if age >= age_threshold:
                return factors[age_threshold]
        return 1.0

    def get_activity_modifier(self, activity_level: str) -> float:
        """Get activity level modifier"""
        return self.activity_modifiers.get(activity_level.lower(), 1.0)

    def assess_diabetes_risk(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Assess diabetes risk"""
        age = user_data.get('age', 30)
        bmi = self.calculate_bmi(user_data.get('weight', 70), user_data.get('height', 170))
        activity_level = user_data.get('activity_level', 'moderately active')
        existing_conditions = [c.lower() for c in user_data.get('health_conditions', [])]

        base_risk = 0

        # BMI factor
        if bmi >= 30:
            base_risk += 40
        elif bmi >= 25:
            base_risk += 20
        elif bmi >= 23:
            base_risk += 10

        # Age factor
        if age >= 45:
            base_risk += 20
        elif age >= 35:
            base_risk += 10

        # Activity factor
        activity_modifier = self.get_activity_modifier(activity_level)
        base_risk = int(base_risk * activity_modifier)

        # Family history or existing conditions (simplified)
        if 'diabetes' in existing_conditions or 'prediabetes' in existing_conditions:
            base_risk = min(base_risk + 30, 100)

        risk_level = 'low' if base_risk < 30 else 'moderate' if base_risk < 60 else 'high'

        return {
            'risk_score': min(base_risk, 100),
            'risk_level': risk_level,
            'factors': ['High BMI', 'Age', 'Low activity'] if base_risk > 20 else []
        }

    def assess_hypertension_risk(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Assess hypertension risk"""
        age = user_data.get('age', 30)
        bmi = self.calculate_bmi(user_data.get('weight', 70), user_data.get('height', 170))
        activity_level = user_data.get('activity_level', 'moderately active')
        existing_conditions = [c.lower() for c in user_data.get('health_conditions', [])]

        base_risk = 0

        # Age factor (hypertension increases with age)
        if age >= 60:
            base_risk += 35
        elif age >= 45:
            base_risk += 20
        elif age >= 35:
            base_risk += 10

        # BMI factor
        if bmi >= 30:
            base_risk += 25
        elif bmi >= 25:
            base_risk += 15

        # Activity factor
        activity_modifier = self.get_activity_modifier(activity_level)
        base_risk = int(base_risk * activity_modifier)

        # Existing conditions
        if 'hypertension' in existing_conditions or 'high blood pressure' in existing_conditions:
            base_risk = min(base_risk + 40, 100)

        risk_level = 'low' if base_risk < 25 else 'moderate' if base_risk < 50 else 'high'

        return {
            'risk_score': min(base_risk, 100),
            'risk_level': risk_level,
            'factors': ['Age', 'High BMI', 'Low activity'] if base_risk > 15 else []
        }

    def assess_heart_disease_risk(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Assess heart disease risk"""
        age = user_data.get('age', 30)
        bmi = self.calculate_bmi(user_data.get('weight', 70), user_data.get('height', 170))
        activity_level = user_data.get('activity_level', 'moderately active')
        gender = user_data.get('gender', 'male').lower()
        existing_conditions = [c.lower() for c in user_data.get('health_conditions', [])]

        base_risk = 0

        # Age and gender factor
        if gender == 'male':
            if age >= 55:
                base_risk += 30
            elif age >= 45:
                base_risk += 20
        else:  # female
            if age >= 65:
                base_risk += 30
            elif age >= 55:
                base_risk += 20

        # BMI factor
        if bmi >= 30:
            base_risk += 25
        elif bmi >= 25:
            base_risk += 15

        # Activity factor
        activity_modifier = self.get_activity_modifier(activity_level)
        base_risk = int(base_risk * activity_modifier)

        # Existing conditions
        if any(cond in existing_conditions for cond in ['hypertension', 'high blood pressure', 'diabetes', 'high cholesterol']):
            base_risk = min(base_risk + 25, 100)

        risk_level = 'low' if base_risk < 20 else 'moderate' if base_risk < 40 else 'high'

        return {
            'risk_score': min(base_risk, 100),
            'risk_level': risk_level,
            'factors': ['Age', 'High BMI', 'Sedentary lifestyle'] if base_risk > 15 else []
        }

    def calculate_overall_risk_score(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate overall health risk score and potential conditions"""
        try:
            bmi = self.calculate_bmi(user_data.get('weight', 70), user_data.get('height', 170))
            bmi_category = self.get_bmi_category(bmi)

            # Assess risks for different conditions
            diabetes_risk = self.assess_diabetes_risk(user_data)
            hypertension_risk = self.assess_hypertension_risk(user_data)
            heart_risk = self.assess_heart_disease_risk(user_data)

            # Calculate overall score as weighted average
            overall_score = int((diabetes_risk['risk_score'] + hypertension_risk['risk_score'] + heart_risk['risk_score']) / 3)

            # Determine overall risk level
            if overall_score < 30:
                overall_risk_level = 'low'
            elif overall_score < 60:
                overall_risk_level = 'moderate'
            else:
                overall_risk_level = 'high'

            # Identify potential conditions at risk
            potential_conditions = []
            if diabetes_risk['risk_level'] in ['moderate', 'high']:
                potential_conditions.append('Diabetes')
            if hypertension_risk['risk_level'] in ['moderate', 'high']:
                potential_conditions.append('Hypertension')
            if heart_risk['risk_level'] in ['moderate', 'high']:
                potential_conditions.append('Heart Disease')

            # Generate recommendations
            recommendations = []
            if bmi_category in ['overweight', 'obese', 'severely obese']:
                recommendations.append("Focus on weight management through diet and exercise")
            if user_data.get('activity_level', '').lower() == 'sedentary':
                recommendations.append("Increase physical activity to at least moderate levels")
            if user_data.get('age', 30) >= 40:
                recommendations.append("Schedule regular health check-ups")
            if not potential_conditions:
                recommendations.append("Maintain healthy lifestyle habits")

            return {
                'overall_score': overall_score,
                'overall_risk_level': overall_risk_level,
                'bmi': bmi,
                'bmi_category': bmi_category,
                'potential_conditions': potential_conditions,
                'condition_details': {
                    'diabetes': diabetes_risk,
                    'hypertension': hypertension_risk,
                    'heart_disease': heart_risk
                },
                'recommendations': recommendations[:3],  # Limit to top 3
                'last_updated': '2024-01-01'  # Could be dynamic
            }

        except Exception as e:
            logger.error(f"Error calculating health risk score: {str(e)}")
            return {
                'overall_score': 0,
                'overall_risk_level': 'unknown',
                'bmi': 0,
                'bmi_category': 'unknown',
                'potential_conditions': [],
                'condition_details': {},
                'recommendations': ['Unable to calculate risk score'],
                'error': str(e)
            }

# Global calculator instance
calculator = HealthRiskCalculator()

def calculate_health_risk(user_data: Dict[str, Any]) -> Dict[str, Any]:
    """Main function to calculate health risk score"""
    return calculator.calculate_overall_risk_score(user_data)
