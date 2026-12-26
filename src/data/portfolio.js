/*
 * All the text on the site lives in this file.
 * Edit here; the components pick up the changes.
 * Everything here comes from your own experience notes. Lines marked CONFIRM
 * are statements only you can vouch for.
 */

import fk3 from '../assets/snapshots/fk_marketplace_3.jpg';
import fk_v2_6 from '../assets/snapshots/fk_marketplace_v2_6.jpg';
import fk_v2_7 from '../assets/snapshots/fk_marketplace_v2_7.jpg';
import fk_screenshot1 from '../assets/snapshots/fkMarketplace_Screenshot-1.png';
import fk_rec_v2_1 from '../assets/snapshots/fk_marketplace_record_v2_1.jpg';
import fk_rec_v2_2 from '../assets/snapshots/fk_marketplace_record_v2_2.jpg';
import fk_rec_v3_1 from '../assets/snapshots/fk_marketplace_record_v3_1.jpg';

export const SITE_URL = 'https://jcorpuz1999.github.io/portfolio-site/';

export const profile = {
  firstName: 'Jeremiah',
  lastName: 'Corpuz',
  fullName: 'Jeremiah Brillantes Corpuz',
  role: 'Frontend Developer',
  location: 'Tanza, Cavite, Philippines',
  timezone: 'UTC+8',
  email: 'jeremiah.corpuz25@gmail.com',
};

export const resumeUrl = 'https://drive.google.com/file/d/1NBQ_pDUlC55RPRXD2AkYWfBf-nEjseh2/view?usp=drive_link';
export const github = 'https://github.com/jcorpuz1999';

/* CONFIRM */
export const availability = { status: 'Open to Frontend Developer roles' };

export const hero = {
  headline: ['', { mark: 'Frontend Developer' }, ' with a designer\u2019s\u00a0eye'],
  lead:
    'I\u2019m Jeremiah Corpuz. For 8 years I have designed and built web and mobile front ends with React, React Native and Flutter, from the first screen to the store release.',
  primary: { label: 'View my work', to: 'work' },
  secondary: { label: 'View resume', url: resumeUrl },
  proof: [
    { figure: '8+', label: 'years building production front ends' },
    { figure: '50k–100k', label: 'active users on a classifieds platform I architected' },
    { figure: '5', label: 'payment methods integrated' },
    { figure: '2', label: 'courier systems integrated' },
  ],
};

export const work = {
  title: 'Selected work',
  lead: 'Products I designed and built at iScale Solutions Inc.',
  company: 'iScale Solutions Inc.',
  role: 'Frontend Software Engineer',
  duration: '2018 – 2026',
  cases: [
    {
      id: 'marketplace',
      name: 'FishingKaki Marketplace',
      period: '2023 – 2026',
      scale: 'E-commerce marketplace',
      did: 'I led the front end on my own and took full ownership of UI/UX decisions, blending minimalist and material design with LottieFiles animations and a full icon set.',
      highlights: [
        'Owned both the design and the code',
        'Kept one consistent look across every screen',
        'Used animation to guide shoppers through the flow',
      ],
      stack: ['React', 'LottieFiles', 'Material design'],
      images: [fk3, fk_v2_6, fk_v2_7, fk_screenshot1, fk_rec_v2_1, fk_rec_v2_2, fk_rec_v3_1],
    },
    {
      id: 'classifieds',
      name: 'FishingKaki Classifieds',
      period: '2019 – 2023',
      scale: '50k–100k active users',
      did: 'I owned the front-end architecture of the classifieds marketplace, then extended it into a React Native app with the same features.',
      highlights: [
        'Front-end architecture for a large active audience',
        'Matching web and mobile features',
        'Subscription that lets sellers pay to promote posts',
      ],
      stack: ['React', 'Redux', 'GraphQL', 'React Native'],
    },
    {
      id: 'payments',
      name: 'Payments and shipping',
      period: '',
      scale: '5 payment methods, 2 couriers',
      did: 'I implemented secure payments and integrated courier systems to automate shipping.',
      highlights: [
        'Stripe, PayPal, Google Pay, Apple Pay and PayNow',
        'EasyParcel and NinjaVan courier integrations',
        'Automated shipping steps that were done by hand',
      ],
      stack: ['Stripe', 'PayPal', 'Apple Pay', 'EasyParcel', 'NinjaVan'],
    },
    {
      id: 'mobile',
      name: 'Mobile apps and releases',
      period: '',
      scale: 'iOS and Android',
      did: 'I built cross-platform apps in Flutter and React Native with MobX and Redux, and wrote automation scripts for the repetitive parts.',
      highlights: [
        'Native-feeling apps from one codebase',
        'App Store, Google Play Console and TestFlight releases',
        'Scripts that automate repetitive work',
      ],
      stack: ['Flutter', 'Dart', 'React Native', 'MobX', 'Firebase'],
    },
  ],
};

export const playground = {
  title: 'Live projects',
  lead: 'Built on my own time. Open them, click around and judge the work for yourself.',
  order: ['admin', 'shop', 'email'],
  pitches: {
    admin: 'Data tables, d3 charts, a command palette and CSV export, in light and dark.',
    shop: 'A full shopping flow from product to order tracking, built with atomic design.',
    email: 'A responsive order email with dark mode and an Outlook fallback.',
  },
};

export const about = {
  title: 'About me',
  lead: 'I care about how an interface looks and how the code behind it holds up, so I work on both.',
  toolkit: {
    title: 'Skills and tools',
    groups: [
      { name: 'Web', items: ['ReactJS', 'JavaScript (ES6)', 'CSS3', 'Redux', 'REST and GraphQL', 'd3'] },
      { name: 'Mobile', items: ['React Native', 'Flutter', 'Dart', 'MobX'] },
      { name: 'Design', items: ['UI/UX design', 'Material design', 'Design systems', 'LottieFiles'] },
      { name: 'Services and releases', items: ['Firebase', 'Google Cloud', 'IMGIX', 'Git and GitHub', 'App Store', 'Google Play Console', 'TestFlight'] },
    ],
  },
};

export const education = [
  { level: 'Tertiary', school: 'AMA Computer College', period: '2015 – 2018' },
  { level: 'Secondary', school: 'Ignacio Villamor High School', period: '2011 – 2015' },
  { level: 'Primary', school: 'La Paz Elementary School', period: '2005 – 2011' },
];

/* Paste each certificate's link into url and its link goes live. */
export const certifications = [
  { title: 'Github | Basics Guide', provider: 'Udemy', year: '2023', url: 'https://www.udemy.com/certificate/UC-86f1aa14-3b9b-4726-a7b4-8e262cd27f56/' },
  { title: 'React & Redux for Absolute Beginners', provider: 'Udemy', year: '2021', url: 'https://www.udemy.com/certificate/UC-657a3671-0641-4cf8-a670-04027052bd6b/' },
  { title: 'React Native and Redux Course using hooks', provider: 'Udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-129acd73-e344-4c12-88b4-d3a47e8389bf/' },
  { title: 'React Beginners Bootcamp', provider: 'Udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-609c622e-c7fe-4698-a257-905c8180b5d9/' },
  { title: 'Learn to Build Chatbots with Dialogflow', provider: 'Udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-33c68793-f7b0-4e87-bcce-b6d1b0dd9d8d/' },
];

/* ---------- Contact ---------- */

export const contact = {
  title: 'Let\u2019s talk',
  lead: 'Hiring a Frontend Developer? Send me the role and I will get back to you.',
  primaryLabel: 'Email me',
};

export const contacts = [
  { site: 'Email', icon: 'mail', action: 'Send email', url: 'mailto:jeremiah.corpuz25@gmail.com', details: 'jeremiah.corpuz25@gmail.com' },
  { site: 'LinkedIn', icon: 'linkedin', action: 'Visit profile', url: 'https://www.linkedin.com/in/jeremiah-corpuz-9b6392195/', details: 'linkedin.com/in/jeremiah-corpuz-9b6392195' },
  { site: 'GitHub', icon: 'github', action: 'Visit profile', url: github, details: 'github.com/jcorpuz1999' },
  { site: 'Resume', icon: 'download', action: 'View resume', url: resumeUrl, details: 'Professional resume (PDF)', copy: resumeUrl },
];
