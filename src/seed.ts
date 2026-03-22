/**
 * Seed script — ACSP Newsletter March 2026 content
 * Run: npm run seed
 *
 * Inserts:
 *  - 1 Founder Message
 *  - 5 Blog posts  (Editor's Note, Feature Article, Tool of Month, African HE article, Member Profile)
 *  - 3 Announcements (In the News)
 *  - 1 Event (Maiden Conference)
 */

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import Blog from './models/Blog';
import Announcement from './models/Announcement';
import Event from './models/Event';
import FounderMessage from './models/FounderMessage';

const MONGODB_URI = process.env.MONGODB_URI!;
if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not set in .env');
  process.exit(1);
}

// ─── DATA ────────────────────────────────────────────────────────────────────

const founderMessages = [
  {
    newsletterTitle: 'ACSP Newsletter | March 2026 | Vol. 2, No. 3',
    edition: 'Vol. 2, No. 3',
    date: 'March 2026',
    authorName: 'Professor Peter A. Okebukola, OFR',
    authorTitle: 'Founder, Association of Cybersecurity Practitioners (ACSP)',
    isPublished: true,
    content: `Dear President and Esteemed Members of the Association of Cybersecurity Practitioners (ACSP),

March 2026 marks a defining milestone in our young but steadily rising Association: our First International Conference at the National Universities Commission (NUC), Abuja. This is not merely another event on the calendar; it is our first major opportunity to present ACSP, its competence, credibility, and continental ambition, to regulators, higher education leaders, industry, and global partners. I therefore invite every member to see this conference as our collective professional statement: that ACSP has arrived, and that we are here to shape practice, policy, and capacity for a safer digital future.

The world of cyber security is changing at a pace that rewards only the prepared. Across respected global threat reports and incident data, three realities stand out clearly. First, identity has become the front line: stolen credentials and account takeovers are central features of today's breach patterns, while infostealers and phishing-as-a-service continue to lower the barrier for cybercrime. Second, AI is accelerating both offence and deception, from faster reconnaissance and more convincing social engineering to synthetic personas, deepfakes, and influence operations that erode digital trust and complicate incident response. Third, resilience is now as important as prevention: ransomware, attacks against availability, and disruption of critical services remain prominent, compelling organisations to strengthen continuity planning, detection, and recovery as core security outcomes, not afterthoughts.

In parallel, the global governance environment is tightening. The release of NIST Cybersecurity Framework (CSF) 2.0, with its newly emphasised "Govern" function, signals a clear direction: cybersecurity must be led, owned, and governed at the highest organisational levels, not delegated as a purely technical matter. Europe's NIS2 regime and the financial-sector-focused DORA, now in application, also reflect a worldwide shift towards stronger accountability, faster incident reporting expectations, and closer scrutiny of third-party and cloud dependencies. These developments are global in implication, even when regional in origin: they influence procurement standards, vendor expectations, cross-border collaborations, and what "good practice" increasingly means.

What does this mean for ACSP, and what must we continue to do? It means we must remain a practitioner-led Association that converts training into measurable protection of our institutions and personal cyber spaces. We must keep sharpening practical competence in the fundamentals that now matter even more: identity security and access control, strong multi-factor authentication, secure configuration, patch discipline, incident readiness, and recovery maturity, while also building capability in emerging areas such as AI risk management, third-party assurance, and security for cloud-based operations. The evidence from major incident-response observations underscores that adversaries still succeed frequently through exploitable gaps in these basics, through stolen credentials, and through social engineering, so our professional value will be judged by how well we close these gaps in real environments.

This is exactly why the forthcoming First International Conference is so important. The conference must showcase ACSP as a home for solutions, rooted in Nigerian realities, aligned with global standards, and ready for partnership. I urge members to contribute to this success in concrete ways: submit practical papers and case studies drawn from your workplaces, volunteer for conference committees, support outreach to institutions and sponsors, and arrive in Abuja prepared to demonstrate professionalism, technical depth, and collaborative spirit. Let us ensure that every session, every panel, and every networking opportunity advances ACSP's reputation as a serious professional body—one that produces impact, not noise.

As Founder, I am confident in what we can achieve together. Let March 2026 be the month the wider world sees what we already know: that ACSP's strength is in the quality, discipline, and measurable impact of its members. I look forward to welcoming you to Abuja as we make history- together.

With best wishes,
Professor Peter A. Okebukola, OFR
Founder, Association of Cybersecurity Practitioners (ACSP)`,
  },
];

const blogs = [
  {
    title: "Editor's Note — March 2026",
    excerpt:
      "Welcome to the March edition! This month we dive deep into cloud security, the shared responsibility model, and what it means for your organisation.",
    author: 'ACSP Editorial Team',
    date: '2026-03-01',
    category: 'Newsletter',
    image:
      'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=800&q=80',
    content: `Hello and welcome to the March edition of our newsletter! We're so glad you're here.

As more and more organizations embrace the cloud, the pace of migration is accelerating—and so are the security challenges that come with it. It's an exciting time, but also one that brings a whole new set of complexities. This month, we're diving deep into the world of cloud security, breaking down what's really at stake and where responsibilities lie in this new digital landscape. Whether you're just getting started or already well into your cloud journey, we want to equip you with the knowledge and practical tools you need to keep your digital assets safe.

We'll help you understand the shared responsibility model, explore best practices, and provide actionable insights to help protect your data in an increasingly complex cloud environment.

We hope this issue empowers you to approach cloud security with confidence and clarity.

Happy reading, and as always, feel free to reach out with any questions or feedback. Let's keep the conversation going!`,
  },
  {
    title: 'The Shared Responsibility Model in Practice',
    excerpt:
      'One of the most commonly misunderstood concepts in cloud computing is the Shared Responsibility Model. Learn who secures what — and how to avoid costly misconfigurations.',
    author: 'ACSP Technical Team',
    date: '2026-03-01',
    category: 'Cloud Security',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    content: `In the world of cloud computing, one of the most commonly misunderstood concepts is the Shared Responsibility Model. It's easy to assume that once an organization moves to the cloud, all the heavy lifting when it comes to security is handed off to the cloud provider. After all, they're the ones hosting the infrastructure, right?

Unfortunately, that misconception has led to a lot of security incidents and data breaches that could've been easily avoided. So let's clear things up!

What Is the Shared Responsibility Model?

At its core, the Shared Responsibility Model means that the cloud provider takes care of certain aspects of security, while the customer (you) takes care of others.

Here's the fundamental distinction:
• The cloud provider is responsible for security OF the cloud — this includes things like data center security, physical hardware, and the underlying infrastructure.
• The customer is responsible for security IN the cloud — this means you are in charge of securing your data, applications, and user access controls.

It's all about understanding which parts of the security puzzle are yours to solve and which ones your provider handles.

Responsibility Areas by Provider:
- Physical Security (Data centers, hardware): AWS / Microsoft / Google
- Host Infrastructure (Virtualization, hypervisors): AWS / Microsoft / Google
- Operating System (Patching, configuration): Customer
- Application Security (Code, access controls): Customer
- Data Classification & Governance: Customer

A Practical Example: The S3 Bucket Breach

Let's put this into perspective with a real-world example that's all too common: the S3 bucket breach.

Imagine you've got an AWS Simple Storage Service (S3) bucket storing sensitive customer data. You've migrated your data to the cloud, assuming that the provider is taking care of everything… but then disaster strikes.

AWS is responsible for the physical infrastructure that keeps your data available—things like the server hardware, the network, and the APIs that allow you to access the data. But that's where their responsibility ends.

You're responsible for configuring the security settings within that bucket. That includes:
• Making sure the bucket is not publicly accessible.
• Implementing Identity and Access Management (IAM) policies to control who can access the data.
• Ensuring your data is encrypted at rest and in transit.

When an S3 bucket gets breached because it was left open to the public, it's almost always because the customer made a misconfiguration, not because AWS failed to do their job.

Key Takeaways for Practitioners:

1. Know Your Boundaries: It's vital to understand where your cloud provider's responsibility ends and where yours begins.
2. Never Assume Defaults Are Secure: Default settings are convenient, but they're not always secure. Always review and harden these configurations.
3. Use Infrastructure as Code (IaC): Tools like Terraform or AWS CloudFormation let you define your security settings as code, reducing human error and ensuring consistency across environments.`,
  },
  {
    title: 'Tool of the Month: Prowler (Open Source CSPM)',
    excerpt:
      'Prowler is a powerful open-source Cloud Security Posture Management tool that helps you assess, audit, and monitor your AWS, Azure, and Google Cloud environments against industry standards.',
    author: 'ACSP Technical Team',
    date: '2026-03-01',
    category: 'Tools & Resources',
    image:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    content: `This month, we feature Prowler, an open-source Cloud Security Posture Management (CSPM) tool that every practitioner should have in their toolkit.

What is Prowler?

Prowler is a command-line tool that helps you assess, audit, and monitor your cloud infrastructure against industry standards, including the CIS Benchmarks for AWS, Azure, and Google Cloud.

Why We Recommend It:

• Comprehensive: It checks against hundreds of security best practices.
• Free and Open Source: No licensing costs; you can inspect the code yourself.
• Continuously Updated: The community regularly adds checks for new services and threats.
• Generates Reports: Produces clear HTML, CSV, or JSON reports for management and compliance audits.

Getting Started with Prowler:

Installation is straightforward. You can install it via pip (Python package manager):
  pip install prowler

Once installed, run a quick AWS assessment with:
  prowler aws

Or for Azure:
  prowler azure --az-cli-auth

Prowler will scan your environment and produce a report highlighting misconfigurations, compliance gaps, and security risks across hundreds of checks. It's an invaluable tool for any cloud security practitioner looking to maintain a strong security posture without breaking the bank.`,
  },
  {
    title: 'Leveraging Cloud Security in African Higher Education Institutions',
    excerpt:
      'Cloud computing holds immense potential for African universities — but realising those benefits requires a strong commitment to security. Here is what institutions need to know.',
    author: 'ACSP Research Team',
    date: '2026-03-01',
    category: 'Education & Research',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
    content: `Cloud computing has transformed the way organizations around the world store, manage, and secure their data. For African higher education institutions, embracing cloud technologies offers a unique opportunity to modernize infrastructure, improve collaboration, and enhance academic research and administration. However, with great potential comes significant responsibility, especially when it comes to securing data.

The Growing Need for Cloud Adoption in African Higher Education

In recent years, many African higher education institutions have begun migrating to the cloud to enhance operational efficiency and academic delivery. The advantages are numerous.

Scalability is one of the most notable benefits. Cloud platforms allow institutions to scale their IT infrastructure up or down based on need, offering flexibility for expanding student populations and fluctuating research demands. Additionally, cost efficiency plays a crucial role. By shifting to the cloud, institutions can reduce the costs associated with maintaining on-premise hardware and software, freeing up resources for academic and research investments.

Why Cloud Security Matters for African Universities

Data breaches, cyberattacks, and data loss are real threats to any educational institution. According to a 2022 study by the Ponemon Institute, nearly 60 percent of educational institutions worldwide reported experiencing a data breach, with higher education being the most frequent target for cybercriminals.

How African Higher Education Institutions Can Leverage Cloud Security:

1. Adopt a Shared Responsibility Model
Understanding this framework is critical for African universities migrating to the cloud. The cloud provider is responsible for ensuring the physical infrastructure is secure. The university is responsible for securing their data, applications, and access controls within the cloud.

2. Embrace Multi-Factor Authentication (MFA)
Adopting MFA for all cloud-based systems — email, learning management systems, and administrative platforms — is crucial. MFA dramatically reduces the chances of unauthorized access due to credential theft or weak passwords.

3. Ensure Data Encryption
In cloud environments, data encryption both at rest and in transit is essential. Universities should implement end-to-end encryption on cloud storage services and use cloud-native encryption services such as AWS KMS or Azure Key Vault.

4. Automate Security Monitoring and Incident Response
Cloud platforms offer built-in tools for security monitoring, such as AWS CloudTrail, Azure Security Center, and Google Cloud Security Command Center. For African universities where security teams may be small or stretched thin, this level of automation can be a game-changer.

5. Conduct Regular Security Training and Awareness Programs
A significant portion of cybersecurity breaches stems from human error. Universities should conduct regular cybersecurity training for staff, students, and faculty to raise awareness about common threats like phishing, social engineering, and password management.

6. Work with Cloud Providers to Meet Local Regulations
Many African countries are implementing data protection regulations. Institutions must ensure they comply with local laws governing data residency, privacy, and protection.

Conclusion: Building a Secure Future for African Universities

Cloud computing holds immense potential for African higher education institutions, enabling them to expand their reach, improve collaboration, and enhance research capabilities. By embracing cloud security best practices, universities can mitigate risks, protect their data, and build a robust, future-proof IT infrastructure that supports both academic and operational needs.`,
  },
  {
    title:
      "Member's Profile: Professor Abubakar Panti Abubakar",
    excerpt:
      'Professor Abubakar Panti Abubakar, MBBS, MPH, FMCOG, is a distinguished academic, clinician, and medical administrator with an outstanding record of service in obstetrics and gynaecology in Nigeria.',
    author: 'ACSP Editorial Team',
    date: '2026-03-01',
    category: "Member's Profile",
    image:
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
    content: `Professor Abubakar Panti Abubakar, MBBS, MPH, FMCOG, FWACS, FICS, FMAS, is a distinguished academic, clinician, and medical administrator with an outstanding record of service in obstetrics and gynaecology in Nigeria. He is a Professor in the Department of Obstetrics and Gynaecology at Usmanu Danfodiyo University and serves as a Chief Consultant Obstetrician and Gynaecologist at Usmanu Danfodiyo University Teaching Hospital.

As a seasoned private practitioner and fertility specialist, Professor Abubakar has demonstrated deep expertise in reproductive medicine and assisted fertility management. His clinical practice is marked by a strong commitment to evidence-based care, patient-centred service delivery, and ethical medical practice.

Professor Abubakar is an accomplished scholar with an impressive publication record of over 150 peer-reviewed articles in reputable local and international journals. His research spans key areas in obstetrics, gynaecology, reproductive health, and maternal outcomes, contributing meaningfully to policy discussions and improved clinical protocols.

Beyond his clinical and academic engagements, he has demonstrated exemplary leadership within the medical community. He previously served as Secretary and later as Chairman of the Nigerian Medical Association, Sokoto State Chapter, where he played a pivotal role in professional advocacy, policy dialogue, and strengthening interprofessional collaboration.

He also served as Head of the Department of Obstetrics and Gynaecology at Usmanu Danfodiyo University and its affiliated teaching hospital, where he provided academic direction, strengthened residency training programmes, and enhanced departmental research output.

Currently, Professor Abubakar serves as the Deputy Chairman of the Medical Advisory Committee in charge of Research and Ethics at Usmanu Danfodiyo University Teaching Hospital, Sokoto. In this role, he oversees research governance, ethical compliance, and the promotion of high standards in clinical investigation.`,
  },
];

const announcements = [
  {
    title: 'Major Cloud Supply Chain Attack Targets Insurance Giant',
    category: 'Security Alert',
    date: 'March 2026',
    description: `A prominent insurance company fell victim to a supply chain attack that originated in a compromised cloud service provider. Attackers exploited a third-party analytics tool that had elevated permissions within the company's AWS environment. The breach exposed the personal data of over 500,000 customers.

Lesson Learned: Organizations must scrutinize the security posture of every third-party application integrated into their cloud environment. The principle of least privilege must extend to external vendors.`,
  },
  {
    title: 'Google Cloud Launches New AI-Powered Security Command Center',
    category: 'Industry News',
    date: 'March 2026',
    description: `Google has announced an upgrade to its Security Command Center, incorporating generative AI to help security teams prioritize threats. The new features include natural language search for security logs and automated remediation suggestions for common misconfigurations. Enterprise customers can now ask questions like "Show all publicly exposed storage buckets" and receive instant results.`,
  },
  {
    title: 'Azure Announces Confidential Computing Expansion',
    category: 'Industry News',
    date: 'March 2026',
    description: `Microsoft has expanded its confidential computing offerings, allowing customers to encrypt data not just at rest and in transit, but also while in use. This is a game-changer for industries handling highly sensitive data, such as healthcare and finance, enabling secure cloud processing without exposing data to the cloud provider.`,
  },
];

const events = [
  {
    title: 'ACSP Maiden International Conference',
    date: '24th – 27th March, 2026',
    time: '9:00 AM',
    venue: 'National Universities Commission (NUC), Abuja',
    type: 'Physical' as const,
    description: `A landmark event designed to bring together thought leaders, cybersecurity professionals, government officials, industry experts, and innovators from across the globe to shape the future of cybersecurity in Nigeria.

Theme: Advancing Cybersecurity Knowledge and Innovation for a Resilient Digital Nigeria

This conference is not just another event—it's the beginning of an exciting journey to strengthen Nigeria's digital defenses and accelerate its position as a leader in cybersecurity innovation. As the country embraces the digital age, now is the time to take action, collaborate, and innovate to build a secure, resilient, and prosperous digital Nigeria.

Be Part of History! Register at: https://surveyheart.com/form/689f79eee0989cba8ceb036f`,
    imageUrl:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    status: 'upcoming' as const,
  },
];

// ─── SEED ────────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Founder Messages
  const existingFM = await FounderMessage.findOne({ edition: 'Vol. 2, No. 3' });
  if (!existingFM) {
    await FounderMessage.insertMany(founderMessages);
    console.log(`✅ Inserted ${founderMessages.length} founder message(s)`);
  } else {
    console.log('⏭  Founder message (Vol. 2, No. 3) already exists — skipped');
  }

  // Blogs
  for (const blog of blogs) {
    const exists = await Blog.findOne({ title: blog.title });
    if (!exists) {
      await Blog.create(blog);
      console.log(`✅ Blog: "${blog.title}"`);
    } else {
      console.log(`⏭  Blog already exists: "${blog.title}"`);
    }
  }

  // Announcements
  for (const ann of announcements) {
    const exists = await Announcement.findOne({ title: ann.title });
    if (!exists) {
      await Announcement.create(ann);
      console.log(`✅ Announcement: "${ann.title}"`);
    } else {
      console.log(`⏭  Announcement already exists: "${ann.title}"`);
    }
  }

  // Events
  for (const event of events) {
    const exists = await Event.findOne({ title: event.title });
    if (!exists) {
      await Event.create(event);
      console.log(`✅ Event: "${event.title}"`);
    } else {
      console.log(`⏭  Event already exists: "${event.title}"`);
    }
  }

  await mongoose.disconnect();
  console.log('\n🎉 Seeding complete!');
}

seed().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
