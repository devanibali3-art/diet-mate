import type {
  ChatMessage,
  DailyCheckIn,
  FeedbackEvent,
  UserProfile,
  WeeklyPlan,
} from "../types";
import { calculateNutritionTargets, getRelativeIsoDate } from "../utils/nutrition";

const baseCalc = calculateNutritionTargets({
  weightKg: 71.4,
  heightCm: 170,
  age: 29,
  gender: "female",
  activityLevel: "moderate",
  goal: "lose_weight",
  dietType: "eggetarian",
});

export const DEMO_PROFILE: UserProfile = {
  name: "Devani",
  age: 29,
  gender: "female",
  heightCm: 170,
  weightKg: 71.4,
  targetWeightKg: 65,
  activityLevel: "moderate",
  goal: "lose_weight",
  dietType: "eggetarian",
  allergies: ["Peanuts"],
  avoidFoods: ["Refined sugar", "Deep-fried snacks"],
  cuisinePreferences: ["North Indian", "South Indian", "Mediterranean"],
  budgetLevel: "moderate",
  mealsPerDay: 4,
  cookingTimeMinutes: 25,
  waterGoalGlasses: 8,
  bmi: baseCalc.bmi,
  bmr: baseCalc.bmr,
  targets: baseCalc.targets,
  onboardingCompleted: true,
};

export const DEMO_WEEKLY_PLAN: WeeklyPlan = {
  id: "demo-week-2",
  weekLabel: "Lean & High-Protein · Week 2",
  createdAt: getRelativeIsoDate(-3),
  targets: baseCalc.targets,
  adaptationSummary:
    "Adjusted dinner prep times under 15 minutes after 3 skipped late-night meals last week, and boosted breakfast protein to keep afternoon cravings low.",
  insights: [
    {
      id: "ins-1",
      title: "Faster, lighter dinners",
      description:
        "You skipped dinners 3 times last week, so I switched weeknight dinners to lighter 12–15 minute bowls and soups.",
      category: "schedule",
    },
    {
      id: "ins-2",
      title: "Protein-anchored mornings",
      description:
        "Added 24g+ protein to every breakfast to stabilize mid-morning energy and curb 4 PM snack hunger.",
      category: "adherence",
    },
    {
      id: "ins-3",
      title: "Calorie pace on track",
      description:
        "You are averaging -0.45 kg/week, right in the sustainable fat-loss zone. No aggressive cut needed.",
      category: "calories",
    },
  ],
  days: [
    {
      dayIndex: 0,
      dayName: "Monday",
      meals: [
        {
          id: "mon-b",
          slot: "breakfast",
          name: "Moong Dal Chilla with Paneer & Mint Chutney",
          description:
            "Crisp savory lentil crepes stuffed with spiced crumbled paneer and fresh coriander-mint chutney.",
          calories: 410,
          protein: 25,
          carbs: 44,
          fat: 14,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Yellow moong dal", quantity: "80 g", category: "Grains & Legumes" },
            { item: "Low-fat paneer", quantity: "70 g", category: "Dairy & Alternatives" },
            { item: "Fresh mint & coriander", quantity: "1/2 bunch", category: "Produce" },
            { item: "Ginger & green chili", quantity: "10 g", category: "Produce" },
            { item: "Cold-pressed mustard oil", quantity: "1 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Blend soaked yellow moong dal with ginger, green chili, and water into a smooth batter.",
            "Spread a thin ladle onto a hot non-stick tawa and drizzle 1 tsp oil.",
            "Top with crumbled spiced paneer and onions, fold, and serve hot with mint chutney.",
          ],
        },
        {
          id: "mon-l",
          slot: "lunch",
          name: "Rajma Brown Rice Bowl with Kachumber Salad",
          description:
            "Slow-simmered kidney bean masala over nutty brown rice paired with crunchy cucumber-tomato salad.",
          calories: 560,
          protein: 22,
          carbs: 82,
          fat: 13,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Cooked rajma (kidney beans)", quantity: "150 g", category: "Grains & Legumes" },
            { item: "Brown rice", quantity: "60 g dry", category: "Grains & Legumes" },
            { item: "Tomatoes & red onion", quantity: "150 g", category: "Produce" },
            { item: "Cucumber", quantity: "1 medium", category: "Produce" },
            { item: "Cumin & garam masala", quantity: "1 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Sauté diced onion, ginger-garlic, and pureed tomato with cumin and garam masala.",
            "Simmer cooked rajma in the gravy for 10 minutes until thick and glossy.",
            "Serve over steamed brown rice with fresh lemon-dressed kachumber salad.",
          ],
        },
        {
          id: "mon-s",
          slot: "snack",
          name: "Roasted Makhana & Greek Yogurt Dip",
          description:
            "Crunchy cumin-tossed fox nuts alongside cooling hung curd spiced with roasted jeera.",
          calories: 210,
          protein: 13,
          carbs: 22,
          fat: 7,
          prepTimeMinutes: 8,
          ingredients: [
            { item: "Makhana (fox nuts)", quantity: "30 g", category: "Spices & Pantry" },
            { item: "Plain Greek yogurt", quantity: "100 g", category: "Dairy & Alternatives" },
            { item: "Roasted cumin powder", quantity: "1/2 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Dry-roast makhana in a pan with a pinch of turmeric and black salt for 5 minutes.",
            "Whisk Greek yogurt with roasted cumin and serve as a protein-rich dip.",
          ],
        },
        {
          id: "mon-d",
          slot: "dinner",
          name: "12-Minute Egg Bhurji Lettuce & Roti Wrap",
          description:
            "Fluffy masala scrambled eggs tossed with bell peppers, wrapped in a light whole-wheat phulka.",
          calories: 430,
          protein: 26,
          carbs: 34,
          fat: 20,
          prepTimeMinutes: 12,
          adaptedNote: "Quick 12-min prep to prevent weeknight skipped dinners",
          ingredients: [
            { item: "Eggs", quantity: "3 whole", category: "Proteins" },
            { item: "Whole wheat atta", quantity: "45 g", category: "Grains & Legumes" },
            { item: "Bell peppers & spinach", quantity: "100 g", category: "Produce" },
            { item: "Turmeric & chili powder", quantity: "1/2 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Sauté finely chopped onion, bell pepper, and spinach for 3 minutes.",
            "Scramble 3 eggs with turmeric and black pepper until soft and moist.",
            "Serve inside a warm phulka with crisp lettuce leaves.",
          ],
        },
      ],
    },
    {
      dayIndex: 1,
      dayName: "Tuesday",
      meals: [
        {
          id: "tue-b",
          slot: "breakfast",
          name: "Masala Egg White & Veggie Omelette with Multigrain Toast",
          description:
            "Herb-flecked omelette packed with mushrooms and spinach on toasted seeded sourdough.",
          calories: 390,
          protein: 28,
          carbs: 36,
          fat: 14,
          prepTimeMinutes: 12,
          ingredients: [
            { item: "Eggs", quantity: "2 whole + 2 whites", category: "Proteins" },
            { item: "Multigrain bread", quantity: "2 slices", category: "Grains & Legumes" },
            { item: "Mushrooms & baby spinach", quantity: "120 g", category: "Produce" },
          ],
          recipeSteps: [
            "Sauté sliced mushrooms and spinach until wilted.",
            "Pour whisked eggs seasoned with herbs and cook until just set.",
            "Serve alongside toasted multigrain slices.",
          ],
        },
        {
          id: "tue-l",
          slot: "lunch",
          name: "Palak Paneer & Jowar Bhakri Plate",
          description:
            "Velvety iron-rich spinach puree simmered with seared paneer cubes and gluten-free sorghum flatbread.",
          calories: 550,
          protein: 26,
          carbs: 54,
          fat: 24,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Fresh spinach (palak)", quantity: "200 g", category: "Produce" },
            { item: "Low-fat paneer", quantity: "110 g", category: "Dairy & Alternatives" },
            { item: "Jowar (sorghum) flour", quantity: "60 g", category: "Grains & Legumes" },
            { item: "Garlic & cumin", quantity: "1 tbsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Blanch spinach and blend with garlic and green chili into a vibrant puree.",
            "Simmer with lightly pan-seared paneer cubes for 6 minutes.",
            "Serve hot with 2 soft jowar rotis.",
          ],
        },
        {
          id: "tue-s",
          slot: "snack",
          name: "Sprouted Moong Chaat with Pomegranate",
          description:
            "Zesty steamed green moong sprouts tossed with lemon juice, chaat masala, and ruby pomegranate.",
          calories: 195,
          protein: 11,
          carbs: 32,
          fat: 2,
          prepTimeMinutes: 7,
          ingredients: [
            { item: "Green moong sprouts", quantity: "100 g", category: "Grains & Legumes" },
            { item: "Pomegranate arils", quantity: "40 g", category: "Produce" },
            { item: "Lemon & chaat masala", quantity: "1 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Steam moong sprouts for 3 minutes until tender-crisp.",
            "Toss with diced cucumber, pomegranate, lemon juice, and chaat masala.",
          ],
        },
        {
          id: "tue-d",
          slot: "dinner",
          name: "Mediterranean Chickpea & Feta Quinoa Bowl",
          description:
            "Quick assembly bowl with roasted chickpeas, cherry tomatoes, cucumber, olives, and lemon-oregano dressing.",
          calories: 465,
          protein: 21,
          carbs: 52,
          fat: 18,
          prepTimeMinutes: 14,
          adaptedNote: "No-fuss assembly dinner under 15 minutes",
          ingredients: [
            { item: "Cooked quinoa", quantity: "130 g", category: "Grains & Legumes" },
            { item: "Boiled chickpeas", quantity: "100 g", category: "Grains & Legumes" },
            { item: "Feta cheese", quantity: "35 g", category: "Dairy & Alternatives" },
            { item: "Cherry tomatoes & cucumber", quantity: "140 g", category: "Produce" },
            { item: "Extra virgin olive oil", quantity: "1 tbsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Warm pre-cooked quinoa and chickpeas in a skillet with paprika for 4 minutes.",
            "Arrange over fresh chopped cucumber and cherry tomatoes.",
            "Crumble feta on top and finish with lemon-olive oil dressing.",
          ],
        },
      ],
    },
    {
      dayIndex: 2,
      dayName: "Wednesday",
      meals: [
        {
          id: "wed-b",
          slot: "breakfast",
          name: "High-Protein Oats Upma with Boiled Egg",
          description:
            "Savory South Indian-style rolled oats tempered with mustard seeds, curry leaves, and peas.",
          calories: 405,
          protein: 22,
          carbs: 48,
          fat: 13,
          prepTimeMinutes: 14,
          ingredients: [
            { item: "Rolled oats", quantity: "55 g", category: "Grains & Legumes" },
            { item: "Eggs", quantity: "2 boiled", category: "Proteins" },
            { item: "Green peas & carrots", quantity: "80 g", category: "Produce" },
            { item: "Mustard seeds & curry leaves", quantity: "1 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Temper mustard seeds, urad dal, and curry leaves in 1 tsp oil.",
            "Add carrots, peas, and dry-roasted oats with 1 cup hot water; cover 4 minutes.",
            "Serve alongside 2 sliced boiled eggs dusted with black pepper.",
          ],
        },
        {
          id: "wed-l",
          slot: "lunch",
          name: "Chana Masala with Jeera Millet (Foxtail)",
          description:
            "Protein-dense spiced chickpea curry paired with fluffy cumin-scented foxtail millet.",
          calories: 540,
          protein: 20,
          carbs: 78,
          fat: 15,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Cooked chickpeas", quantity: "160 g", category: "Grains & Legumes" },
            { item: "Foxtail millet", quantity: "60 g dry", category: "Grains & Legumes" },
            { item: "Onion & tomato puree", quantity: "150 g", category: "Produce" },
          ],
          recipeSteps: [
            "Cook foxtail millet with cumin seeds and 2x water until fluffy.",
            "Simmer chickpeas in spiced onion-tomato masala for 12 minutes.",
            "Garnish with fresh coriander and ginger juliennes.",
          ],
        },
        {
          id: "wed-s",
          slot: "snack",
          name: "Apple Slices with Almond Butter & Chia",
          description:
            "Crisp seasonal apple wedges paired with smooth almond butter (peanut-free) and chia seeds.",
          calories: 220,
          protein: 6,
          carbs: 26,
          fat: 11,
          prepTimeMinutes: 5,
          ingredients: [
            { item: "Apple", quantity: "1 medium", category: "Produce" },
            { item: "Almond butter", quantity: "1 tbsp", category: "Spices & Pantry" },
            { item: "Chia seeds", quantity: "1 tsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Slice apple thinly and spread almond butter evenly.",
            "Sprinkle chia seeds on top for extra omega-3s and crunch.",
          ],
        },
        {
          id: "wed-d",
          slot: "dinner",
          name: "Grilled Herb Paneer & Zucchini Skillet",
          description:
            "15-minute one-pan golden paneer strips seared with zucchini, broccoli, and garlic lemon butter.",
          calories: 445,
          protein: 28,
          carbs: 22,
          fat: 26,
          prepTimeMinutes: 15,
          adaptedNote: "Lighter evening carb load for restful sleep",
          ingredients: [
            { item: "Low-fat paneer", quantity: "130 g", category: "Dairy & Alternatives" },
            { item: "Zucchini & broccoli", quantity: "180 g", category: "Produce" },
            { item: "Olive oil & Italian herbs", quantity: "1 tbsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Toss paneer strips and sliced zucchini/broccoli in olive oil, garlic, and oregano.",
            "Sear in a hot cast-iron pan for 7–8 minutes until charred edges form.",
            "Finish with fresh lemon juice before serving.",
          ],
        },
      ],
    },
    {
      dayIndex: 3,
      dayName: "Thursday",
      meals: [
        {
          id: "thu-b",
          slot: "breakfast",
          name: "Besan Oats Pancakes with Spiced Curd",
          description:
            "Savory chickpea-flour and oat griddle cakes loaded with grated zucchini and fresh herbs.",
          calories: 395,
          protein: 21,
          carbs: 47,
          fat: 13,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Besan (chickpea flour)", quantity: "50 g", category: "Grains & Legumes" },
            { item: "Rolled oats", quantity: "25 g", category: "Grains & Legumes" },
            { item: "Plain Greek yogurt", quantity: "100 g", category: "Dairy & Alternatives" },
            { item: "Grated zucchini", quantity: "80 g", category: "Produce" },
          ],
          recipeSteps: [
            "Whisk besan, oat flour, grated zucchini, turmeric, and water into a thick batter.",
            "Cook 2 medium pancakes on a greased skillet for 3 minutes per side.",
            "Serve with chilled Greek yogurt seasoned with black pepper.",
          ],
        },
        {
          id: "thu-l",
          slot: "lunch",
          name: "Soya Keema Matar with Whole Wheat Roti",
          description:
            "High-protein minced soy granules simmered with green peas and aromatic Indian spices.",
          calories: 535,
          protein: 34,
          carbs: 62,
          fat: 14,
          prepTimeMinutes: 22,
          ingredients: [
            { item: "Soya granules", quantity: "55 g dry", category: "Proteins" },
            { item: "Green peas", quantity: "70 g", category: "Produce" },
            { item: "Whole wheat atta", quantity: "60 g", category: "Grains & Legumes" },
            { item: "Tomatoes & ginger", quantity: "120 g", category: "Produce" },
          ],
          recipeSteps: [
            "Rehydrate soya granules in hot salted water and squeeze dry.",
            "Cook in spiced tomato-ginger base with green peas for 10 minutes.",
            "Serve alongside 2 fresh whole-wheat rotis.",
          ],
        },
        {
          id: "thu-s",
          slot: "snack",
          name: "Masala Buttermilk & Roasted Chana",
          description:
            "Probiotic spiced chaas paired with crunchy roasted Bengal gram.",
          calories: 185,
          protein: 10,
          carbs: 26,
          fat: 4,
          prepTimeMinutes: 5,
          ingredients: [
            { item: "Plain yogurt", quantity: "100 g", category: "Dairy & Alternatives" },
            { item: "Roasted chana", quantity: "35 g", category: "Grains & Legumes" },
          ],
          recipeSteps: [
            "Blend yogurt with cold water, mint, and roasted cumin for buttermilk.",
            "Pair with a measured portion of crisp roasted chana.",
          ],
        },
        {
          id: "thu-d",
          slot: "dinner",
          name: "Warm Lentil, Spinach & Poached Egg Soup",
          description:
            "Comforting 14-minute red lentil broth finished with wilted spinach and a soft poached egg.",
          calories: 440,
          protein: 27,
          carbs: 46,
          fat: 15,
          prepTimeMinutes: 14,
          adaptedNote: "Light, soothing, and ready in 14 minutes",
          ingredients: [
            { item: "Masoor dal (red lentils)", quantity: "60 g", category: "Grains & Legumes" },
            { item: "Eggs", quantity: "2 whole", category: "Proteins" },
            { item: "Baby spinach", quantity: "100 g", category: "Produce" },
          ],
          recipeSteps: [
            "Simmer rinsed masoor dal in spiced vegetable broth for 10 minutes.",
            "Stir in spinach until wilted and gently poach eggs directly in the hot broth.",
            "Serve with cracked black pepper and lemon squeeze.",
          ],
        },
      ],
    },
    {
      dayIndex: 4,
      dayName: "Friday",
      meals: [
        {
          id: "fri-b",
          slot: "breakfast",
          name: "Poha with Green Peas, Tofu & Lemon",
          description:
            "Fluffy flattened rice tossed with golden tofu cubes, curry leaves, and fresh coriander.",
          calories: 385,
          protein: 19,
          carbs: 54,
          fat: 10,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Thick poha", quantity: "65 g", category: "Grains & Legumes" },
            { item: "Firm tofu", quantity: "90 g", category: "Proteins" },
            { item: "Green peas & onion", quantity: "80 g", category: "Produce" },
          ],
          recipeSteps: [
            "Rinse poha briefly and drain; pan-sear diced tofu until golden.",
            "Temper mustard seeds, onions, and peas, then fold in turmeric and poha.",
            "Top with tofu cubes, fresh lemon, and cilantro.",
          ],
        },
        {
          id: "fri-l",
          slot: "lunch",
          name: "South Indian Sambar Quinoa & Curd Bowl",
          description:
            "Tangy drumstick-carrot lentil sambar served over protein-rich quinoa with cooling yogurt.",
          calories: 545,
          protein: 24,
          carbs: 78,
          fat: 14,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Toor dal", quantity: "65 g", category: "Grains & Legumes" },
            { item: "Quinoa", quantity: "55 g dry", category: "Grains & Legumes" },
            { item: "Mixed sambar veggies", quantity: "150 g", category: "Produce" },
            { item: "Plain yogurt", quantity: "80 g", category: "Dairy & Alternatives" },
          ],
          recipeSteps: [
            "Cook toor dal with sambar powder, tamarind, and mixed vegetables.",
            "Serve over steamed quinoa with a side of chilled curd.",
          ],
        },
        {
          id: "fri-s",
          slot: "snack",
          name: "Whey-Free Berry Chia Pudding",
          description:
            "Creamy almond-milk chia jar layered with diced strawberries and pumpkin seeds.",
          calories: 215,
          protein: 9,
          carbs: 22,
          fat: 10,
          prepTimeMinutes: 5,
          ingredients: [
            { item: "Chia seeds", quantity: "25 g", category: "Spices & Pantry" },
            { item: "Unsweetened almond milk", quantity: "150 ml", category: "Dairy & Alternatives" },
            { item: "Mixed berries", quantity: "70 g", category: "Produce" },
          ],
          recipeSteps: [
            "Stir chia seeds into almond milk with cinnamon and chill at least 2 hours.",
            "Top with fresh berries right before eating.",
          ],
        },
        {
          id: "fri-d",
          slot: "dinner",
          name: "Greek Tzatziki Falafel Salad Plate",
          description:
            "Baked herb chickpea patties over crisp greens with cucumber-dill tzatziki and roasted peppers.",
          calories: 460,
          protein: 22,
          carbs: 48,
          fat: 19,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Cooked chickpeas", quantity: "130 g", category: "Grains & Legumes" },
            { item: "Greek yogurt", quantity: "90 g", category: "Dairy & Alternatives" },
            { item: "Mixed greens & peppers", quantity: "160 g", category: "Produce" },
          ],
          recipeSteps: [
            "Mash chickpeas with parsley, cumin, and garlic; pan-sear crisp patties in 6 minutes.",
            "Mix grated cucumber and dill into Greek yogurt for tzatziki.",
            "Serve over fresh salad greens.",
          ],
        },
      ],
    },
    {
      dayIndex: 5,
      dayName: "Saturday",
      meals: [
        {
          id: "sat-b",
          slot: "breakfast",
          name: "Ragi Dosa with Sambar & Egg Omelette",
          description:
            "Calcium-rich finger millet crepes paired with a fluffy single-egg herb omelette.",
          calories: 420,
          protein: 23,
          carbs: 52,
          fat: 13,
          prepTimeMinutes: 18,
          ingredients: [
            { item: "Ragi (finger millet) flour", quantity: "60 g", category: "Grains & Legumes" },
            { item: "Eggs", quantity: "2 whole", category: "Proteins" },
            { item: "Onion & coriander", quantity: "60 g", category: "Produce" },
          ],
          recipeSteps: [
            "Whisk ragi flour with buttermilk, onion, and cumin into a thin crepe batter.",
            "Pour crisp dosas on a hot tawa and pair with a spiced 2-egg omelette.",
          ],
        },
        {
          id: "sat-l",
          slot: "lunch",
          name: "Paneer Tikka Quinoa Pulao",
          description:
            "Smoky tandoori-spiced paneer tossed through aromatic vegetable quinoa pilaf.",
          calories: 565,
          protein: 29,
          carbs: 60,
          fat: 22,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Low-fat paneer", quantity: "120 g", category: "Dairy & Alternatives" },
            { item: "Quinoa", quantity: "65 g dry", category: "Grains & Legumes" },
            { item: "Bell peppers & carrots", quantity: "130 g", category: "Produce" },
          ],
          recipeSteps: [
            "Marinate paneer cubes in spiced yogurt and sear in a pan until golden.",
            "Fold into steamed vegetable quinoa tossed with whole garam masala.",
          ],
        },
        {
          id: "sat-s",
          slot: "snack",
          name: "Hummus & Crispy Cucumber-Carrot Sticks",
          description:
            "Garlic lemon chickpea hummus served with chilled crunchy veggie batons.",
          calories: 190,
          protein: 8,
          carbs: 22,
          fat: 8,
          prepTimeMinutes: 5,
          ingredients: [
            { item: "Classic hummus", quantity: "75 g", category: "Spices & Pantry" },
            { item: "Carrots & cucumber", quantity: "160 g", category: "Produce" },
          ],
          recipeSteps: [
            "Cut carrots and cucumber into crisp dippers.",
            "Serve alongside hummus dusted with smoked paprika.",
          ],
        },
        {
          id: "sat-d",
          slot: "dinner",
          name: "Tofu & Broccoli Sesame Stir-Fry",
          description:
            "High-protein wok-tossed tofu with crunchy broccoli florets in ginger-tamari glaze.",
          calories: 435,
          protein: 28,
          carbs: 30,
          fat: 21,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Firm tofu", quantity: "150 g", category: "Proteins" },
            { item: "Broccoli & snap peas", quantity: "180 g", category: "Produce" },
            { item: "Sesame oil & tamari", quantity: "1 tbsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Sear cubed tofu until crisp on edges.",
            "Stir-fry broccoli and ginger for 4 minutes, toss with tamari and sesame seeds.",
          ],
        },
      ],
    },
    {
      dayIndex: 6,
      dayName: "Sunday",
      meals: [
        {
          id: "sun-b",
          slot: "breakfast",
          name: "Shakshuka Baked Eggs with Whole Wheat Pita",
          description:
            "Simmered spiced tomato-pepper sauce cradling softly set eggs and fresh parsley.",
          calories: 415,
          protein: 24,
          carbs: 40,
          fat: 17,
          prepTimeMinutes: 18,
          ingredients: [
            { item: "Eggs", quantity: "2 whole + 1 white", category: "Proteins" },
            { item: "Tomatoes & red pepper", quantity: "180 g", category: "Produce" },
            { item: "Whole wheat pita", quantity: "1 small", category: "Grains & Legumes" },
          ],
          recipeSteps: [
            "Simmer crushed tomatoes, red pepper, cumin, and garlic until thick.",
            "Crack eggs into wells, cover 5 minutes until whites set, and serve with warm pita.",
          ],
        },
        {
          id: "sun-l",
          slot: "lunch",
          name: "Dal Tadka, Bhindi Sabzi & Brown Rice",
          description:
            "Comforting yellow lentil tadka with crispy spiced okra and steamed brown rice.",
          calories: 550,
          protein: 22,
          carbs: 80,
          fat: 14,
          prepTimeMinutes: 25,
          ingredients: [
            { item: "Toor & moong dal mix", quantity: "70 g", category: "Grains & Legumes" },
            { item: "Okra (bhindi)", quantity: "150 g", category: "Produce" },
            { item: "Brown rice", quantity: "55 g dry", category: "Grains & Legumes" },
          ],
          recipeSteps: [
            "Pressure-cook mixed dal with turmeric and finish with cumin-garlic tadka.",
            "Stir-fry sliced okra with amchur and coriander; serve with brown rice.",
          ],
        },
        {
          id: "sun-s",
          slot: "snack",
          name: "Spiced Pear & Cottage Cheese Bowl",
          description:
            "Cinnamon-dusted fresh pear slices paired with creamy low-fat paneer/cottage cheese.",
          calories: 195,
          protein: 14,
          carbs: 22,
          fat: 6,
          prepTimeMinutes: 5,
          ingredients: [
            { item: "Pear", quantity: "1 medium", category: "Produce" },
            { item: "Low-fat cottage cheese", quantity: "90 g", category: "Dairy & Alternatives" },
          ],
          recipeSteps: [
            "Cube pear and fold gently with cottage cheese and a pinch of cinnamon.",
          ],
        },
        {
          id: "sun-d",
          slot: "dinner",
          name: "Roasted Cauliflower & Lentil Warm Salad",
          description:
            "Turmeric-roasted cauliflower florets tossed with green lentils, arugula, and tahini lemon drizzle.",
          calories: 445,
          protein: 22,
          carbs: 48,
          fat: 18,
          prepTimeMinutes: 15,
          ingredients: [
            { item: "Cauliflower florets", quantity: "180 g", category: "Produce" },
            { item: "Cooked green lentils", quantity: "120 g", category: "Grains & Legumes" },
            { item: "Tahini & lemon", quantity: "1 tbsp", category: "Spices & Pantry" },
          ],
          recipeSteps: [
            "Pan-roast cauliflower with turmeric and paprika until tender-crisp.",
            "Toss with warm lentils, greens, and lemon-tahini dressing.",
          ],
        },
      ],
    },
  ],
};

export const DEMO_CHECKINS: DailyCheckIn[] = [
  {
    date: getRelativeIsoDate(-6),
    weightKg: 72.3,
    energyLevel: 3,
    hungerLevel: 4,
    waterGlasses: 6,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "followed",
      dinner: "skipped",
    },
  },
  {
    date: getRelativeIsoDate(-5),
    weightKg: 72.1,
    energyLevel: 3,
    hungerLevel: 3,
    waterGlasses: 7,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "skipped",
      dinner: "followed",
    },
  },
  {
    date: getRelativeIsoDate(-4),
    weightKg: 71.9,
    energyLevel: 4,
    hungerLevel: 3,
    waterGlasses: 8,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "followed",
      dinner: "skipped",
    },
  },
  {
    date: getRelativeIsoDate(-3),
    weightKg: 71.8,
    energyLevel: 4,
    hungerLevel: 2,
    waterGlasses: 8,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "followed",
      dinner: "followed",
    },
  },
  {
    date: getRelativeIsoDate(-2),
    weightKg: 71.6,
    energyLevel: 4,
    hungerLevel: 3,
    waterGlasses: 7,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "followed",
      dinner: "skipped",
    },
  },
  {
    date: getRelativeIsoDate(-1),
    weightKg: 71.5,
    energyLevel: 5,
    hungerLevel: 2,
    waterGlasses: 8,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "followed",
      dinner: "followed",
    },
  },
  {
    date: getRelativeIsoDate(0),
    weightKg: 71.4,
    energyLevel: 4,
    hungerLevel: 2,
    waterGlasses: 5,
    mealStatus: {
      breakfast: "followed",
      lunch: "followed",
      snack: "pending",
      dinner: "pending",
    },
  },
];

export const DEMO_FEEDBACK_EVENTS: FeedbackEvent[] = [
  {
    id: "fb-1",
    date: getRelativeIsoDate(-4),
    dayIndex: 2,
    slot: "dinner",
    mealName: "Stuffed Paneer Paratha",
    reason: "too_heavy",
  },
  {
    id: "fb-2",
    date: getRelativeIsoDate(-2),
    dayIndex: 4,
    slot: "dinner",
    mealName: "Slow-Cooked Mushroom Curry",
    reason: "not_enough_time",
  },
];

export const DEMO_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "chat-1",
    role: "assistant",
    content:
      "Hi Devani! I noticed you skipped a few heavier weeknight dinners last week, so I streamlined this week's dinners to under 15 minutes. Need a quick swap or eating-out tip today?",
    timestamp: new Date().toISOString(),
    suggestedMeal: null,
  },
];
