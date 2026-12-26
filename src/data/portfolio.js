/*
 * All the text on the site lives in this file.
 * Edit here; the components pick up the changes.
 *
 * Every number below comes from your own experience notes or from a cited study.
 * Nothing is invented. Lines marked CONFIRM are promises or availability
 * that only you can vouch for; change them to match what you will really do.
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
  role: 'Frontend engineer and UI/UX designer',
  location: 'Tanza, Cavite, Philippines',
  timezone: 'UTC+8',
  email: 'jeremiah.corpuz25@gmail.com',
};

/* CONFIRM: availability and reply time. */
export const availability = {
  status: 'Taking on new projects now',
  reply: 'I reply within one business day.',
};

export const hero = {
  headline: ['', { mark: 'Jeremiah Corpuz' }, ''],
  lead:
    'I design, build and ship e-commerce front ends: checkout, payments, shipping and the mobile apps around them. After 8 years of doing it for real customers, I know where stores leak money and how to plug the leaks.',
  primary: { label: 'Get a free site review', subject: 'Free site review', body: 'Hi Jeremiah,\n\nHere is my store: \nThe thing that worries me most about it: \n\nThanks,' },
  secondary: { label: 'See how I grow profit', to: 'value' },
  /* Each figure is from your experience notes. */
  proof: [
    { figure: '8+', label: 'years shipping production front ends' },
    { figure: '50k–100k', label: 'active users on the classifieds platform I architected' },
    { figure: '5', label: 'payment methods wired into live stores' },
    { figure: '2', label: 'courier systems automated for shipping' },
  ],
};

/* ---------- Where profit leaks ---------- */

export const value = {
  title: 'Where your store leaks profit, and how I plug it',
  lead:
    'A store earns more in three ways: more visitors buy, each order is bigger, and running it costs less. A frontend engineer moves all three. Here is what I do about each, the research behind it, and the work I have already shipped.',
  levers: [
    {
      id: 'checkout',
      gain: 'More orders from traffic you already pay for',
      title: 'Checkout that people finish',
      stat: {
        figure: '70%',
        text: 'of online shopping carts are abandoned, and 17% of shoppers have left because checkout was too long or complicated.',
        source: 'Baymard Institute',
        url: 'https://baymard.com/blog/cart-abandonment-rate',
      },
      actions: [
        'Cut checkout to the fields that matter and show the full total before the last step.',
        'Offer the payment methods your customers already trust.',
        'Check each field as people type, so one typo never costs a sale.',
      ],
      proof: 'I have wired Stripe, PayPal, Google Pay, Apple Pay and PayNow into live stores.',
      measure: 'Checkout completion rate',
    },
    {
      id: 'speed',
      gain: 'More conversions on mobile',
      title: 'Pages that load before people leave',
      stat: {
        figure: '8.4%',
        text: 'more retail conversions from a mobile site that is just 0.1 second faster, in a Google-commissioned study of 37 brands.',
        source: 'Deloitte and Google, via web.dev',
        url: 'https://web.dev/case-studies/milliseconds-make-millions',
      },
      actions: [
        'Load only what the first screen needs, and the rest on demand.',
        'Resize and serve images through a CDN such as IMGIX.',
        'Animate on the GPU so scrolling stays smooth on mid-range phones.',
      ],
      proof: 'This portfolio loads each demo only when you open it, and I serve product images through IMGIX on live stores.',
      measure: 'Largest Contentful Paint and conversion rate',
    },
    {
      id: 'basket',
      gain: 'Higher order value and repeat buyers',
      title: 'Bigger baskets, returning customers',
      stat: {
        figure: '9.2%',
        text: 'higher average order value for retail from that same 0.1 second speed gain.',
        source: 'Deloitte and Google, via web.dev',
        url: 'https://web.dev/case-studies/milliseconds-make-millions',
      },
      actions: [
        'Cross-sell where it helps: in the cart and in the order confirmation email.',
        'Build discount codes and free-shipping goals that nudge instead of nag.',
        'Add recurring products, such as subscriptions, where they fit.',
      ],
      proof: 'I designed and shipped a subscription that lets sellers pay a recurring fee to promote their posts on the homepage.',
      measure: 'Average order value and repeat purchase rate',
    },
    {
      id: 'support',
      gain: 'Fewer lost orders, lower fulfilment cost',
      title: 'No surprises at checkout, fewer "where is my order?" emails',
      stat: {
        figure: '48%',
        text: 'of shoppers who abandoned a checkout said extra costs, such as shipping and fees, were too high.',
        source: 'Baymard Institute',
        url: 'https://baymard.com/learn/ux-statistics',
      },
      actions: [
        'Connect courier systems so shipping labels and tracking happen on their own.',
        'Show delivery dates and fees early, and give every order a tracking page.',
        'Send status emails that answer the question before it is asked.',
      ],
      proof: 'I have integrated EasyParcel and NinjaVan to automate shipping for a live store.',
      measure: 'Support tickets per order and hours spent on manual shipping',
    },
    {
      id: 'release',
      gain: 'Fewer bugs and faster launches',
      title: 'Releases that do not break',
      stat: {
        figure: '3',
        text: 'release channels I run from start to finish: the App Store, Google Play Console and TestFlight.',
        source: 'From my own work',
        url: '',
      },
      actions: [
        'Own the front end from design to store release, with no hand-holding.',
        'Keep pull requests small, so they are easy to review and safe to ship.',
        'Script the repetitive work so a release takes minutes, not an afternoon.',
      ],
      proof: 'I handle App Store, Google Play Console and TestFlight releases from start to finish.',
      measure: 'Release frequency and bugs found after launch',
    },
    {
      id: 'platforms',
      gain: 'Lower build and upkeep cost',
      title: 'One team for web, iOS and Android',
      stat: {
        figure: '1',
        text: 'codebase can serve both iOS and Android with Flutter or React Native, and I have shipped with both.',
        source: 'From my own work',
        url: '',
      },
      actions: [
        'Share one codebase across iOS and Android with Flutter or React Native.',
        'Keep one design language from the website to the phone.',
        'Reuse components, so each new feature costs less than the last.',
      ],
      proof: 'I built the classifieds platform in React, then shipped a React Native app with the same features.',
      measure: 'Cost and time per new feature',
    },
  ],
  calculator: {
    title: 'What would a better storefront be worth to you?',
    lead: 'Put in your own numbers. This is an estimate, not a promise: your results depend on your store and your customers.',
    defaults: { visitors: 20000, conversion: 1.5, order: 1500, lift: 10, currency: '₱' },
    currencies: ['₱', '$', 'S$', '€', '£'],
    note:
      'For scale: Baymard\'s testing suggests the average large e-commerce site could raise conversion by about 35% through checkout design alone.',
    noteSource: { label: 'Baymard Institute', url: 'https://baymard.com/blog/cart-abandonment-rate' },
  },
};

/* ---------- Proof: real work ---------- */

export const work = {
  title: 'Proof from stores with real customers',
  lead:
    'Four pieces of work from my eight years at iScale Solutions Inc. Each one is something a business pays for: more sales, less manual work, fewer problems.',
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
      gets: [
        'One person accountable for both the design and the code',
        'A consistent look and feel on every screen',
        'Animation that guides shoppers without slowing the page',
      ],
      stack: ['React', 'LottieFiles', 'Material design'],
      images: [fk3, fk_v2_6, fk_v2_7, fk_screenshot1, fk_rec_v2_1, fk_rec_v2_2, fk_rec_v3_1],
    },
    {
      id: 'classifieds',
      name: 'FishingKaki Classifieds',
      period: '2019 – 2023',
      scale: '50k–100k active users',
      did: 'I owned the front-end architecture of the classifieds marketplace, then extended it into a React Native app with the same features. I designed and shipped the subscription that lets sellers pay a recurring fee to promote posts on the homepage.',
      gets: [
        'A recurring-revenue product, not only one-off sales',
        'Web and mobile apps with the same features',
        'A front end that held up for a large active audience',
      ],
      stack: ['React', 'Redux', 'GraphQL', 'React Native'],
    },
    {
      id: 'payments',
      name: 'Payments and shipping',
      period: '',
      scale: '5 payment methods, 2 couriers',
      did: 'I implemented secure payments with Stripe, PayPal, Google Pay, Apple Pay and PayNow, and integrated the EasyParcel and NinjaVan courier systems to automate shipping.',
      gets: [
        'More ways for customers to pay',
        'Shipping handled by software instead of by hand',
        'Fewer steps between "add to cart" and "order placed"',
      ],
      stack: ['Stripe', 'PayPal', 'Apple Pay', 'EasyParcel', 'NinjaVan'],
    },
    {
      id: 'mobile',
      name: 'Mobile apps and releases',
      period: '',
      scale: 'iOS and Android',
      did: 'I built cross-platform apps in Flutter and React Native with MobX and Redux, kept them feeling native, and took them through the App Store, Google Play Console and TestFlight. I wrote automation scripts for the repetitive parts.',
      gets: [
        'One team covering both phone platforms',
        'Releases handled end to end',
        'A native-feeling experience for a large base of active users',
      ],
      stack: ['Flutter', 'Dart', 'React Native', 'MobX', 'Firebase'],
    },
  ],
  demos: {
    title: 'Try the work yourself',
    lead: 'These are built on my own time, so you can click through them without a call. Each one shows how I would handle a part of your store.',
    pitches: {
      shop: 'How I would lift your conversion: a full checkout with delivery dates, payment checks and order tracking.',
      admin: 'How I would cut your manual work: sales, orders and stock in one place, with filters and CSV export.',
      email: 'How I would bring buyers back: the confirmation email every customer opens, built to work in Outlook and dark mode.',
    },
  },
};

/* ---------- How we would work ---------- */

/* CONFIRM: the time frames and what you offer for free. */
export const process = {
  title: 'How we would work together',
  lead: 'No long proposals and no jargon. You see the plan first, then working screens, then the numbers.',
  steps: [
    {
      title: 'A free 30-minute site review',
      text: 'You show me your store. I tell you the three changes most likely to earn you money, in plain language. You owe me nothing.',
    },
    {
      title: 'Fix the biggest leak first',
      text: 'We pick one change and agree how to measure it: conversion rate, page speed or support tickets. I ship it in small releases you can test every few days.',
    },
    {
      title: 'Measure, then do it again',
      text: 'We compare the numbers with where we started, keep what works and move to the next leak.',
    },
  ],
  needs: [
    'Access to your code or design files',
    'Your analytics, so we can measure the change',
    'One person who can make decisions',
  ],
  hours: 'I work on Philippine time (UTC+8) and can shift my hours to overlap with your team.',
  toolkit: {
    title: 'Tools I use to do it',
    groups: [
      { name: 'Storefronts and web', items: [['ReactJS', 'react'], ['JavaScript (ES6)', 'javascript'], ['CSS3', 'css'], ['Redux', 'redux'], ['REST and GraphQL', 'graphql']] },
      { name: 'Mobile apps', items: [['React Native', 'react'], ['Flutter', 'flutter'], ['Dart', 'dart'], ['MobX', 'mobx']] },
      { name: 'Payments and shipping', items: [['Stripe'], ['PayPal'], ['Google Pay'], ['Apple Pay'], ['PayNow'], ['EasyParcel'], ['NinjaVan']] },
      { name: 'Services and releases', items: [['Firebase', 'firebase'], ['Google Cloud', 'googlecloud'], ['IMGIX'], ['Webhooks'], ['Git and GitHub', 'git'], ['App Store'], ['Google Play Console'], ['TestFlight']] },
    ],
  },
};

/* ---------- Credentials ---------- */

export const credentials = {
  title: 'Credentials',
  lead: 'Courses I finished and where I studied.',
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
  title: 'Find out what your store is leaving on the table',
  lead: 'Send me your store link. In your free review I will point out the three fixes most likely to earn you money, whether or not you hire me.',
  urgency: 'Every week you wait is another week of orders you do not get back.',
  primaryLabel: 'Email me your store link',
};

/* Leave url empty to show "Link coming soon". */
export const contacts = [
  { site: 'Email', logo: 'email', action: 'Send email', url: 'mailto:jeremiah.corpuz25@gmail.com', details: 'jeremiah.corpuz25@gmail.com' },
  { site: 'LinkedIn', logo: 'linkedin', action: 'Visit profile', url: 'https://www.linkedin.com/in/jeremiah-corpuz-9b6392195/', details: 'linkedin.com/in/jeremiah-corpuz-9b6392195' },
  { site: 'Resume', logo: 'resume', action: 'View resume', url: 'https://drive.google.com/file/d/1NBQ_pDUlC55RPRXD2AkYWfBf-nEjseh2/view?usp=drive_link', details: 'Professional resume (PDF)' },
  { site: 'Facebook', logo: 'facebook', action: 'Visit profile', url: 'https://www.facebook.com/jeremiah.corpuz.311/', details: 'Personal Facebook account' },
];

export const github = 'https://github.com/jcorpuz1999';
