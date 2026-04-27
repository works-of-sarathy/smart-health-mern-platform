export const getDietPlan = (goal, bmi, gender) => {
  const plans = {
    'Weight Loss':  `Focus on a caloric deficit of 400–500 kcal/day. Prioritise lean protein (chicken, fish, legumes), high-fibre vegetables, and complex carbs. Avoid refined sugars and processed foods. Drink 2.5–3 L water daily.`,
    'Weight Gain':  `Aim for a caloric surplus of 300–500 kcal/day. Include calorie-dense whole foods: nuts, avocados, whole grains, dairy. Combine with strength training 3–4×/week for lean mass gain.`,
    'Maintenance':  `Balanced macros: 45–55% carbs, 25–30% protein, 20–30% healthy fats. Prioritise whole foods, seasonal vegetables, and consistent meal timing. Limit ultra-processed snacks.`,
    'Muscle Gain':  `High protein intake: 1.6–2.2 g per kg body weight. Pair with progressive resistance training. Pre/post-workout nutrition matters — include fast-digesting carbs around workouts.`,
  };
  return plans[goal] || plans['Maintenance'];
};