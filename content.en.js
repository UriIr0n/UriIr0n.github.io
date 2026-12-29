/* התוכן באנגלית, באותו סדר ומבנה כמו content.js. מה שמשתנה שם משתנה גם כאן. */
const DATA_EN = {
  name: 'Uri Iron',
  title: 'Data & AI Automation Analyst',
  lead: 'I build agents, automations and dashboards, and decide what the code does, what the model does and what stays with a person.',
  dash: [
    P('Recruiting at a glance', 'How many positions are open, what opened and closed, and which one to handle first. Updated twice a month.', ['Power BI', 'Power Query', 'DAX'], { id: 'recruit', k: '2', kl: 'updates a month' }),
    P('Absences by department', 'Each manager sees their own department compared with the whole organisation, and only what they are allowed to see.', ['Power BI', 'DAX'], { id: 'hogwarts', k: '25', kl: 'departments use it' }),
    P('Registration status: period comparison', 'A report that took four hours a week by hand now updates itself.', ['Power BI', 'Python'], { id: 'claude', k: '4 h', kl: 'saved a week' }),
    P('Senior staff breakdown', 'An organisation tree you can open branch by branch: positions, gaps and how the budget changed.', ['Power BI', 'DAX'], { id: 'nasa', k: '60+', kl: 'calculated measures' }),
    P('Employee profile', 'Age, seniority and gender on one screen. Click one chart and the others filter with it.', ['Power BI', 'DAX'], { id: 'olympic', k: '3', kl: 'traits on one screen' }),
    P('Publication output', 'Five years of publications by institution, faculty and department, with journal ranking.', ['Power BI', 'DAX'], { id: 'pubs', when: 'In use' }),
    P('Research budgets', 'Budget and number of studies by year, faculty and funder.', ['Power BI'], { id: 'research', when: 'In use' })
  ],
  proj: [
    P('A chatbot that answers from procedures', 'Answers employees only from approved sources. When there is no answer, it sends them to a person. Tested on 44 cases, including attempts to make it invent an answer or obey misleading instructions.', ['Agents & LLM', 'Python', 'Security'], { when: 'In pilot' }),
    P('The librarian: points you to the right tool', 'An employee writes what they need and the agent points to a tool, guide or procedure. Built by a team of three.', ['Agents & LLM', 'Security'], { when: 'In progress' }),
    P('Research grant call screening', 'Checks each grant call against the profiles of 595 researchers, and produces a screening report and an executive summary. Checking proposals against fund rules is still in development.', ['Agents & LLM', 'Python'], { when: 'In use' }),
    P('An agent that checks supplier prices', 'Compares every catalogue item with the market price and flags gaps and duplicates.', ['Agents & LLM', 'Python'], { when: 'In progress' })
  ],
  brain: [
    P('The brain: rules and memory', 'Layers of instructions and memory, so Claude knows the project, my preferences and past decisions without being told again.', ['Agents & LLM'], { when: 'Used daily' }),
    P('Learns from mistakes', 'Every mistake is written down with the habit that prevents it. A mistake that repeats becomes a rule.', ['Agents & LLM'], { when: 'Used daily' }),
    P('Ready instructions for repeat work', 'Work that repeats, such as research, resumes, reviews or summaries, is written once as a skill and done that way from then on.', ['Agents & LLM'], { when: 'Used daily' }),
    P('Automatic gatekeepers', 'They block code saved from the wrong account, and data files about to enter it.', ['Security', 'Automation'], { when: 'Used daily' }),
    P('Helper agents and review', 'Large jobs are split between several agents, each with a model that fits the task, and checked before delivery.', ['Agents & LLM', 'Security'], { when: 'Used daily' }),
    P('Upkeep and backup', 'Daily backup and a weekly report on old tools and notes. Nothing is deleted without approval.', ['Automation', 'Python'], { when: 'Used daily' }),
    P('expert-framing', 'An add-on that makes Claude choose a professional angle before answering. Published with a blind test.', ['Agents & LLM'], { when: 'Open to all', href: 'https://github.com/UriIr0n/expert-framing' }),
    P('passdown', 'Saves what happened in a conversation, so the next one picks up at the same point.', ['Agents & LLM'], { when: 'Open to all', href: 'https://github.com/UriIr0n/claude-skills-shared' })
  ],
  tools: [
    P('A report that updates from email', 'A scheduled task picks up a weekly report from email and updates the dashboard. Four hours less manual work a week.', ['Python', 'Automation'], { when: 'In use' }),
    P('Yearly events board', 'Replaced an Excel file: a calendar, preparation reminders and a plan file you can send.', ['Apps'], { when: 'In use' }),
    P('Refer a friend', 'Puts referrals from email into a tracking table and opens a draft reply.', ['Python', 'Automation'], { when: 'In use' }),
    P('Systems map', 'A card for each system: what it does, for whom, where it lives and how to run it.', ['Apps'], { when: 'In use' }),
    P('Fixing digital forms', 'A department sends a PDF form that gets stuck, and receives a working form with a guide.', ['Python'], { when: 'On request' }),
    P('Updating who reviews whom', 'Splits the list by department, drafts the emails, merges the replies and checks for errors.', ['Excel', 'Automation'], { when: 'On request' }),
    P('Clearing pension fund debts', 'Finds debts that were already settled and marks them, so nobody handles them again.', ['Python'], { when: 'On request' }),
    P('Industry readiness survey', 'An anonymous questionnaire for graduates and a password-protected findings dashboard.', ['Apps'], { when: 'Finished' }),
    P('Employee training system', 'Course catalogue, sign-up with limited seats, attendance and feedback. Runs on invented data.', ['Apps'], { when: 'Prototype' }),
    P('App for safety inspections', 'Works offline, syncs between phones and produces a PDF report. Built for a client.', ['Apps'], { when: 'For a client' })
  ],
  ctrl: [
    P('Attendance control', 'Takes the report of attendance corrections and produces a monthly file of exceptions.', ['Excel', 'Automation'], { when: 'In use' }),
    P('Lecturer report control', 'Compares travel reports with the teaching schedule and flags exceptions.', ['Excel', 'Automation'], { when: 'In use' }),
    P('Weekly payroll comparison', 'Updates the working file from the new report and marks what changed.', ['Excel', 'Automation'], { when: 'In use' }),
    P('Lecturer travel refunds', 'Calculates every quarter who is eligible for a refund and how much.', ['Excel'], { when: 'In use' }),
    P('Matching claims to payments', 'Cross-checks reserve duty claims against what was paid. The AI only sees masked data.', ['Python', 'Security'], { when: 'In use' }),
    P('Study subsidy control', 'Checks payments against limits, from a file with hundreds of sheets.', ['Python', 'Excel'], { when: 'On request' }),
    P('Irregular positions tracking', 'Finds duplicate positions and job percentages that do not match the position.', ['Excel'], { when: 'In use' })
  ],
  apps: [
    P('Regesh: day centre management', 'Instructors log activity from their phone and the manager sees reports.', ['Apps', 'Python'], { when: 'Personal' }),
    P('Automation that proposes its own fix', 'When something breaks, an agent prepares a fix and waits for approval.', ['Agents & LLM', 'Automation'], { when: 'Personal' }),
    P('Agents for job search', 'They scan openings, check the fit and review the resume. A person does the applying.', ['Agents & LLM', 'Automation'], { when: 'Personal' }),
    P('An agent that builds its own tools', 'Writes a missing tool, tests it in an isolated space and waits for approval.', ['Agents & LLM', 'Python'], { when: 'Prototype' }),
    P('Trending projects radar', 'Every morning it collects popular GitHub projects, compares them with my profile and suggests what to adopt. Adopting waits for approval.', ['Agents & LLM', 'Automation'], { when: 'Personal' }),
    P('Memory for a WhatsApp assistant (Muse)', 'A private repository from which Meta\'s assistant reads my background and working rules.', ['Agents & LLM'], { when: 'Personal' }),
    P('Training radar', 'Checks automatically for new courses and certificates and sends a summary.', ['Automation'], { when: 'Personal' })
  ],
  exp: [
    P('Data & AI Automation Analyst', 'Ariel University. Dashboards, automations, a chatbot, presentations to management and daily work with the HR system.', ['Power BI', 'Python', 'Agents & LLM'], { when: 'December 2025 to today' }),
    P('Research assistant, Data Science department', 'Language processing project on education data: text processing, features and model evaluation.', ['Python', 'ML'], { when: '2025' }),
    P('Sales team lead, Danny Bowman', 'Led a team at an academic study website.', ['Management'], { when: 'August 2023 to December 2025' })
  ],
  edu: [
    P('B.Sc. Industrial Engineering and Management', 'Ariel University. Grade average 87, 100 in Python.', ['Python', 'SQL'], { when: '2022 to 2026' }),
    P('Outstanding data analysis project', 'Analysis of train accidents in the United States to suggest ways to reduce them.', ['Python', 'ML'], { href: 'https://github.com/UriIr0n/Railroad-Accident' }),
    P('Extended high-school computer studies', 'Five units of programming and five units of web development.', [], { isNew: 1 })
  ],
  cert: [
    P('AI Agent Fundamentals', 'Databricks, December 2026', ['Agents & LLM'], { href: 'https://credentials.databricks.com/c5d5041c-4063-4a87-8823-b6a396b6fbdc' }),
    P('Generative AI Fundamentals', 'Databricks, November 2026', ['Agents & LLM'], { href: 'https://credentials.databricks.com/d8f1cb54-2351-4e04-92b8-5b06d7be6256' }),
    P('Power BI Desktop for Business Intelligence', 'Udemy, 17 hours, July 2026', ['Power BI'], { href: 'https://ude.my/UC-8b603235-0269-4ea1-9c17-48559e9aafaf' }),
    P('Machine Learning with Python: Foundations', 'LinkedIn Learning, May 2025', ['Python', 'ML'])
  ],
  skills: [
    ['BI and data', 'Power BI, DAX, Power Query, Data modelling, RLS, Power BI Service, Microsoft Fabric, SQL, Excel and Power Pivot'],
    ['Automation', 'Python, pandas, Task Scheduler, Power Automate, Apps Script, GitHub Actions, PythonAnywhere'],
    ['AI and agents', 'RAG, Evals, Prompt injection defence, Claude Code, MCP, Gemini, NotebookLM'],
    ['Apps', 'React, FastAPI, Supabase, Cloudflare Workers, PWA'],
    ['Machine learning', 'scikit-learn, NumPy, SciPy, OpenCV, Matplotlib, Seaborn, C#'],
    ['With people', 'Gathering requirements from managers, Presenting to management, User training, PowerPoint and Word'],
    ['Languages', 'Hebrew (native), English (high level)']
  ],
  contact: [
    ['uriiron20@gmail.com', 'mailto:uriiron20@gmail.com'], ['052-624-6347', 'tel:0526246347'],
    ['LinkedIn', 'https://www.linkedin.com/in/uri-iron/'], ['GitHub', 'https://github.com/UriIr0n'],
    ['CV', 'cv/']
  ]
};
