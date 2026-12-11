/* Pricing, FAQ, testimonials and features. The FAQ here must stay identical to the FAQPage JSON-LD in index.html (a unit test checks it). */

export const YEARLY_DISCOUNT = 0.2;

export const PLANS = [
  {
    id: "starter",
    name: "Starter",
    monthly: 4500,
    blurb: "Everything you need to start training.",
    features: ["Full gym floor access", "Open 5 AM to 11 PM", "Locker room and showers", "2 group classes per week", "Free fitness assessment"],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 7500,
    popular: true,
    blurb: "Our most popular plan for serious progress.",
    features: ["Everything in Starter", "Unlimited group classes", "Personalised workout plan", "Monthly body composition scan", "Sauna and recovery zone", "Bring a friend twice a month"],
  },
  {
    id: "elite",
    name: "Elite",
    monthly: 12000,
    blurb: "One-on-one coaching for the fastest results.",
    features: ["Everything in Pro", "4 personal training sessions a month", "Custom nutrition plan", "Priority class booking", "Guest passes every month", "Free IRONPULSE merchandise"],
  },
];

export const FAQS = [
  {
    q: "Can I try the gym before I join?",
    a: "Yes. Book a free trial session, tour the facility and train with a coach before choosing a plan.",
  },
  {
    q: "What are your opening hours?",
    a: "The gym is open every day from 5:00 AM to 11:00 PM, so you can train before work or late in the evening.",
  },
  {
    q: "Do I need experience to join?",
    a: "No. Every member gets a free fitness assessment and a plan that matches their level, and our coaches help beginners learn safe technique.",
  },
  {
    q: "Can I freeze or cancel my membership?",
    a: "Yes. Monthly memberships can be paused or cancelled with 30 days notice. Yearly memberships can be paused for travel or medical reasons.",
  },
  {
    q: "Are group classes included?",
    a: "Starter includes 2 classes per week. Pro and Elite include unlimited group classes, and you can book any class from the schedule on this page.",
  },
  {
    q: "Do you offer personal training?",
    a: "Yes. Elite members get 4 personal training sessions each month, and any member can add one-on-one sessions with a coach.",
  },
];

export const TESTIMONIALS = [
  { name: "Hamza R.", role: "Member for 14 months", result: "-18 kg", text: "I walked in unable to finish a 10 minute jog. The coaches built me a plan, kept me accountable and now I run 5 km on weekends.", rating: 5 },
  { name: "Sana A.", role: "Member for 8 months", result: "+6 kg muscle", text: "The Pilates and strength classes changed my posture and my confidence. The atmosphere is supportive, never intimidating.", rating: 5 },
  { name: "Bilal K.", role: "Member for 2 years", result: "Deadlift 180 kg", text: "Marcus fixed my squat and deadlift technique. My numbers went up and my back pain went away. Best coaching I have had.", rating: 5 },
  { name: "Maryam T.", role: "Member for 5 months", result: "-9 kg", text: "HIIT Blast is addictive. 40 minutes, great music, and Aisha pushes you without ever making you feel judged.", rating: 5 },
];

export const FEATURES = [
  { icon: "bi-lightning-charge", title: "Premium equipment", text: "Commercial-grade racks, plate-loaded machines and a full dumbbell range up to 60 kg." },
  { icon: "bi-person-check", title: "Certified coaches", text: "Every trainer is certified, first-aid trained and passionate about your progress." },
  { icon: "bi-calendar2-week", title: "40+ weekly classes", text: "Strength, HIIT, yoga, Pilates and cardio classes for every schedule and level." },
  { icon: "bi-egg-fried", title: "Nutrition guidance", text: "Simple, realistic meal plans and macro targets that fit the way you eat." },
  { icon: "bi-snow2", title: "Recovery zone", text: "Sauna, stretching area and foam rollers so you recover as hard as you train." },
  { icon: "bi-graph-up-arrow", title: "Progress tracking", text: "Monthly body scans and logged PRs show exactly how far you have come." },
];

export const MARQUEE = ["Strength", "HIIT", "Yoga", "Pilates", "Cardio", "Bodybuilding", "Mobility", "Recovery"];
