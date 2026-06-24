/** The Ugandan food database — ported from the Flutter nutrition screen. */

export interface FoodItem {
  name: string;
  macro: string;
  note: string;
}

export interface FoodSection {
  emoji: string;
  title: string;
  subtitle: string;
  color: string;
  items: FoodItem[];
}

export const foodSections: FoodSection[] = [
  {
    emoji: '🥩', title: 'Protein', subtitle: 'Build and repair muscle', color: '#FF6B3D',
    items: [
      { name: 'Mukene (dried silver fish)', macro: '48g protein / 100g', note: 'Cheapest protein in Uganda. Lake Victoria staple.' },
      { name: 'Tilapia (grilled)', macro: '26g protein / 100g', note: 'Lake Victoria tilapia. Lean, excellent quality.' },
      { name: 'Chicken / kuku (grilled)', macro: '31g protein / 100g', note: 'Roadside kuku is fine. Remove the skin.' },
      { name: 'Eggs (2–3 per day)', macro: '13g protein / 100g', note: 'Best value protein. Eat whole — fat is not the enemy.' },
      { name: 'Beans (boiled)', macro: '9g protein / 100g', note: 'Protein + slow carbs. Great for muscle building.' },
      { name: 'Groundnuts (small handful)', macro: '26g protein / 100g', note: 'High calorie — 30g is enough per sitting.' },
      { name: 'Soya (boiled)', macro: '17g protein / 100g', note: 'Underused in Uganda. Very high plant protein.' },
    ],
  },
  {
    emoji: '🌽', title: 'Carbs', subtitle: 'Fuel your training', color: '#FFD60A',
    items: [
      { name: 'Matooke (cooked)', macro: '30g carbs / 100g', note: 'Good pre-workout fuel. Very common in central Uganda.' },
      { name: 'Sweet potato (boiled)', macro: '20g carbs / 100g', note: 'Better than posho for fat loss — more fiber.' },
      { name: 'Posho / Ugali', macro: '22g carbs / 100g', note: 'The staple. Always eat with protein — posho alone builds nothing.' },
      { name: 'Rice (white, cooked)', macro: '28g carbs / 100g', note: 'Fast-digesting. Best eaten around workouts.' },
      { name: 'Banana (ripe)', macro: '23g carbs / 100g', note: 'Quick carb. Good pre-workout. Cheap and everywhere.' },
      { name: 'Millet bread', macro: '25g carbs / 100g', note: 'Higher fiber and iron than white posho. Worth finding.' },
      { name: 'Irish potato (boiled)', macro: '17g carbs / 100g', note: 'Light, easy to digest. Common in western Uganda.' },
    ],
  },
  {
    emoji: '🥦', title: 'Vegetables', subtitle: 'Vitamins, minerals, fiber', color: '#30D158',
    items: [
      { name: 'Nakati (African nightshade)', macro: '4g protein / 100g', note: 'High iron and calcium. Cook with groundnut paste.' },
      { name: 'Sukuma wiki / Kale', macro: '3g protein / 100g', note: 'Cheap and everywhere. Iron, calcium, fiber.' },
      { name: 'Dodo (amaranth leaves)', macro: '3g protein / 100g', note: 'High iron. Excellent for muscle building.' },
      { name: 'Cabbage (cooked)', macro: '24 kcal / 100g', note: 'Low calorie, fills you up. Good for fat loss.' },
      { name: 'Avocado (half daily)', macro: '15g fat / 100g', note: 'Uganda has excellent avocado. Healthy fats for muscle gain.' },
      { name: 'Tomatoes + onions', macro: 'Base of most dishes', note: 'Low calorie. Real health benefits.' },
    ],
  },
  {
    emoji: '🥛', title: 'Fats & Dairy', subtitle: 'Hormones, joints, recovery', color: '#0A84FF',
    items: [
      { name: 'Fresh milk (whole)', macro: '3.4g protein / 100ml', note: 'Kampala fresh milk is good quality. Full fat is fine.' },
      { name: 'Yogurt (plain, unsweetened)', macro: '6g protein / 100g', note: 'Good post-workout protein. Avoid the flavored ones.' },
      { name: 'Sim sim / Sesame', macro: '18g protein / 100g', note: 'High calorie. Small amounts in groundnut sauce.' },
      { name: 'Cooking oil (sunflower)', macro: 'Limit to 1 tbsp / meal', note: 'Calories add up fast with oil.' },
    ],
  },
];

export interface GoalPlan {
  icon: string; // Ionicons name
  title: string;
  color: string;
  dailyFoods: string[];
  tip: string;
}

export const goalPlans: GoalPlan[] = [
  {
    icon: 'barbell', title: 'Build muscle', color: '#FF4500',
    dailyFoods: [
      '3–4 eggs in the morning',
      'Mukene or tilapia with posho at lunch',
      'Beans + matooke in the evening',
      'A handful of groundnuts as a snack',
      '2–3 litres of water daily',
    ],
    tip: 'Eat more than you think you need. Muscle requires a calorie surplus. If your weight is not going up, eat more.',
  },
  {
    icon: 'flame', title: 'Lose fat', color: '#30D158',
    dailyFoods: [
      'Eggs + nakati or sukuma wiki for breakfast',
      'Tilapia or chicken + sweet potato at lunch',
      'Beans + salad in the evening',
      'Avoid posho and rice in the evening',
      '2–3 litres of water — it reduces hunger',
    ],
    tip: 'Protein at every meal is the single biggest change you can make. It keeps you full and protects your muscle while you lose fat.',
  },
  {
    icon: 'walk', title: 'Get fit', color: '#0A84FF',
    dailyFoods: [
      'Balanced plate: protein + carb + vegetable at every meal',
      'Banana or matooke before training',
      'Eggs or yogurt after training',
      'Limit rolex bread and fried foods to 2× per week',
      '2 litres of water minimum',
    ],
    tip: 'Consistency beats perfection. Eat real Ugandan food at proper portions and you will see results within 6 weeks.',
  },
];

export interface Article {
  icon: string;
  title: string;
  body: string;
}

export const articles: Article[] = [
  {
    icon: 'egg-outline', title: 'Why protein matters',
    body:
      'Protein is what your muscle is made from. Every time you train, you create small tears in the muscle fibres. Protein repairs those tears and makes the muscle slightly bigger and stronger.\n\nWithout enough protein, you will train hard and see very little change. Aim for at least 1.5g of protein per kg of your body weight per day. For a 70kg person, that is 105g — roughly 4 eggs, 150g of tilapia, and a cup of beans across the day.',
  },
  {
    icon: 'flash-outline', title: 'Carbs are not the enemy',
    body:
      "Carbs are your body's preferred fuel source. They power your workouts and help you recover. Cutting carbs completely is not necessary and makes training feel terrible.\n\nThe goal is timing, not elimination. Eat your biggest carb portions around training — before for energy, after for recovery. Matooke, sweet potato, and banana are all excellent choices.",
  },
  {
    icon: 'water-outline', title: 'Drink more water',
    body:
      'Even mild dehydration — losing 2% of your body weight in water — reduces strength, focus, and endurance. Most people in Kampala do not drink enough water, especially during training.\n\nAim for 2–3 litres per day. More if you train hard or it is hot. If your urine is dark yellow, you are dehydrated. It should be pale.',
  },
  {
    icon: 'moon-outline', title: 'Sleep is when you grow',
    body:
      'Training breaks the muscle down. Sleep is when it rebuilds. Most of your growth hormone is released during deep sleep.\n\nGetting less than 7 hours of sleep will limit your progress no matter how well you train or eat. Prioritize it. Consistent 10pm–6am sleep beats any supplement.',
  },
];
