import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  "Learning",
  "Job Search",
  "Interview Prep",
  "Side Projects",
  "Work",
  "Research",
  "Random Rabbit Hole",
];

async function main() {
  console.log("🌱 Seeding database...");

  // Seed default categories
  for (const name of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name, isDefault: true },
    });
  }
  console.log(`✅ Seeded ${DEFAULT_CATEGORIES.length} default categories`);

  // Seed sample resources for dev/demo
  const now = new Date();
  const twoHoursFromNow = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const samples = [
    {
      url: "https://kafka.apache.org/documentation/",
      title: "Apache Kafka Documentation",
      favicon: "https://kafka.apache.org/favicon.ico",
      context: "Need to understand consumer rebalancing for system design round at Flipkart",
      category: "Interview Prep",
      status: "pending",
      reminderAt: twoHoursFromNow,
    },
    {
      url: "https://docs.spring.io/spring-boot/docs/current/reference/html/",
      title: "Spring Boot Reference Documentation",
      favicon: "https://spring.io/favicon-32x32.png",
      context: "Found a tip about lazy initialization that could fix our startup time issue",
      category: "Work",
      status: "snoozed",
      reminderAt: tomorrow,
    },
    {
      url: "https://github.com/pmndrs/zustand",
      title: "Zustand - State Management for React",
      favicon: "https://github.com/favicon.ico",
      context: "Compare with Redux for the new dashboard project — looks much simpler",
      category: "Side Projects",
      status: "completed",
      reminderAt: null,
      completedAt: yesterday,
      completionOutcome: "learned_something",
      completionNote: "Zustand is way simpler. Will use it for the new project.",
    },
    {
      url: "https://bsnl.in/opencms/opencms/BSNL/technology/",
      title: "BSNL Technology Overview",
      favicon: null,
      context: "Need this for BSNL telecom exam prep — network topology section",
      category: "Interview Prep",
      status: "pending",
      reminderAt: tomorrow,
    },
    {
      url: "https://roadmap.sh/system-design",
      title: "System Design Roadmap",
      favicon: "https://roadmap.sh/favicon.ico",
      context: "Good structured path to cover before senior engineer interviews",
      category: "Learning",
      status: "pending",
      reminderAt: null,
    },
  ];

  for (const sample of samples) {
    await prisma.resource.create({ data: sample as any });
  }

  console.log(`✅ Seeded ${samples.length} sample resources`);
  console.log("🎉 Database seeded successfully");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
