export const PRESET_DONATION_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

export const DIRECT_UPI_DETAILS = {
  merchantName: 'JANASEVA SAMRUDDI EDUCATI',
  upiId: 'MAB.037349050110044@axisbank',
  bankName: 'Axis Bank (Banashankari Branch)',
  merchantCode: '28960350',
  accountNumberRef: '037349050110044',
  qrImage: '/images/axis-upi-qr.jpg',
};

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
    image: '/images/clothing-essentials.jpg',
  },
  {
    id: 'healthcare-support',
    title: 'Healthcare Support',
    shortLabel: 'Medical Care',
    suggestedAmount: 1000,
    description:
      'Fund preventive health checkups, dental care, vaccinations, medicines, and emergency care.',
    impactNote: 'Protects the physical and emotional well-being of all 25 children.',
    image: '/images/monthly-sponsorship.jpg',
  },
  {
    id: 'monthly-sponsorship',
    title: 'Monthly Sponsorship',
    shortLabel: 'Sustained Care',
    suggestedAmount: 5000,
    description:
      'Stand beside a child’s holistic monthly upbringing including food, shelter, and schooling.',
    impactNote: 'Builds predictable, long-term stability for the Ashrama home.',
    image: '/images/about-ashrama.jpg',
  },
  {
    id: 'general-donation',
    title: 'General Donation',
    shortLabel: 'Greatest Need',
    suggestedAmount: 500,
    description:
      'Contribute toward urgent household upkeep, electricity, water, and daily Ashrama operations.',
    impactNote: 'Allows our team to direct funds where the children need them most.',
    image: '/images/general-donation.jpg',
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
      'Children wake up early, freshen up, practice gentle yoga and prayer, and gather for morning gratitude.',
    image: '/images/about-ashrama.jpg',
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
    image: '/images/activity-afternoon.jpg',
  },
  {
    time: '05:00 PM',
    title: 'Sports & Recreation',
    description:
      'Outdoor play, cricket, kho-kho, art workshops, and indoor games that encourage teamwork.',
    image: '/images/activity-sports.jpg',
  },
  {
    time: '06:30 PM',
    title: 'Evening Study Hours',
    description:
      'Guided homework and reading sessions supported by resident mentors and community volunteers.',
    image: '/images/activity-study.jpg',
  },
  {
    time: '08:00 PM',
    title: 'Wholesome Dinner & Bedtime',
    description:
      'Shared family dinner, light storytelling or reflection, and a peaceful night’s rest.',
    image: '/images/meal-support.jpg',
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
  organization_name: 'Janaseva Ashrama',
  tagline: '25 Children. One Family. A Brighter Future.',
  address:
    'Ashrama: #27, Gundu Thopu Turahalli, Near Govt School, Jayanagar Housing Society Layout, Subramanyapura, Bangalore - 560061',
  regd_office:
    'No.26/34, 50 Feet Road, T G Layout, Kathriguppe S.O, Bangalore South, BANGALORE, Karnataka 560085, INDIA',
  phone: '+91 9980359595',
  whatsapp_number: '919980359595',
  email: 'janasevaorphanage31@gmail.com',
  logo_url: '',
  about_text:
    'Janaseva Ashrama is a community-supported residential home caring for 25 children. Built on warmth, dignity, and transparency, our mission is to provide every child with nutritious meals, uninterrupted education, healthcare, and a loving home.',
  history_text:
    'Founded with a vision to ensure no child grows up without care and opportunity, Janaseva Ashrama has grown into a nurturing sanctuary where 25 children live, learn, and dream together.',
  mission_text:
    'To nurture every child in our care with wholesome nutrition, quality education, attentive healthcare, emotional well-being, and life skills in a safe and dignified environment.',
  vision_text:
    'A compassionate community where every child has the security of a loving family and the opportunity to build an independent, joyful future.',
  visiting_hours: '10:00 AM – 6:00 PM (Prior notice requested)',
  maps_url: 'https://maps.app.goo.gl/FMaM6eLKk3nNJmth8',
  map_embed_url: '',
  social_links: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
  tax_exemption_enabled: false,
  tax_exemption_details: '',
};

export const DEFAULT_GALLERY_ITEMS = [
  {
    id: 'ashrama-gallery-1',
    title: 'Community Awareness Walk',
    description:
      'Janaseva Ashrama children participating in a local awareness rally with educational posters.',
    image_url: '/images/gallery/gallery-awareness-rally.jpg',
    category: 'Community Activities',
  },
  {
    id: 'ashrama-gallery-2',
    title: 'Independence Day Flag Hoisting & Rangoli',
    description:
      'Celebrating Independence Day together at the Ashrama courtyard with patriotic rangoli.',
    image_url: '/images/gallery/gallery-independence-day.jpg',
    category: 'Celebrations',
  },
  {
    id: 'ashrama-gallery-3',
    title: 'National Day Celebration',
    description:
      'Children dressed in tricolor attire gathering for morning flag ceremonies and cultural programs.',
    image_url: '/images/gallery/gallery-patriotism-celebration.jpg',
    category: 'Celebrations',
  },
  {
    id: 'ashrama-gallery-4',
    title: 'Evening Study & Teacher Mentorship',
    description:
      'Guided homework, reading, and classroom instruction in the Ashrama study hall.',
    image_url: '/images/gallery/gallery-study-mentorship.jpg',
    category: 'Education',
  },
  {
    id: 'ashrama-gallery-5',
    title: 'Team Bonding & Recreation',
    description:
      'Joyful group circle games and recreation building friendship and confidence.',
    image_url: '/images/gallery/gallery-team-recreation.jpg',
    category: 'Sports',
  },
  {
    id: 'ashrama-gallery-6',
    title: 'Daily Milk & Nutrition Hour',
    description:
      'Healthy warm milk and daily nourishment shared together by the children.',
    image_url: '/images/gallery/gallery-milk-nutrition.jpg',
    category: 'Food and Nutrition',
  },
  {
    id: 'ashrama-gallery-7',
    title: 'Morning Assembly & Discipline',
    description:
      'All 25 children together during morning assembly in their Ashrama uniforms.',
    image_url: '/images/gallery/gallery-morning-assembly.jpg',
    category: 'Community Activities',
  },
];
