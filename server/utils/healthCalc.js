export const getBmiCategory = (bmi) => {
  if (bmi < 18.5) return { label: 'Underweight',  color: '#60a5fa', cls: 'bmi-under'  };
  if (bmi < 25)   return { label: 'Normal Weight', color: '#22c55e', cls: 'bmi-normal' };
  if (bmi < 30)   return { label: 'Overweight',    color: '#f59e0b', cls: 'bmi-over'   };
  return               { label: 'Obese',          color: '#ef4444', cls: 'bmi-obese'  };
};

export const ACTIVITY_FACTORS = {
  sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, veryactive: 1.9,
};

export const calcCalories = (weight, height, age, gender, activity) => {
  const bmr = gender === 'female'
    ? 10 * weight + 6.25 * height - 5 * age - 161
    : 10 * weight + 6.25 * height - 5 * age + 5;
  return Math.round(bmr * (ACTIVITY_FACTORS[activity] || 1.55));
};

export const calcWater = (weight, activity) => {
  const base = weight * 0.033;
  const bonus = ['active','veryactive'].includes(activity) ? 0.5 : 0;
  return +(base + bonus).toFixed(1);
};

export const getDietPlan = (goal, bmi, gender) => {
  const plans = {
    'Weight Loss':  `Focus on a caloric deficit of 400–500 kcal/day. Prioritise lean protein (chicken, fish, legumes), high-fibre vegetables, and complex carbs. Avoid refined sugars and processed foods. Drink 2.5–3 L water daily.`,
    'Weight Gain':  `Aim for a caloric surplus of 300–500 kcal/day. Include calorie-dense whole foods: nuts, avocados, whole grains, dairy. Combine with strength training 3–4×/week for lean mass gain.`,
    'Maintenance':  `Balanced macros: 45–55% carbs, 25–30% protein, 20–30% healthy fats. Prioritise whole foods, seasonal vegetables, and consistent meal timing. Limit ultra-processed snacks.`,
    'Muscle Gain':  `High protein intake: 1.6–2.2 g per kg body weight. Pair with progressive resistance training. Pre/post-workout nutrition matters — include fast-digesting carbs around workouts.`,
  };
  return plans[goal] || plans['Maintenance'];
};