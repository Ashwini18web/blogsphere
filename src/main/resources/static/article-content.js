/* =====================================================================
   BlogSphere article-content.js  (loaded only by blog-details.html)
   The body of every sample article, keyed by article id.
   Each block is  [type, ...values]:
     ['p', text]            paragraph          ['h', text]       section heading (feeds the table of contents)
     ['list', [items]]      bullet list        ['quote', text]   quote
     ['tip', text]          highlighted note   ['code', lang, code]  code block
   In the backend stage this text will come from MySQL instead.
   ===================================================================== */
const ARTICLE_CONTENT = {
1: [
 ['p', "An AI agent is software that is given a goal, decides which steps to take, uses tools to carry them out and checks its own results. A chatbot answers a question; an agent finishes a task."],
 ['h', "What makes an agent different"],
 ['p', "Three parts work together: a language model that plans, a set of tools such as search, a database or an email client, and a loop that feeds every result back to the model. The loop turns one answer into a multi-step workflow."],
 ['h', "Where agents fit in real software"],
 ['p', "Agents work best on tasks that are repetitive, easy to check and low risk if something goes wrong: sorting support tickets, drafting a report from several sources, or checking pull requests against a style guide."],
 ['h', "Risks to plan for"],
 ['list', ["Agents can repeat a mistake or call the wrong tool.", "They can follow instructions hidden inside the content they read.", "Limit what each tool is allowed to do and log every step.", "Keep a human approval step before anything irreversible."]],
 ['tip', "Start with one narrow task, measure how often the agent succeeds, and expand only when the numbers justify it."]
],
2: [
 ['p', "Choosing a backend is less about which technology is better and more about which one fits your team, your workload and your hiring plans."],
 ['h', "Performance and scaling"],
 ['p', "Node.js handles many simultaneous connections efficiently thanks to its event loop, which suits chat, streaming and lightweight APIs. Spring Boot runs on the JVM. It starts slower but is strong for CPU-heavy work and long-running services."],
 ['h', "Ecosystem and hiring"],
 ['p', "Spring Boot offers mature libraries for security, data access and enterprise integration, and large companies hire for it steadily. Node.js has the biggest package ecosystem and lets one language run on both frontend and backend."],
 ['h', "What a Spring Boot endpoint looks like"],
 ['code', 'java', `@RestController
@RequestMapping("/api/posts")
public class PostController {

    @GetMapping
    public List<Post> list() {
        return postService.findAll();
    }
}`],
 ['h', "How to choose"],
 ['list', ["Pick Spring Boot for large, long-lived business systems and strong typing.", "Pick Node.js for real-time features and fast prototypes with a JavaScript team.", "Pick what your team can maintain confidently for the next three years."]],
 ['tip', "Both are good choices. A well-designed API matters more than the framework behind it."]
],
3: [
 ['p', "Most study plans fail because they are too ambitious. A routine that survives a bad week is worth more than a perfect plan you abandon."],
 ['h', "Start smaller than you think"],
 ['p', "Begin with one 25-minute session a day at the same time. Short sessions lower the effort to start, and starting is the hardest part. Add a second session only after two stable weeks."],
 ['h', "Attach study to a cue"],
 ['p', "Link the session to something that already happens: after dinner, after the evening tea, or right after the last class. A fixed cue removes the daily decision of when to study."],
 ['h', "Review every week"],
 ['p', "Spend ten minutes each Sunday checking what you finished and what slipped. Adjust the plan instead of blaming yourself."],
 ['quote', "Consistency beats intensity when the goal is a whole semester."]
],
4: [
 ['p', "Quantum computers are often described as magic. They are not. They are machines that use the rules of very small particles to solve certain problems faster."],
 ['h', "Qubits and superposition"],
 ['p', "A normal bit is either 0 or 1. A qubit can be in a blend of both until it is measured. With many qubits, a quantum computer can explore many possibilities at once, but reading out the answer is the tricky part."],
 ['h', "Why your laptop is safe"],
 ['p', "Quantum computers are fragile, need extreme cooling and are poor at everyday tasks like browsing or editing documents. They are built for specific problems, not to replace ordinary computers."],
 ['h', "Where they could help"],
 ['list', ["Simulating molecules for new medicines and materials", "Certain optimisation and search problems", "Breaking some current encryption, which is why new security methods are being developed"]]
],
5: [
 ['p', "One founder spent a year planning a product nobody asked for. Three weeks of small experiments then taught more than the whole year."],
 ['h', "Run small experiments"],
 ['p', "Before building anything, test the idea cheaply: a landing page, a short survey or a hand-made prototype. A cheap test that fails costs days, not months."],
 ['h', "Measure one thing"],
 ['p', "Decide in advance what result means yes, for example twenty people leaving their email. Without a clear measure, every outcome can be explained as success."],
 ['h', "Fail cheaply and write it down"],
 ['p', "Share what you learned with your team or customers. Failing fast only works if each failure teaches something you record."],
 ['tip', "Speed is not about rushing. It is about shortening the time between an idea and real feedback."]
],
6: [
 ['p', "An index fund holds a small piece of many companies at once, so you own the market instead of betting on a single business."],
 ['h', "What an index fund is"],
 ['p', "It follows a list of companies, such as a large-company index, and buys all of them in the same proportion. You get wide diversification with one purchase."],
 ['h', "Why costs matter"],
 ['p', "Every fund charges a yearly fee. A small difference, such as 0.2 percent compared with 1.5 percent, adds up over twenty years because it reduces your return every single year."],
 ['h', "Starting small"],
 ['list', ["Decide an amount you can invest regularly without stress.", "Keep an emergency fund before investing.", "Invest on a schedule instead of waiting for the perfect moment.", "Compare fees and read the fund documents before buying."]],
 ['tip', "This is general education, not financial advice. Rules, fees and taxes vary, so check current details before investing."]
],
7: [
 ['p', "You do not need a gym or an hour. Ten focused minutes done daily beat a long workout that happens once a month."],
 ['h', "A simple ten-minute circuit"],
 ['list', ["Jumping jacks, 1 minute (warm-up)", "Bodyweight squats, 2 minutes", "Push-ups or knee push-ups, 2 minutes", "Plank, 1 minute", "Lunges, 2 minutes", "Stretching, 2 minutes"]],
 ['h', "Make it stick"],
 ['p', "Do it at the same time every day, such as right after waking up or between classes. Keep your shoes or mat where you can see them, and track your streak on a calendar."],
 ['tip', "Stop if you feel pain, and talk to a doctor before starting if you have a health condition."]
],
8: [
 ['p', "Seven slow days in the Himachal mountains cost less than most people expect, as long as you plan the route and travel off-peak."],
 ['h', "A seven-day outline"],
 ['list', ["Day 1-2: Arrive and settle in a quiet village, short walks only", "Day 3: A half-day trek to a nearby viewpoint", "Day 4: Local market, food and a rest day", "Day 5-6: A longer trail with a guide", "Day 7: Slow return with a stop at a tea stall"]],
 ['h', "Mistakes to avoid"],
 ['p', "Packing too much, planning every hour and ignoring altitude. Keep buffer days, carry water and a rain layer, and check road and weather updates before each drive."],
 ['h', "Money tips"],
 ['p', "Stay in homestays, travel by shared taxi or bus, and eat local meals. Prices change with the season, so confirm current rates before you book."]
],
9: [
 ['p', "A cluttered desk is a quiet drain on attention. One student cut her study space down to the basics and noticed the difference within a week."],
 ['h', "Clear the desk"],
 ['p', "Keep only what you use daily: laptop, notebook, pen and water. Everything else goes in a drawer or another room."],
 ['h', "Shorten the to-do list"],
 ['p', "Write three tasks for the day, not fifteen. Finishing three feels better than half-finishing ten."],
 ['h', "Cut the apps"],
 ['p', "Delete apps you open out of habit. Move social media off the home screen, or log out after each use so opening it takes effort."],
 ['quote', "Minimalism is not owning less for its own sake. It is making room for what matters."]
],
10: [
 ['p', "Tech interviews feel random, but they follow a pattern: fundamentals, a few problems, and questions about your own projects."],
 ['h', "What to study"],
 ['list', ["Data structures: arrays, lists, maps, stacks, queues and trees", "Core language concepts, such as OOP and collections in Java", "SQL basics and how a REST API works", "A handful of common patterns, practised on easy to medium problems"]],
 ['h', "What to build"],
 ['p', "One or two finished projects you understand end to end are better than many half-built ones. Deploy them, write a clear README and be ready to explain every design choice."],
 ['h', "How to explain a project"],
 ['p', "Use a simple structure: the problem, your solution, the hardest bug you fixed and what you would improve next. Specific details show the work is yours."],
 ['tip', "Practise out loud. Explaining clearly is a skill that only improves with repetition."]
],
11: [
 ['p', "Search results now often include AI-written summaries. That changes how people find content, but good writing still decides who gets cited and clicked."],
 ['h', "What still works"],
 ['list', ["Answer a real question clearly in the first paragraph", "Use descriptive headings and short paragraphs", "Show real experience, examples and sources", "Keep pages fast and easy to read on a phone"]],
 ['h', "What is fading"],
 ['p', "Keyword stuffing, thin pages written only for search engines and copied content no longer help. Summaries reward pages that answer directly and add something original."],
 ['h', "Write for people and machines"],
 ['p', "Structure your article with clear headings and facts that are easy to quote, then add your own view and examples that a summary cannot replace."]
],
12: [
 ['p', "Cutting sleep to study more usually backfires. Sleep is when the brain sorts what you learned into long-term memory."],
 ['h', "What sleep does for learning"],
 ['p', "During sleep the brain strengthens new memories and clears out the day's clutter. After a poor night, attention, mood and recall all drop, even if you feel fine."],
 ['h', "Build a better night"],
 ['list', ["Keep the same sleep and wake time, even on weekends", "Stop screens 30 to 60 minutes before bed", "Keep the room dark, cool and quiet", "Avoid caffeine late in the afternoon"]],
 ['tip', "Most adults need around seven to nine hours. If sleep problems continue, speak to a doctor."]
],
13: [
 ['p', "For years the answer to every computing problem was to send the data to a big data centre. Edge computing flips that by processing data close to where it is created."],
 ['h', "What edge computing means"],
 ['p', "Instead of sending every camera frame or sensor reading across the internet, a small computer near the device filters and processes it first. Only the useful results travel onward."],
 ['h', "Why it matters"],
 ['list', ["Lower delay, because data travels a shorter distance", "Less internet bandwidth used", "Better privacy, since raw data can stay on site", "Devices keep working during network problems"]],
 ['h', "Where you see it"],
 ['p', "Smart cameras, factory sensors, self-checkout machines and vehicles all rely on processing near the source. Cloud and edge work together: the edge reacts quickly, and the cloud stores and analyses the bigger picture."]
],
14: [
 ['p', "Procrastination is rarely about laziness. It is about the cost of starting. The two-minute rule lowers that cost to almost nothing."],
 ['h', "How the rule works"],
 ['p', "Pick any task you keep avoiding and commit to doing only two minutes of it. Open the document, write one sentence, put on your shoes. You are allowed to stop after two minutes."],
 ['h', "Why it works"],
 ['p', "Starting removes the fear. Most of the time you keep going, and even when you stop, you have kept the habit alive."],
 ['h', "Make it your own"],
 ['list', ["Study: read one page", "Writing: draft one paragraph", "Exercise: do one set", "Cleaning: tidy one surface"]],
 ['quote', "A small start today beats a perfect plan for tomorrow."]
],
15: [
 ['p', "Headlines are designed to be shared quickly. Reading a story critically takes a few extra seconds and protects you from being misled."],
 ['h', "Five questions to ask"],
 ['list', ["Who published this, and do they have a track record?", "What evidence supports the main claim?", "Is the headline supported by the article itself?", "Are other credible sources reporting the same thing?", "What is missing, and who might disagree?"]],
 ['h', "Check before you share"],
 ['p', "Look at the date, because old stories often resurface as new ones. Search the key claim to see whether reliable outlets confirm it. If a story makes you very angry or very excited, pause, because strong emotion is a common tactic."],
 ['tip', "You do not need to be an expert. Slowing down is the most powerful habit."]
],
16: [
 ['p', "Clean code is not about clever tricks. It is about writing code that the next person, often you in six months, can read quickly and change safely."],
 ['h', "Name things well"],
 ['p', "A variable called d tells nobody anything, while daysSinceLastLogin explains itself. Good names remove the need for most comments."],
 ['h', "Keep methods small"],
 ['p', "A method should do one thing. If you need the word 'and' to describe it, split it."],
 ['code', 'java', `// Hard to read
double c(double p, int q) { return p * q * 1.18; }

// Easy to read
double calculateTotalWithTax(double unitPrice, int quantity) {
    double taxRate = 0.18;
    return unitPrice * quantity * (1 + taxRate);
}`],
 ['h', "More habits worth building"],
 ['list', ["Handle errors openly instead of ignoring them", "Avoid copy-pasted code and extract a method instead", "Write a small test for every important rule", "Read your own code before asking for a review"]]
],
17: [
 ['p', "Recruiters often spend only a few seconds on a first look. A clear one-page resume makes those seconds count."],
 ['h', "Lead with results"],
 ['p', "Replace 'worked on a project' with what you built and what it achieved: 'Built a REST API with Spring Boot and MySQL that supports user login and article search.' Specific lines stand out."],
 ['h', "Keep the structure simple"],
 ['list', ["Name and contact details, with a GitHub or portfolio link", "A short summary of two lines", "Skills, grouped by type", "Projects and internships, newest first", "Education"]],
 ['h', "Tailor and check"],
 ['p', "Adjust your skills and project order for each role, and match keywords from the job description honestly. Use one clean font, avoid photos and tables, and save as a PDF. Ask a friend to proofread it."]
],
18: [
 ['p', "Long study sessions on a screen can leave eyes dry and tired. A few small habits make a real difference."],
 ['h', "The 20-20-20 habit"],
 ['p', "Every 20 minutes, look at something about 20 feet (six metres) away for 20 seconds. This relaxes the focusing muscles of the eye."],
 ['h', "Set up your space"],
 ['list', ["Place the screen about an arm's length away, slightly below eye level", "Use soft, even lighting and avoid glare from windows", "Increase text size instead of leaning forward", "Blink often and keep water nearby"]],
 ['tip', "This is general advice, not medical advice. If you have pain, blurred vision or headaches that continue, see an eye doctor."]
]
};
