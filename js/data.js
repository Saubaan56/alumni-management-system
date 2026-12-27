/**
 * js/data.js
 * ---------------------------------------------------------------------------
 * Default mock alumni dataset featuring realistic Indian tech companies and
 * roles. This ensures the directory works immediately on first load without
 * requiring a backend or manual Excel upload.
 *
 * Each alumni object follows a consistent schema:
 * {
 *   id: string,
 *   name: string,
 *   company: string,
 *   designation: string,
 *   graduationYear: number,
 *   experienceYears: number,
 *   location: string,
 *   techStack: string[],
 *   linkedin: string,
 *   availableForMentorship: boolean,
 *   bio: string
 * }
 */

const DEFAULT_ALUMNI = [
  {
    id: "alm-101",
    name: "Aarav Sharma",
    company: "Razorpay",
    designation: "Senior Frontend Engineer",
    graduationYear: 2020,
    experienceYears: 6,
    location: "Bengaluru",
    techStack: ["JavaScript", "TypeScript", "React", "Web Performance"],
    linkedin: "https://www.linkedin.com/in/aarav-sharma-dev",
    availableForMentorship: true,
    bio: "Leads checkout UI performance at Razorpay. Happy to review frontend portfolios and help juniors prepare for product-company interviews."
  },
  {
    id: "alm-102",
    name: "Ananya Iyer",
    company: "Google India",
    designation: "Software Engineer II",
    graduationYear: 2021,
    experienceYears: 5,
    location: "Bengaluru",
    techStack: ["Java", "Go", "Distributed Systems", "Cloud"],
    linkedin: "https://www.linkedin.com/in/ananya-iyer-swe",
    availableForMentorship: true,
    bio: "Works on Cloud storage infrastructure at Google Bengaluru. Passionate about DSA fundamentals, system design, and open-source contributions."
  },
  {
    id: "alm-103",
    name: "Rohan Deshmukh",
    company: "Swiggy",
    designation: "Backend Engineer (SDE-2)",
    graduationYear: 2022,
    experienceYears: 4,
    location: "Bengaluru",
    techStack: ["Go", "Node.js", "PostgreSQL", "Kafka"],
    linkedin: "https://www.linkedin.com/in/rohan-deshmukh-backend",
    availableForMentorship: true,
    bio: "Builds real-time order tracking and delivery dispatch services at Swiggy. Enjoys mentoring students on backend architecture and internships."
  },
  {
    id: "alm-104",
    name: "Priya Nair",
    company: "CRED",
    designation: "UI / Design Systems Engineer",
    graduationYear: 2021,
    experienceYears: 5,
    location: "Bengaluru",
    techStack: ["CSS3", "JavaScript", "React", "Design Systems"],
    linkedin: "https://www.linkedin.com/in/priya-nair-ui",
    availableForMentorship: false,
    bio: "Crafts high-polish micro-interactions and reusable component libraries at CRED. Loves talking about clean CSS architecture and accessibility."
  },
  {
    id: "alm-105",
    name: "Siddharth Verma",
    company: "Microsoft IDC",
    designation: "Software Engineer",
    graduationYear: 2023,
    experienceYears: 3,
    location: "Hyderabad",
    techStack: ["C#", "TypeScript", "Azure", "SQL"],
    linkedin: "https://www.linkedin.com/in/siddharth-verma-msft",
    availableForMentorship: true,
    bio: "Part of the Azure Developer Experience team in Hyderabad. Cracked off-campus placements in final year and loves sharing resume tips."
  },
  {
    id: "alm-106",
    name: "Meera Krishnan",
    company: "Zerodha",
    designation: "Full Stack Developer",
    graduationYear: 2019,
    experienceYears: 7,
    location: "Bengaluru",
    techStack: ["Go", "Vue.js", "PostgreSQL", "Linux"],
    linkedin: "https://www.linkedin.com/in/meera-krishnan-tech",
    availableForMentorship: false,
    bio: "Builds low-latency trading tools and internal dashboards at Zerodha. Strong believer in keeping web stacks simple, fast, and maintainable."
  },
  {
    id: "alm-107",
    name: "Kabir Malhotra",
    company: "Flipkart",
    designation: "SDE-2 (Platform)",
    graduationYear: 2020,
    experienceYears: 6,
    location: "Bengaluru",
    techStack: ["Java", "Spring Boot", "Redis", "Docker"],
    linkedin: "https://www.linkedin.com/in/kabir-malhotra-flipkart",
    availableForMentorship: true,
    bio: "Works on high-throughput search & catalogue services that handle Big Billion Days traffic spikes at Flipkart."
  },
  {
    id: "alm-108",
    name: "Sneha Kulkarni",
    company: "Atlassian",
    designation: "Frontend Developer",
    graduationYear: 2022,
    experienceYears: 4,
    location: "Bengaluru",
    techStack: ["JavaScript", "TypeScript", "GraphQL", "HTML5"],
    linkedin: "https://www.linkedin.com/in/sneha-kulkarni-fe",
    availableForMentorship: true,
    bio: "Contributes to Jira web workflows at Atlassian Bengaluru. Focused on state management, testing, and mentoring first-year web developers."
  },
  {
    id: "alm-109",
    name: "Vikramaditya Rao",
    company: "PhonePe",
    designation: "Data & Analytics Engineer",
    graduationYear: 2021,
    experienceYears: 5,
    location: "Bengaluru",
    techStack: ["Python", "SQL", "Apache Spark", "Data Viz"],
    linkedin: "https://www.linkedin.com/in/vikram-rao-data",
    availableForMentorship: false,
    bio: "Builds UPI transaction fraud detection pipelines and executive analytics dashboards at PhonePe."
  },
  {
    id: "alm-110",
    name: "Diya Banerjee",
    company: "Postman",
    designation: "Developer Advocate & Engineer",
    graduationYear: 2023,
    experienceYears: 3,
    location: "Bengaluru",
    techStack: ["Node.js", "REST APIs", "JavaScript", "Docker"],
    linkedin: "https://www.linkedin.com/in/diya-banerjee-api",
    availableForMentorship: true,
    bio: "Helps developers master API testing and automation at Postman. Regularly speaks at college hackathons and tech communities."
  },
  {
    id: "alm-111",
    name: "Arjun Menon",
    company: "Zomato",
    designation: "Mobile & Web Engineer",
    graduationYear: 2024,
    experienceYears: 2,
    location: "Gurugram",
    techStack: ["JavaScript", "React", "Node.js", "MongoDB"],
    linkedin: "https://www.linkedin.com/in/arjun-menon-zomato",
    availableForMentorship: true,
    bio: "Recent graduate working on restaurant partner portals at Zomato. Happy to guide juniors on campus placements and capstone projects."
  },
  {
    id: "alm-112",
    name: "Neha Gupta",
    company: "Amazon India",
    designation: "SDE-2 (Retail Tech)",
    graduationYear: 2019,
    experienceYears: 7,
    location: "Hyderabad",
    techStack: ["Java", "AWS", "Python", "System Design"],
    linkedin: "https://www.linkedin.com/in/neha-gupta-amazon",
    availableForMentorship: true,
    bio: "Designs scalable inventory forecasting services at Amazon Hyderabad. Conducts mock interviews for pre-final and final-year students."
  }
];
