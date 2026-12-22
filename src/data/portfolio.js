/*
 * All the text on the site lives in this file.
 * Edit here; the components pick up the changes.
 */

import fk3 from '../assets/snapshots/fk_marketplace_3.jpg';
import fk_v2_6 from '../assets/snapshots/fk_marketplace_v2_6.jpg';
import fk_v2_7 from '../assets/snapshots/fk_marketplace_v2_7.jpg';
import fk_screenshot1 from '../assets/snapshots/fkMarketplace_Screenshot-1.png';
import fk_rec_v2_1 from '../assets/snapshots/fk_marketplace_record_v2_1.jpg';
import fk_rec_v2_2 from '../assets/snapshots/fk_marketplace_record_v2_2.jpg';
import fk_rec_v3_1 from '../assets/snapshots/fk_marketplace_record_v3_1.jpg';

export const profile = {
  firstName: 'Jeremiah',
  lastName: 'Corpuz',
  fullName: 'Jeremiah Brillantes Corpuz',
  role: 'Frontend Engineer',
  company: '',
  status: 'Available for opportunities',
  summary: [
    'Detail-oriented Frontend Software Engineer with 8 years of professional experience specializing in mobile and web development. Passionate about building seamless, user-centric applications using Flutter and React Native. Highly skilled in working independently to bring a combination of minimalist and material design principles to life through clean code and responsive interfaces.',
    'Dedicated to collaborative problem-solving and guiding projects from initial architecture to successful public launches.',
  ],
};

export const details = [
  { label: 'Location', value: 'Tanza, Cavite, PH' },
  { label: 'Phone', value: '+63 969 5737 203', href: 'tel:+639695737203' },
  { label: 'Company', value: 'iScale Solutions Inc.' },
  { label: 'Years of experience', value: '8+' },
  { label: 'Uptime delivered', value: '95%' },
];

export const education = [
  { level: 'Tertiary', school: 'AMA Computer College', period: '2015 – 2018' },
  { level: 'Secondary', school: 'Ignacio Villamor High School', period: '2011 – 2015' },
  { level: 'Primary', school: 'La Paz Elementary School', period: '2005 – 2011' },
];

/*
 * Six cards per screen. The first six show on "Skills",
 * the rest on the continuation dot below it.
 * logo: a key from logos.js. stars: 1 to 5.
 */
export const skills = [
  { name: 'React Native', logo: 'react', stars: 5, summary: 'Mobile apps for iOS and Android, with Redux for state management.' },
  { name: 'ReactJS', logo: 'react', stars: 5, summary: 'Web interfaces built with clean code and responsive layouts.' },
  { name: 'JavaScript (ES6)', logo: 'javascript', stars: 5, summary: 'My main language for React and React Native work.' },
  { name: 'Flutter', logo: 'flutter', stars: 4, summary: 'Cross-platform iOS and Android apps with a native-level experience.' },
  { name: 'Dart', logo: 'dart', stars: 4, summary: 'The language behind my Flutter applications.' },
  { name: 'CSS3', logo: 'css', stars: 4, summary: 'Responsive styling in both minimalist and material design.' },
  { name: 'Redux', logo: 'redux', stars: 4, summary: 'Predictable state management for React and React Native apps.' },
  { name: 'MobX', logo: 'mobx', stars: 4, summary: 'Reactive state management for my Flutter apps.' },
  { name: 'Firebase', logo: 'firebase', stars: 4, summary: 'Backend services integrated into mobile and web products.' },
  { name: 'REST & GraphQL', logo: 'graphql', stars: 4, summary: 'Connecting front ends to backend systems, APIs and webhooks.' },
  { name: 'Git & GitHub', logo: 'git', stars: 4, summary: 'Branching, stashing and pull requests, all from the terminal.' },
  { name: 'Google Cloud', logo: 'googlecloud', stars: 3, summary: 'Google Maps, Geocoding, Map Autocomplete and Google Auth.' },
];

export const toolkit = [
  'Bootstrap', 'Laravel Blade', 'Webhooks', 'IMGIX', 'Os Class',
  'Stripe', 'PayPal', 'Google Pay', 'Apple Pay', 'PayNow', 'EasyParcel', 'NinjaVan',
  'App Store', 'Google Play Console', 'TestFlight', 'Terminal Commands', 'Task Automation',
  'Minimalist & Material UI/UX', 'Independent Front-End Architecture', 'LottieFiles Animations', 'Icon Sets',
];

/*
 * Three projects per screen. duration is optional,
 * e.g. '2019 – 2022'. It appears once you fill it in.
 */
export const experience = {
  company: 'iScale Solutions Inc.',
  role: 'Frontend Software Engineer',
  duration: '2018 – 2026',
  projects: [
    {
      name: 'FishingKaki Marketplace',
      duration: '2023 – 2026',
      description: 'Worked independently to drive front-end technical development for the FishingKaki Marketplace, an ecommerce site, taking full ownership of UI/UX decisions by blending modern minimalist and material design principles with rich LottieFiles animations and extensive icon sets.',
      images: [fk3, fk_v2_6, fk_v2_7, fk_screenshot1, fk_rec_v2_1, fk_rec_v2_2, fk_rec_v3_1],
    },
    {
      name: 'FishingKaki Classifieds',
      duration: '2019 – 2023',
      description: 'Owned the front-end architecture of a classifieds marketplace serving 50,000–100,000 active users, built with React, Redux, and GraphQL, then extended it into a React Native app with feature parity. Designed and shipped a subscription feature that lets sellers pay a recurring fee to promote their posts to the homepage.',
    },
    {
      name: 'Cross-platform mobile apps',
      duration: '',
      description: 'Developed cross-platform mobile applications using Flutter and React Native, utilizing MobX and Redux for state management, maintaining a native-level experience for a huge number of active iOS and Android users.',
    },
    {
      name: 'Backend and Google integrations',
      duration: '',
      description: 'Integrated robust backend systems, incorporating REST and GraphQL APIs, webhooks, Firebase, and IMGIX, while extensively leveraging Google services such as Google Maps, Geocoding, Map Autocomplete, and Google Auth.',
    },
    {
      name: 'Payment gateways',
      duration: '',
      description: 'Implemented diverse, secure payment gateways, including Stripe, PayPal, Google Pay, Apple Pay, and PayNow, to facilitate frictionless e-commerce transactions across the platform.',
    },
    {
      name: 'Shipping and logistics',
      duration: '',
      description: 'Integrated third-party courier service systems, including EasyParcel and NinjaVan, to automate and streamline shipping and logistics workflows.',
    },
    {
      name: 'Releases and workflow',
      duration: '',
      description: 'Handled end-to-end app distribution to the Apple App Store, Google Play Console, and TestFlight. Managed Git and GitHub workflows from the terminal (branching, stashing, checkouts, pull requests) and wrote automation scripts for repetitive tasks.',
    },
  ],
};

/*
 * Paste each certificate's link into url and its button goes live.
 * Six cards per screen; a seventh creates the continuation dot automatically.
 */
export const certifications = [
  { title: 'Github | Basics Guide', provider: 'Udemy', logo: 'udemy', year: '2023', url: 'https://www.udemy.com/certificate/UC-86f1aa14-3b9b-4726-a7b4-8e262cd27f56/', summary: 'Repositories, branches, commits and pull requests with Git and GitHub.' },
  { title: 'React & Redux for Absolute Beginners', provider: 'Udemy', logo: 'udemy', year: '2021', url: 'https://www.udemy.com/certificate/UC-657a3671-0641-4cf8-a670-04027052bd6b/', summary: 'Building React components and managing app state with Redux.' },
  { title: 'React Native and Redux Course using hooks', provider: 'Udemy', logo: 'udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-129acd73-e344-4c12-88b4-d3a47e8389bf/', summary: 'Mobile app development with React Native, React hooks and Redux.' },
  { title: 'React Beginners Bootcamp', provider: 'Udemy', logo: 'udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-609c622e-c7fe-4698-a257-905c8180b5d9/', summary: 'React fundamentals: JSX, components, props and state.' },
  { title: 'Learn to Build Chatbots with Dialogflow', provider: 'Udemy', logo: 'udemy', year: '2020', url: 'https://www.udemy.com/certificate/UC-33c68793-f7b0-4e87-bcce-b6d1b0dd9d8d/', summary: 'Designing conversational flows with intents and entities in Dialogflow.' },
];

/* Leave url empty to show "Link coming soon". */
export const contacts = [
  { site: 'Email', logo: 'email', action: 'Send email', url: 'mailto:jeremiah.corpuz25@gmail.com', details: 'jeremiah.corpuz25@gmail.com' },
  { site: 'LinkedIn', logo: 'linkedin', action: 'Visit profile', url: 'https://www.linkedin.com/in/jeremiah-corpuz-9b6392195/', details: 'linkedin.com/in/jeremiah-corpuz-9b6392195' },
  { site: 'Facebook', logo: 'facebook', action: 'Visit profile', url: 'https://www.facebook.com/jeremiah.corpuz.311/', details: 'Personal Facebook account' },
  { site: 'Resume', logo: 'resume', action: 'View Resume', url: 'https://drive.google.com/file/d/1NBQ_pDUlC55RPRXD2AkYWfBf-nEjseh2/view?usp=drive_link', details: 'Professional resume' },
];

export const github = 'https://github.com/jcorpuz1999';
