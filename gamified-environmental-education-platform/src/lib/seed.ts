import { db } from "@/db";
import { users, courses, modules, lessons, quizzes, questions, challenges, badges, announcements, resources, discussionPosts } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  // Check if already seeded
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) return;

  const adminPass = await hashPassword("admin123");
  const teacherPass = await hashPassword("teacher123");
  const studentPass = await hashPassword("student123");

  // Users
  const [admin] = await db.insert(users).values({
    name: "Admin User",
    email: "admin@ecoquest.com",
    password: adminPass,
    role: "admin",
    xp: 0,
    level: 1,
    bio: "Platform administrator",
  }).returning();

  const [teacher1] = await db.insert(users).values({
    name: "Dr. Sarah Green",
    email: "sarah@ecoquest.com",
    password: teacherPass,
    role: "teacher",
    xp: 0,
    level: 1,
    bio: "Environmental Science Professor with 15 years of experience",
  }).returning();

  const [teacher2] = await db.insert(users).values({
    name: "Prof. James River",
    email: "james@ecoquest.com",
    password: teacherPass,
    role: "teacher",
    xp: 0,
    level: 1,
    bio: "Marine Biology Expert and Climate Researcher",
  }).returning();

  const studentNames = [
    { name: "Alex Chen", email: "alex@student.com", xp: 1250, level: 5 },
    { name: "Maya Patel", email: "maya@student.com", xp: 980, level: 4 },
    { name: "Sam Wilson", email: "sam@student.com", xp: 750, level: 3 },
    { name: "Luna Rodriguez", email: "luna@student.com", xp: 620, level: 3 },
    { name: "Kai Johnson", email: "kai@student.com", xp: 450, level: 2 },
    { name: "Zara Ahmed", email: "zara@student.com", xp: 340, level: 2 },
    { name: "Ethan Park", email: "ethan@student.com", xp: 200, level: 2 },
    { name: "Lily Wang", email: "lily@student.com", xp: 150, level: 2 },
  ];

  const students = [];
  for (const s of studentNames) {
    const [student] = await db.insert(users).values({
      name: s.name,
      email: s.email,
      password: studentPass,
      role: "student",
      xp: s.xp,
      level: s.level,
      streak: Math.floor(Math.random() * 14),
    }).returning();
    students.push(student);
  }

  // Courses
  const coursesData = [
    {
      title: "Climate Change Fundamentals",
      description: "Understand the science behind climate change, its causes, impacts, and solutions. Learn about greenhouse gases, global warming, and what we can do to combat it.",
      category: "Climate Change",
      teacherId: teacher1.id,
      difficulty: "beginner",
      published: true,
      enrollmentCount: 156,
    },
    {
      title: "Biodiversity & Ecosystems",
      description: "Explore the rich diversity of life on Earth. Learn about ecosystems, endangered species, conservation strategies, and the importance of biodiversity.",
      category: "Biodiversity",
      teacherId: teacher2.id,
      difficulty: "intermediate",
      published: true,
      enrollmentCount: 98,
    },
    {
      title: "Renewable Energy Revolution",
      description: "Discover the future of energy. Learn about solar, wind, hydroelectric, and other renewable energy sources transforming our world.",
      category: "Renewable Energy",
      teacherId: teacher1.id,
      difficulty: "beginner",
      published: true,
      enrollmentCount: 203,
    },
    {
      title: "Waste Management & Recycling",
      description: "Master the 3Rs: Reduce, Reuse, Recycle. Learn about waste management techniques, composting, circular economy, and zero-waste living.",
      category: "Waste Management",
      teacherId: teacher1.id,
      difficulty: "beginner",
      published: true,
      enrollmentCount: 145,
    },
    {
      title: "Water Conservation Strategies",
      description: "Water is life. Learn about water conservation, purification, sustainable agriculture, and protecting our water resources.",
      category: "Water Conservation",
      teacherId: teacher2.id,
      difficulty: "intermediate",
      published: true,
      enrollmentCount: 87,
    },
    {
      title: "Sustainable Development Goals",
      description: "Deep dive into the UN's 17 SDGs. Understand how sustainability connects economics, society, and environment.",
      category: "Sustainable Development",
      teacherId: teacher2.id,
      difficulty: "advanced",
      published: true,
      enrollmentCount: 64,
    },
  ];

  const createdCourses = [];
  for (const c of coursesData) {
    const [course] = await db.insert(courses).values(c).returning();
    createdCourses.push(course);
  }

  // Modules and Lessons for first course
  const [mod1] = await db.insert(modules).values({
    courseId: createdCourses[0].id,
    title: "Introduction to Climate Science",
    orderIndex: 1,
  }).returning();

  const [mod2] = await db.insert(modules).values({
    courseId: createdCourses[0].id,
    title: "Greenhouse Effect & Global Warming",
    orderIndex: 2,
  }).returning();

  await db.insert(lessons).values([
    { moduleId: mod1.id, title: "What is Climate?", content: "Climate refers to the long-term patterns of temperature, humidity, wind, and precipitation in a region. Unlike weather, which changes daily, climate is measured over decades or centuries. Understanding climate is essential for predicting environmental changes and planning for the future.", xpReward: 10, orderIndex: 1 },
    { moduleId: mod1.id, title: "Earth's Climate System", content: "Earth's climate system consists of five major components: the atmosphere, hydrosphere, cryosphere, lithosphere, and biosphere. These components interact through complex feedback mechanisms that regulate our planet's temperature and weather patterns.", xpReward: 15, orderIndex: 2 },
    { moduleId: mod1.id, title: "Climate vs Weather", content: "Weather is the day-to-day state of the atmosphere. Climate is what you expect; weather is what you get. Climate change refers to significant changes in global temperatures and weather patterns over time.", xpReward: 10, orderIndex: 3 },
    { moduleId: mod2.id, title: "The Greenhouse Effect", content: "The greenhouse effect is a natural process that warms Earth's surface. Gases like CO2, methane, and water vapor trap heat in the atmosphere, making life possible. However, human activities have intensified this effect.", xpReward: 15, orderIndex: 1 },
    { moduleId: mod2.id, title: "Rising Temperatures", content: "Global temperatures have risen approximately 1.1°C since pre-industrial times. This seemingly small change has massive impacts on ice sheets, sea levels, extreme weather events, and biodiversity.", xpReward: 15, orderIndex: 2 },
  ]);

  // Quizzes
  const [quiz1] = await db.insert(quizzes).values({
    courseId: createdCourses[0].id,
    title: "Climate Change Basics Quiz",
    description: "Test your knowledge of climate change fundamentals",
    difficulty: "beginner",
    timeLimit: 600,
    xpReward: 30,
    published: true,
  }).returning();

  await db.insert(questions).values([
    {
      quizId: quiz1.id,
      questionText: "What is the primary greenhouse gas responsible for recent climate change?",
      questionType: "multiple_choice",
      options: JSON.stringify(["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"]),
      correctAnswer: "Carbon Dioxide",
      explanation: "Carbon dioxide (CO2) from burning fossil fuels is the primary driver of recent climate change.",
      orderIndex: 1,
    },
    {
      quizId: quiz1.id,
      questionText: "The greenhouse effect is entirely harmful to Earth.",
      questionType: "true_false",
      options: JSON.stringify(["True", "False"]),
      correctAnswer: "False",
      explanation: "The natural greenhouse effect is essential for life. Without it, Earth would be too cold. Human activities have intensified it beyond natural levels.",
      orderIndex: 2,
    },
    {
      quizId: quiz1.id,
      questionText: "By how much has global temperature risen since pre-industrial times?",
      questionType: "multiple_choice",
      options: JSON.stringify(["About 0.1°C", "About 1.1°C", "About 5°C", "About 10°C"]),
      correctAnswer: "About 1.1°C",
      explanation: "Global temperatures have risen approximately 1.1°C since pre-industrial times (1850-1900).",
      orderIndex: 3,
    },
    {
      quizId: quiz1.id,
      questionText: "Which of these is a renewable energy source?",
      questionType: "multiple_choice",
      options: JSON.stringify(["Coal", "Natural Gas", "Solar Power", "Petroleum"]),
      correctAnswer: "Solar Power",
      explanation: "Solar power is renewable because it comes from the sun, which will continue to produce energy for billions of years.",
      orderIndex: 4,
    },
    {
      quizId: quiz1.id,
      questionText: "Deforestation contributes to climate change.",
      questionType: "true_false",
      options: JSON.stringify(["True", "False"]),
      correctAnswer: "True",
      explanation: "Trees absorb CO2. When forests are cut down, stored carbon is released and fewer trees remain to absorb CO2.",
      orderIndex: 5,
    },
  ]);

  // Challenges
  await db.insert(challenges).values([
    {
      title: "Plant a Tree Challenge",
      description: "Plant a tree or sapling in your community. Take a photo and share your experience!",
      type: "outdoor",
      xpReward: 100,
      badgeReward: "Tree Protector",
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      createdBy: teacher1.id,
      active: true,
    },
    {
      title: "Plastic-Free Week",
      description: "Go one full week without using single-use plastics. Document your journey!",
      type: "lifestyle",
      xpReward: 75,
      badgeReward: "Recycling Hero",
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: teacher1.id,
      active: true,
    },
    {
      title: "Water Conservation Challenge",
      description: "Reduce your water usage by 20% this week. Track and report your daily water consumption.",
      type: "lifestyle",
      xpReward: 60,
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: teacher2.id,
      active: true,
    },
    {
      title: "Community Clean-Up Drive",
      description: "Organize or participate in a local clean-up drive. Collect trash from parks, beaches, or neighborhoods.",
      type: "outdoor",
      xpReward: 120,
      badgeReward: "Climate Champion",
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      createdBy: admin.id,
      active: true,
    },
  ]);

  // Badges
  await db.insert(badges).values([
    { name: "Eco Beginner", description: "Welcome to EcoQuest! Start your environmental journey.", icon: "🌱", xpThreshold: 0, category: "level" },
    { name: "Green Learner", description: "Earned 100 XP through learning activities.", icon: "📗", xpThreshold: 100, category: "level" },
    { name: "Tree Protector", description: "Completed a tree planting challenge.", icon: "🌳", category: "challenge" },
    { name: "Climate Champion", description: "Demonstrated outstanding commitment to climate action.", icon: "🏆", category: "challenge" },
    { name: "Recycling Hero", description: "Mastered waste reduction and recycling practices.", icon: "♻️", category: "challenge" },
    { name: "Sustainability Expert", description: "Reached the highest level of environmental knowledge.", icon: "🌍", xpThreshold: 5000, category: "level" },
    { name: "Quiz Master", description: "Scored 100% on 5 different quizzes.", icon: "🧠", category: "achievement" },
    { name: "Streak Champion", description: "Maintained a 7-day learning streak.", icon: "🔥", category: "streak" },
    { name: "Community Leader", description: "Made 10 helpful discussion posts.", icon: "💬", category: "social" },
    { name: "Water Guardian", description: "Completed water conservation activities.", icon: "💧", category: "challenge" },
  ]);

  // Announcements
  await db.insert(announcements).values([
    {
      title: "Welcome to EcoQuest!",
      content: "We're excited to launch our environmental education platform. Start exploring courses, take quizzes, and earn badges!",
      priority: "high",
      createdBy: admin.id,
    },
    {
      title: "New Course: Renewable Energy Revolution",
      content: "Check out our latest course on renewable energy sources. Learn about solar, wind, and hydroelectric power!",
      priority: "normal",
      createdBy: admin.id,
    },
  ]);

  // Resources
  await db.insert(resources).values([
    { title: "IPCC Climate Report 2023", description: "Latest report from the Intergovernmental Panel on Climate Change", type: "article", url: "https://www.ipcc.ch", category: "Climate Change", uploadedBy: teacher1.id },
    { title: "Biodiversity Infographic", description: "Visual guide to Earth's biodiversity hotspots", type: "infographic", url: "#", category: "Biodiversity", uploadedBy: teacher2.id },
    { title: "Solar Energy Explained", description: "Comprehensive video on how solar panels work", type: "video", url: "#", category: "Renewable Energy", uploadedBy: teacher1.id },
    { title: "Zero Waste Living Guide", description: "PDF guide to reducing waste in daily life", type: "pdf", url: "#", category: "Waste Management", uploadedBy: teacher1.id },
    { title: "Water Conservation Tips", description: "Practical tips for saving water at home and school", type: "article", url: "#", category: "Water Conservation", uploadedBy: teacher2.id },
  ]);

  // Discussion Posts
  await db.insert(discussionPosts).values([
    { userId: students[0].id, title: "Best ways to reduce carbon footprint?", content: "I've been trying to reduce my carbon footprint. What are some effective strategies you've tried?", category: "Climate Change" },
    { userId: students[1].id, title: "Composting at home - tips needed!", content: "I want to start composting at home. Any beginners' tips or recommended resources?", category: "Waste Management" },
    { userId: students[2].id, title: "Local biodiversity projects", content: "Does anyone know of local biodiversity conservation projects we can volunteer for?", category: "Biodiversity" },
  ]);

  console.log("Database seeded successfully!");
}
