import type { ItemDef, SectionDef } from './types';

/**
 * The complete life-profile catalog. The onboarding walks through these in
 * order, from childhood to today, across personal AND professional life.
 * To add a new question later, add an entry here — no other code changes needed.
 */
export const SECTIONS: SectionDef[] = [
  { id: 'about', title: 'About you', blurb: 'The basics the agent should always know.', icon: 'user' },
  { id: 'family', title: 'Family & people', blurb: 'The people who matter most to you.', icon: 'users' },
  { id: 'childhood', title: 'Childhood', blurb: 'Where your story began.', icon: 'sprout' },
  { id: 'education', title: 'Education', blurb: 'School, college and learning.', icon: 'graduation-cap' },
  { id: 'career', title: 'Work life', blurb: 'Your professional journey so far.', icon: 'briefcase' },
  { id: 'projects', title: 'Projects & ventures', blurb: 'Things you are building.', icon: 'rocket' },
  { id: 'routine', title: 'Daily routine', blurb: 'How your days usually flow.', icon: 'clock' },
  { id: 'health', title: 'Health & wellbeing', blurb: 'Kept private and encrypted.', icon: 'heart' },
  { id: 'money', title: 'Money', blurb: 'Kept private and encrypted.', icon: 'wallet' },
  { id: 'goals', title: 'Goals & dreams', blurb: 'Where you are heading.', icon: 'target' },
  { id: 'preferences', title: 'How you like help', blurb: 'So the agent talks and acts your way.', icon: 'sliders' },
  { id: 'now', title: 'Right now', blurb: 'What is happening in your life today.', icon: 'sparkles' },
];

export const ITEMS: ItemDef[] = [
  // ABOUT
  { id: 'full_name', section: 'about', title: 'Your name', question: 'What is your full name?', kind: 'text', mandatory: true, sensitive: false, placeholder: 'e.g. Asha Rao' },
  { id: 'preferred_name', section: 'about', title: 'What you like to be called', question: 'What should I call you day to day?', kind: 'text', mandatory: false, sensitive: false },
  { id: 'birth_date', section: 'about', title: 'Date of birth', question: 'When were you born?', hint: 'Used for birthday reminders and age-aware advice.', kind: 'date', mandatory: true, sensitive: false },
  { id: 'city', section: 'about', title: 'Where you live', question: 'Which city do you live in?', kind: 'text', mandatory: true, sensitive: false },
  { id: 'languages', section: 'about', title: 'Languages', question: 'Which languages do you speak or read?', kind: 'list', mandatory: false, sensitive: false, placeholder: 'Add a language', suggestions: ['English', 'Bengali', 'Hindi', 'Urdu', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Punjabi', 'Odia', 'Kannada', 'Malayalam'] },
  { id: 'phone', section: 'about', title: 'Phone number', question: 'Your phone number, if you want reminders by call or message?', kind: 'text', mandatory: false, sensitive: true },

  // FAMILY
  { id: 'family_status', section: 'family', title: 'Family status', question: 'Are you single, married, in a relationship, or something else?', kind: 'choice', mandatory: true, sensitive: true, options: ['Single', 'In a relationship', 'Married', 'Divorced', 'Widowed', 'Prefer not to say'] },
  { id: 'family_members', section: 'family', title: 'Family members', question: 'Who is in your family? (parents, siblings, children, partner)', hint: 'One per line is fine. Example: Mother – Lakshmi', kind: 'list', mandatory: false, sensitive: true, placeholder: 'Name – relationship' },
  { id: 'close_friends', section: 'family', title: 'Close friends', question: 'Who are your closest friends?', kind: 'list', mandatory: false, sensitive: true, placeholder: 'Add a friend' },

  // CHILDHOOD
  { id: 'childhood_home', section: 'childhood', title: 'Growing up', question: 'Where did you grow up, and what was it like?', kind: 'multiline', mandatory: false, sensitive: false },
  { id: 'childhood_passions', section: 'childhood', title: 'Early passions', question: 'What did you love doing as a child?', kind: 'multiline', mandatory: false, sensitive: false },

  // EDUCATION
  { id: 'school', section: 'education', title: 'School', question: 'Which school did you attend, and up to what grade?', kind: 'text', mandatory: true, sensitive: false },
  { id: 'higher_education', section: 'education', title: 'College & degrees', question: 'What college or university did you go to, and what did you study?', kind: 'multiline', mandatory: true, sensitive: false },
  { id: 'certifications', section: 'education', title: 'Courses & certificates', question: 'Any courses, certificates or training you completed?', kind: 'list', mandatory: false, sensitive: false, placeholder: 'Add a course' },

  // CAREER
  { id: 'current_role', section: 'career', title: 'Current job', question: 'What is your current role and employer?', hint: 'Write "Not working" or "Student" if that applies.', kind: 'text', mandatory: true, sensitive: false, suggestions: ['Student', 'Not working', 'Self-employed', 'Business owner', 'Homemaker'] },
  { id: 'career_history', section: 'career', title: 'Work history', question: 'What jobs or roles have you had before, and for roughly how long?', kind: 'list', mandatory: true, sensitive: false, placeholder: 'Role at Company – years' },
  { id: 'work_mode', section: 'career', title: 'Work style', question: 'How do you usually work?', kind: 'choice', mandatory: true, sensitive: false, options: ['Office', 'Remote', 'Hybrid', 'Field work', 'Not working', 'Student'] },
  { id: 'skills', section: 'career', title: 'Skills', question: 'What are your strongest professional skills?', kind: 'list', mandatory: true, sensitive: false, placeholder: 'Add a skill', suggestions: ['Communication', 'Leadership', 'Sales', 'Marketing', 'Teaching', 'Coding', 'Design', 'Accounting', 'Customer care', 'Writing', 'Public speaking', 'Problem solving'] },
  { id: 'work_tools', section: 'career', title: 'Work tools', question: 'Which tools do you use for work? (Gmail, Sheets, Notion, Slack…)', kind: 'list', mandatory: false, sensitive: false, placeholder: 'Add a tool', suggestions: ['Gmail', 'Google Sheets', 'Google Docs', 'Google Calendar', 'Microsoft Excel', 'Notion', 'Slack', 'WhatsApp Business', 'Canva', 'Trello'] },
  { id: 'career_goals', section: 'career', title: 'Career goals', question: 'Where do you want your career to be in 1–3 years?', kind: 'multiline', mandatory: false, sensitive: false },

  // PROJECTS
  { id: 'projects', section: 'projects', title: 'Active projects', question: 'What projects or side ventures are you working on right now?', kind: 'list', mandatory: false, sensitive: false, placeholder: 'Add a project' },
  { id: 'business', section: 'projects', title: 'Business', question: 'Do you run a business or freelance? Tell me briefly.', kind: 'multiline', mandatory: false, sensitive: false },

  // ROUTINE
  { id: 'work_hours', section: 'routine', title: 'Working hours', question: 'When do you usually start and finish work?', kind: 'timeRange', mandatory: true, sensitive: false },
  { id: 'wake_time', section: 'routine', title: 'Wake-up time', question: 'What time do you usually wake up?', kind: 'time', mandatory: false, sensitive: false },
  { id: 'routine_notes', section: 'routine', title: 'Typical day', question: 'Walk me through a typical day in a few lines.', kind: 'multiline', mandatory: false, sensitive: false },

  // HEALTH
  { id: 'health_conditions', section: 'health', title: 'Health notes', question: 'Any health conditions or allergies I should keep in mind?', hint: 'Private. Encrypted on your device.', kind: 'multiline', mandatory: false, sensitive: true, suggestions: ['None', 'Diabetes', 'Blood pressure', 'Asthma', 'Thyroid', 'Allergies'] },
  { id: 'fitness', section: 'health', title: 'Fitness', question: 'How do you stay active?', kind: 'text', mandatory: false, sensitive: false, suggestions: ['Walking', 'Gym', 'Yoga', 'Running', 'Cycling', 'Not active right now'] },

  // MONEY
  { id: 'income_range', section: 'money', title: 'Income range', question: 'Roughly what range is your monthly income in?', hint: 'Private. Encrypted on your device. Skip if you prefer.', kind: 'text', mandatory: false, sensitive: true, suggestions: ['Under ₹20,000', '₹20,000–50,000', '₹50,000–1,00,000', 'Above ₹1,00,000', 'Prefer not to say'] },
  { id: 'money_goals', section: 'money', title: 'Money goals', question: 'Any savings or money goals you are working towards?', kind: 'multiline', mandatory: false, sensitive: true },

  // GOALS
  { id: 'goals_short', section: 'goals', title: 'Goals this year', question: 'What do you want to achieve in the next 12 months?', kind: 'multiline', mandatory: true, sensitive: false },
  { id: 'goals_long', section: 'goals', title: 'Long-term dream', question: 'What does a fulfilling life look like for you in 5–10 years?', kind: 'multiline', mandatory: true, sensitive: false },
  { id: 'challenges', section: 'goals', title: 'Biggest challenge', question: 'What is weighing on you the most right now?', kind: 'multiline', mandatory: false, sensitive: false },

  // PREFERENCES
  { id: 'comm_style', section: 'preferences', title: 'Advice style', question: 'How should I talk to you?', kind: 'choice', mandatory: true, sensitive: false, options: ['Short and direct', 'Warm and detailed', 'Motivating', 'Calm and gentle'] },
  { id: 'reminder_style', section: 'preferences', title: 'Reminders', question: 'How would you like reminders?', kind: 'choice', mandatory: false, sensitive: false, options: ['Gentle', 'Firm', 'Only important ones'] },
  { id: 'interests', section: 'preferences', title: 'Interests', question: 'What do you enjoy reading, watching or doing for fun?', kind: 'list', mandatory: false, sensitive: false, placeholder: 'Add an interest', suggestions: ['Reading', 'Music', 'Movies', 'Cricket', 'Football', 'Travel', 'Cooking', 'Photography', 'Gaming', 'Yoga', 'Dance', 'Volunteering'] },
  { id: 'dislikes', section: 'preferences', title: 'Things to avoid', question: 'Anything you do not want me to do or suggest?', kind: 'multiline', mandatory: false, sensitive: false },

  // NOW
  { id: 'current_focus', section: 'now', title: 'Focus right now', question: 'What is the single most important thing in your life this month?', kind: 'multiline', mandatory: true, sensitive: false },
  { id: 'anything_else', section: 'now', title: 'Anything else', question: 'Is there anything else you want me to always remember about you?', kind: 'multiline', mandatory: false, sensitive: false },
];

export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<string, ItemDef>;
export const MANDATORY_IDS = ITEMS.filter((i) => i.mandatory).map((i) => i.id);
