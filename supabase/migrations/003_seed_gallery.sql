-- =============================================================================
-- JANASEVA ASHRAMA - INITIAL GALLERY SEED (003)
-- Seeds the 7 Ashrama gallery photographs if public.gallery is currently empty.
-- =============================================================================

INSERT INTO public.gallery (title, description, image_url, category)
SELECT v.title, v.description, v.image_url, v.category
FROM (
  VALUES
    (
      'Community Awareness Walk',
      'Janaseva Ashrama children participating in a local awareness rally with educational posters.',
      '/images/gallery/gallery-awareness-rally.jpg',
      'Community Activities'
    ),
    (
      'Independence Day Flag Hoisting & Rangoli',
      'Celebrating Independence Day together at the Ashrama courtyard with patriotic rangoli.',
      '/images/gallery/gallery-independence-day.jpg',
      'Celebrations'
    ),
    (
      'National Day Celebration',
      'Children dressed in tricolor attire gathering for morning flag ceremonies and cultural programs.',
      '/images/gallery/gallery-patriotism-celebration.jpg',
      'Celebrations'
    ),
    (
      'Evening Study & Teacher Mentorship',
      'Guided homework, reading, and classroom instruction in the Ashrama study hall.',
      '/images/gallery/gallery-study-mentorship.jpg',
      'Education'
    ),
    (
      'Team Bonding & Recreation',
      'Joyful group circle games and recreation building friendship and confidence.',
      '/images/gallery/gallery-team-recreation.jpg',
      'Sports'
    ),
    (
      'Daily Milk & Nutrition Hour',
      'Healthy warm milk and daily nourishment shared together by the children.',
      '/images/gallery/gallery-milk-nutrition.jpg',
      'Food and Nutrition'
    ),
    (
      'Morning Assembly & Discipline',
      'All 25 children together during morning assembly in their Ashrama uniforms.',
      '/images/gallery/gallery-morning-assembly.jpg',
      'Community Activities'
    )
) AS v(title, description, image_url, category)
WHERE NOT EXISTS (SELECT 1 FROM public.gallery);
