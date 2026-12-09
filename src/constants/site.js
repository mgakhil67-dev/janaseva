export const PRESET_DONATION_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

export const DONATION_CATEGORIES = [
  {
    id: 'support-a-meal',
    title: 'Support a Meal',
    shortLabel: 'Nutrition & Meals',
    suggestedAmount: 1000,
    description:
      'Provide fresh, nutritious home-cooked meals, milk, and seasonal fruits for our 25 children.',
    impactNote: 'Helps cover wholesome daily nutrition and kitchen supplies.',
    image: '/images/meal-support.jpg',
  },
  {
    id: 'educational-support',
    title: 'Educational Support',
    shortLabel: 'School & Books',
    suggestedAmount: 2000,
    description:
      'Support school fees, textbooks, notebooks, school bags, and evening tutoring materials.',
    impactNote: 'Equips children with essential learning resources all year.',
    image: '/images/education-support.jpg',
  },
  {
    id: 'clothing-essentials',
    title: 'Clothing and Essentials',
    shortLabel: 'Dignity & Comfort',
    suggestedAmount: 500,
    description:
      'Provide school uniforms, seasonal clothing, footwear, bedding, and personal hygiene kits.',
    impactNote: 'Ensures comfort, warmth, and everyday dignity for every child.',
    image: '/images/clothing-essentials.svg',
  },
  {
    id: 'healthcare-support',
    title: 'Healthcare Support',
    shortLabel: 'Medical Care',
    suggestedAmount: 1000,
    description:
      'Fund preventive health checkups, dental care, vaccinations, medicines, and emergency care.',
    impactNote: 'Protects the physical and emotional well-being of all 25 children.',
    image: '/images/healthcare-support.svg',
  },
  {
    id: 'monthly-sponsorship',
    title: 'Monthly Sponsorship',
    shortLabel: 'Sustained Care',
    suggestedAmount: 5000,
    description:
      'Stand beside a child’s holistic monthly upbringing including food, shelter, and schooling.',
    impactNote: 'Builds predictable, long-term stability for the Ashrama home.',
    image: '/images/monthly-sponsorship.svg',
  },
  {
    id: 'general-donation',
    title: 'General Donation',
    shortLabel: 'Greatest Need',
    suggestedAmount: 500,
    description:
      'Contribute toward urgent household upkeep, electricity, water, and daily Ashrama operations.',
    impactNote: 'Allows our team to direct funds where the children need them most.',
    image: '/images/general-donation.svg',
  },
];

export const CHILDREN_CARE_PILLARS = [
  {
    title: 'Educational Support',
    description:
      'Every child attends regular school and receives structured evening mentorship, homework guidance, and learning materials.',
    icon: 'BookOpen',
  },
  {
    title: 'Food & Nutrition',
    description:
      'Three balanced, freshly prepared meals every day along with morning milk, seasonal fruits, and clean drinking water.',
    icon: 'Utensils',
  },
  {
    title: 'Safe Accommodation',
    description:
      'Clean, well-ventilated dormitories, dedicated study rooms, and round-the-clock caregiver supervision in a family setting.',
    icon: 'Home',
  },
  {
    title: 'Healthcare & Wellness',
    description:
      'Routine medical and dental checkups, timely vaccinations, nutritious supplements, and immediate access to pediatric care.',
    icon: 'HeartPulse',
  },
  {
    title: 'Sports & Extracurriculars',
    description:
      'Outdoor sports, indoor games, music, drawing, yoga, and cultural celebrations that nurture confidence and joy.',
    icon: 'Sparkles',
  },
  {
    title: 'Collective Family Bond',
    description:
      'All 25 children grow together as one supportive family while their personal privacy and dignity are strictly protected.',
    icon: 'Users',
  },
];

export const DAILY_ACTIVITIES = [
  {
    time: '06:00 AM',
    title: 'Morning Routine & Prayer',
    description:
      'Children wake up early, freshen up, practice gentle yoga/stretching, and gather for morning gratitude.',
    image: '/images/activity-morning.svg',
  },
  {
    time: '07:30 AM',
    title: 'Nutritious Breakfast',
    description:
      'A warm, freshly cooked breakfast and milk to start the school day with energy and focus.',
    image: '/images/meal-support.jpg',
  },
  {
    time: '08:30 AM',
    title: 'School & Education',
    description:
      'Children head to partner schools with packed lunches, neat uniforms, and full stationery kits.',
    image: '/images/education-support.jpg',
  },
  {
    time: '04:00 PM',
    title: 'Afternoon Refreshments & Rest',
    description:
      'Returning home to healthy snacks, seasonal fruits, and time to unwind with caregivers.',
    image: '/images/activity-afternoon.svg',
  },
  {
    time: '05:00 PM',
    title: 'Sports & Recreation',
    description:
      'Outdoor play, cricket, kho-kho, art workshops, and indoor games that encourage teamwork.',
    image: '/images/activity-sports.svg',
  },
  {
    time: '06:30 PM',
    title: 'Evening Study Hours',
    description:
      'Guided homework and reading sessions supported by resident mentors and community volunteers.',
    image: '/images/activity-study.svg',
  },
  {
    time: '08:00 PM',
    title: 'Wholesome Dinner & Bedtime',
    description:
      'Shared family dinner, light storytelling or reflection, and a peaceful night’s rest.',
    image: '/images/activity-dinner.svg',
  },
];

export const VOLUNTEER_INTERESTS = [
  'Teaching & Evening Tutoring',
  'Meal Preparation & Nutrition Support',
  'Sports, Arts & Extracurricular Mentoring',
  'Healthcare & Medical Camps',
  'Event & Celebration Hosting',
  'Fundraising & Community Outreach',
];

export const DEFAULT_ORG_SETTINGS = {
  organization_name: 'Ashrama Care',
  tagline: '25 Children. One Family. A Brighter Future.',
  address:
    'Placeholder Campus Address — Update from Admin Dashboard > Organization Settings',
  phone: '+91 00000 00000',
  whatsapp_number: '910000000000',
  email: 'care@ashramacare.org',
  logo_url: '',
  about_text:
    'Ashrama Care is a community-supported residential home caring for 25 children. Built on warmth, dignity, and transparency, our mission is to provide every child with nutritious meals, uninterrupted education, healthcare, and a loving home.',
  history_text:
    'Founded by local well-wishers who saw the need for a stable, family-centered home for vulnerable children, Ashrama Care has grown into a sanctuary where 25 children live, learn, and dream together.',
  mission_text:
    'To nurture every child in our care with wholesome nutrition, quality education, attentive healthcare, emotional well-being, and life skills in a safe and dignified environment.',
  vision_text:
    'A compassionate community where every child has the security of a loving family and the opportunity to build an independent, joyful future.',
  visiting_hours:
    'Monday to Sunday, 10:00 AM – 5:30 PM (Please contact us in advance before visiting)',
  map_embed_url: '',
  social_links: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
  tax_exemption_enabled: false,
  tax_exemption_details: '',
};
