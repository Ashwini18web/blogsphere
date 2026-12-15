/* =====================================================================
   BlogSphere article-content.js  (loaded only by blog-details.html)
   The full text of every sample article, keyed by article id.
   Each block is  [type, ...values]:
     ['p', text]               paragraph            ['h', text]          section heading (feeds the table of contents)
     ['list', [items]]         bullet list          ['ol', [items]]      numbered steps
     ['quote', text]           quote                ['tip', text]        highlighted note
     ['code', lang, code]      code block           ['takeaways', [items]]  "Key takeaways" box
   In the backend stage this text will come from MySQL instead.
   ===================================================================== */
const ARTICLE_CONTENT = {
1: [
 ['p', "An AI agent is software that is given a goal, decides which steps to take, uses tools to carry them out and checks its own results. A chatbot answers a question; an agent finishes a task, such as booking a meeting, fixing a failing test or preparing a weekly report."],
 ['p', "The idea is not new, but language models made it practical. A model can now read a messy request, break it into steps and write the instructions that other software understands."],
 ['h', "What makes an agent different"],
 ['p', "Three parts work together. A language model does the planning. A set of tools, such as web search, a database, a calendar or an email client, does the acting. A loop feeds every result back to the model so it can decide what to do next. The loop is what turns a single answer into a multi-step workflow."],
 ['ol', ["The user gives a goal, for example: summarise this week's support tickets.", "The model decides which tool to call first.", "The tool runs and returns a result.", "The model reads the result and chooses the next step.", "The loop stops when the goal is met or a safety limit is reached."]],
 ['h', "Where agents fit in real software"],
 ['p', "Agents work best on tasks that are repetitive, easy to check and low risk if something goes wrong. Good examples are sorting support tickets, drafting a report from several sources, checking pull requests against a style guide, or answering questions over company documents."],
 ['p', "They are a poor fit for decisions that need accountability, such as approving payments or giving medical advice, unless a human reviews each result."],
 ['h', "What developers should learn"],
 ['list', ["How to describe tools clearly so the model uses them correctly", "How to limit permissions, so each tool can do only what it must", "How to log every step so failures can be debugged", "How to evaluate results with a fixed set of test tasks"]],
 ['h', "Risks to plan for"],
 ['p', "Agents can repeat a mistake many times very quickly, call the wrong tool, or follow instructions hidden inside a web page or document they read. This last problem is called prompt injection, and it is one of the main security concerns for agent systems."],
 ['tip', "Start with one narrow task, measure how often the agent succeeds, and expand only when the numbers justify it."],
 ['takeaways', ["An agent plans, uses tools and checks its own work in a loop.", "Choose tasks that are repetitive, verifiable and low risk.", "Limit permissions, log every step and keep human approval for irreversible actions."]]
],
2: [
 ['p', "Choosing a backend is less about which technology is better and more about which one fits your team, your workload and your hiring plans. Both Spring Boot and Node.js power large production systems, so the real question is what you are building and who will maintain it."],
 ['h', "Performance and scaling"],
 ['p', "Node.js handles many simultaneous connections efficiently thanks to its event loop, which suits chat, notifications, streaming and lightweight APIs. Spring Boot runs on the JVM. It starts slower and uses more memory, but it is strong for CPU-heavy work, long-running services and systems with many background jobs."],
 ['p', "In practice, database design, caching and network calls decide speed far more than the language. A badly indexed query will slow down either stack."],
 ['h', "Ecosystem and hiring"],
 ['p', "Spring Boot offers mature libraries for security, data access, validation, scheduling and enterprise integration, and large companies hire for it steadily, especially in banking and insurance. Node.js has the biggest package ecosystem and lets one language run on both frontend and backend, which helps small teams move quickly."],
 ['h', "What a Spring Boot endpoint looks like"],
 ['p', "A controller exposes an endpoint, a service holds the business rules and a repository talks to the database. This layered structure keeps large projects readable."],
 ['code', 'java', `@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public List<Post> list() {
        return postService.findAll();
    }
}`],
 ['h', "Learning curve"],
 ['p', "Node.js is quicker to start: a working API takes a few lines. Spring Boot asks you to learn more concepts, such as dependency injection and annotations, but the structure it enforces makes large codebases easier to keep consistent."],
 ['h', "How to choose"],
 ['list', ["Pick Spring Boot for large, long-lived business systems and strong typing.", "Pick Node.js for real-time features and fast prototypes with a JavaScript team.", "Pick what your team can maintain confidently for the next three years."]],
 ['tip', "Both are good choices. A well-designed API matters more than the framework behind it."],
 ['takeaways', ["Speed depends more on your database and design than on the framework.", "Spring Boot suits large business systems; Node.js suits real-time and quick builds.", "Choose the stack your team can maintain with confidence."]]
],
3: [
 ['p', "Most study plans fail because they are too ambitious. A routine that survives a bad week is worth more than a perfect plan you abandon after three days."],
 ['h', "Start smaller than you think"],
 ['p', "Begin with one 25-minute session a day at the same time. Short sessions lower the effort needed to start, and starting is the hardest part. Add a second session only after two stable weeks, not because you feel motivated on a good day."],
 ['h', "Attach study to a cue"],
 ['p', "Link the session to something that already happens: after dinner, after the evening tea, or right after the last class. A fixed cue removes the daily decision of when to study, and decisions are what drain willpower."],
 ['h', "Make each session specific"],
 ['p', "Do not write 'study chemistry'. Write 'finish the questions at the end of chapter 4'. A clear target tells you exactly when you are done, which makes it easier to begin."],
 ['ol', ["Choose one subject and one small target.", "Remove your phone from the desk.", "Work for 25 minutes.", "Take a 5-minute break away from the screen.", "Write one line about what you finished."]],
 ['h', "Review every week"],
 ['p', "Spend ten minutes each Sunday checking what you finished and what slipped. Adjust the plan instead of blaming yourself. If you missed three days in a row, shrink the plan until it feels easy again, then grow it slowly."],
 ['h', "Protect the routine"],
 ['p', "Sleep, short walks and regular meals matter more than another late-night session. A tired brain learns slowly, so rest is part of the plan."],
 ['quote', "Consistency beats intensity when the goal is a whole semester."],
 ['takeaways', ["Start with one 25-minute session and grow slowly.", "Tie study to a daily cue and give every session a clear target.", "Review weekly and shrink the plan when life gets busy."]]
],
4: [
 ['p', "Quantum computers are often described as magic. They are not. They are machines that use the rules of very small particles to solve certain problems faster than ordinary computers can."],
 ['h', "Qubits and superposition"],
 ['p', "A normal bit is either 0 or 1. A qubit can be in a blend of both until it is measured. With many qubits, a quantum computer can work with many possibilities at once, but reading out the answer is the tricky part, because measuring a qubit collapses it to a single value."],
 ['h', "Entanglement in one sentence"],
 ['p', "Two qubits can be linked so that the state of one is connected to the state of the other, however far apart they are. Quantum algorithms use this link to cancel wrong answers and strengthen right ones."],
 ['h', "Why your laptop is safe"],
 ['p', "Quantum computers are fragile, need extreme cooling and make errors easily. They are poor at everyday tasks like browsing or editing documents. They are built for specific problems, not to replace ordinary computers."],
 ['h', "Where they could help"],
 ['list', ["Simulating molecules for new medicines and materials", "Certain optimisation and search problems", "Breaking some current encryption, which is why new security methods are being developed"]],
 ['h', "What is still hard"],
 ['p', "The biggest challenge is error correction. Qubits lose their state quickly, so researchers combine many physical qubits to make one reliable one. Useful large-scale machines are still being developed, and timelines are uncertain."],
 ['takeaways', ["Qubits can hold a blend of 0 and 1 until measured.", "Quantum computers solve specific problems; they will not replace laptops.", "Error correction is the main obstacle to large, useful machines."]]
],
5: [
 ['p', "One founder spent a year planning a product nobody asked for. Three weeks of small experiments then taught more than the whole year. The lesson is not to move recklessly. It is to learn as cheaply and quickly as possible."],
 ['h', "Run small experiments"],
 ['p', "Before building anything, test the idea cheaply: a landing page, a short survey or a hand-made prototype. A cheap test that fails costs days, not months, and it tells you what to change."],
 ['h', "Measure one thing"],
 ['p', "Decide in advance what result means yes, for example twenty people leaving their email address. Without a clear measure, every outcome can be explained as success and nothing is learned."],
 ['h', "A simple experiment template"],
 ['ol', ["Write the belief you want to test, in one sentence.", "Choose the smallest test that could prove it wrong.", "Set the success number before you start.", "Run it for a fixed, short time.", "Decide: continue, change or stop."]],
 ['h', "Fail cheaply and write it down"],
 ['p', "Share what you learned with your team or customers, and record it. Failing fast only works if each failure teaches something you can reuse, otherwise you simply repeat the same mistake faster."],
 ['h', "Know when to stop"],
 ['p', "Failing fast also means ending ideas early. If three honest experiments show no interest, stop and move your energy to the next idea. Staying with a weak idea is the most expensive mistake."],
 ['tip', "Speed is not about rushing. It is about shortening the time between an idea and real feedback."],
 ['takeaways', ["Test ideas cheaply before building them.", "Set one success measure before every experiment.", "Record what you learn and stop weak ideas early."]]
],
6: [
 ['p', "An index fund holds a small piece of many companies at once, so you own a slice of the whole market instead of betting on a single business. It is one of the simplest ways for a beginner to invest."],
 ['h', "What an index fund is"],
 ['p', "It follows a list of companies, such as a large-company index, and buys all of them in the same proportion as the index. You get wide diversification with one purchase, and nobody needs to pick winning stocks."],
 ['h', "Why costs matter"],
 ['p', "Every fund charges a yearly fee. A small difference, such as 0.2 percent compared with 1.5 percent, adds up over twenty years because it reduces your return every single year. Index funds are popular partly because they usually charge lower fees than funds managed by hand."],
 ['h', "Risks you should understand"],
 ['list', ["Values go up and down, and you can lose money in the short term.", "An index fund only spreads risk across the market, not away from it.", "Returns in the past do not guarantee returns in the future."]],
 ['h', "Starting small"],
 ['ol', ["Build an emergency fund first, so you never need to sell in a hurry.", "Decide an amount you can invest regularly without stress.", "Invest on a schedule instead of waiting for the perfect moment.", "Compare fees and read the fund documents before buying.", "Review once or twice a year, not every day."]],
 ['h', "Be patient"],
 ['p', "Investing works best over many years. Checking prices daily mostly creates stress and encourages poor decisions. A steady plan that you can stick with beats a clever plan that you abandon."],
 ['tip', "This is general education, not financial advice. Rules, fees and taxes vary, so check current details before investing."],
 ['takeaways', ["An index fund spreads your money across a whole market.", "Low fees make a big difference over decades.", "Invest regularly, stay patient and keep an emergency fund."]]
],
7: [
 ['p', "You do not need a gym or an hour. Ten focused minutes done daily beat a long workout that happens once a month. The goal is to make exercise so easy that skipping it feels harder than doing it."],
 ['h', "A simple ten-minute circuit"],
 ['ol', ["Jumping jacks, 1 minute (warm-up)", "Bodyweight squats, 2 minutes", "Push-ups or knee push-ups, 2 minutes", "Plank, 1 minute", "Lunges, 2 minutes", "Stretching, 2 minutes"]],
 ['p', "Move at a pace where you can still talk. If a move is too hard, shorten the time or use an easier version, and increase gradually."],
 ['h', "Make it stick"],
 ['p', "Do it at the same time every day, such as right after waking up or between classes. Keep your shoes or mat where you can see them, and track your streak on a calendar. Seeing an unbroken line of days is a surprisingly strong motivator."],
 ['h', "Progress without equipment"],
 ['list', ["Add 10 seconds to each exercise every week", "Slow down each repetition to make it harder", "Add a second circuit once the first feels easy", "Walk for 10 minutes after meals on rest days"]],
 ['h', "What to do on bad days"],
 ['p', "Do a two-minute version rather than nothing. Keeping the habit alive matters more than the size of any single workout."],
 ['tip', "Stop if you feel pain, and talk to a doctor before starting if you have a health condition."],
 ['takeaways', ["Ten minutes daily beats one long workout a month.", "Use a fixed time and a visible streak to build the habit.", "Scale the circuit up slowly and never skip entirely."]]
],
8: [
 ['p', "Seven slow days in the Himachal mountains cost less than most people expect, as long as you plan the route and travel off-peak. This outline favours quiet villages and short walks over a rushed list of famous places."],
 ['h', "A seven-day outline"],
 ['list', ["Day 1-2: Arrive and settle in a quiet village, short walks only", "Day 3: A half-day trek to a nearby viewpoint", "Day 4: Local market, food and a rest day", "Day 5-6: A longer trail with a local guide", "Day 7: Slow return with a stop at a tea stall"]],
 ['h', "When to go"],
 ['p', "Spring and early autumn usually bring clear skies and comfortable temperatures. Monsoon months can bring landslides and road closures, and winter brings snow that closes some routes. Check road and weather updates before every drive."],
 ['h', "Mistakes to avoid"],
 ['list', ["Packing too much. A small bag is easier on steep paths.", "Planning every hour. Keep buffer days for weather and rest.", "Ignoring altitude. Go up gradually and drink water.", "Travelling alone on long trails without telling anyone your plan."]],
 ['h', "What to pack"],
 ['p', "Layered clothing, a rain jacket, sturdy shoes, a power bank, a basic first-aid kit and a refillable water bottle cover most needs. Carry some cash, because card machines and networks can be unreliable in remote villages."],
 ['h', "Money tips"],
 ['p', "Stay in homestays, travel by shared taxi or bus, and eat local meals. Prices change with the season, so confirm current rates before you book."],
 ['takeaways', ["Slow travel in a few places beats rushing through many.", "Plan buffer days and check road and weather updates.", "Pack light, carry cash and respect local communities."]]
],
9: [
 ['p', "A cluttered desk is a quiet drain on attention. One student cut her study space down to the basics and noticed the difference within a week. Minimalism here is not a style. It is a way to remove small distractions."],
 ['h', "Clear the desk"],
 ['p', "Keep only what you use daily: laptop, notebook, pen and water. Everything else goes in a drawer or another room. A clear surface makes it obvious where to start."],
 ['h', "Shorten the to-do list"],
 ['p', "Write three tasks for the day, not fifteen. Finishing three feels better than half-finishing ten, and the feeling of progress builds momentum for the next day."],
 ['h', "Cut the apps"],
 ['p', "Delete apps you open out of habit. Move social media off the home screen, or log out after each use so opening it takes effort. Turn off all notifications that do not need a quick reply."],
 ['h', "A weekend reset"],
 ['ol', ["Take everything off your desk and wipe the surface.", "Put back only what you use every day.", "Sort the rest into keep, store and donate.", "Delete ten apps you have not used this month.", "Write next week's three most important tasks."]],
 ['h', "Keep it going"],
 ['p', "Spend two minutes each evening resetting your desk. Small daily resets are easier than large cleanups and keep the benefit."],
 ['quote', "Minimalism is not owning less for its own sake. It is making room for what matters."],
 ['takeaways', ["A clear desk makes it easier to start working.", "Three daily tasks beat a long list you never finish.", "Remove distracting apps and reset your space a little every day."]]
],
10: [
 ['p', "Tech interviews feel random, but they follow a pattern: fundamentals, a few problems, and questions about your own projects. Knowing the pattern lets you prepare with a plan instead of worry."],
 ['h', "What to study"],
 ['list', ["Data structures: arrays, lists, maps, stacks, queues and trees", "Core language concepts, such as OOP and collections in Java", "SQL basics and how a REST API works", "A handful of common patterns, practised on easy to medium problems"]],
 ['h', "What to build"],
 ['p', "One or two finished projects you understand end to end are better than many half-built ones. Deploy them, write a clear README and be ready to explain every design choice, including what you would change."],
 ['h', "How to explain a project"],
 ['ol', ["The problem: who needs this and why.", "Your solution: the main features in one minute.", "The design: how the parts connect.", "The hardest bug you fixed and how.", "What you would improve next."]],
 ['p', "Specific details prove the work is yours. Vague answers make interviewers suspect you copied a tutorial."],
 ['h', "A four-week plan"],
 ['list', ["Week 1: revise fundamentals and core language topics", "Week 2: practise easy and medium problems daily", "Week 3: polish projects and write the README", "Week 4: mock interviews and revision of weak topics"]],
 ['h', "On the day"],
 ['p', "Think aloud while solving problems. If you are stuck, explain what you tried. Interviewers are often more interested in how you reason than in a perfect answer, and asking a clarifying question is a good sign."],
 ['tip', "Practise out loud. Explaining clearly is a skill that only improves with repetition."],
 ['takeaways', ["Prepare fundamentals, a few problem patterns and your projects.", "Know your projects deeply: problems, bugs and trade-offs.", "Think aloud and ask questions during the interview."]]
],
11: [
 ['p', "Search results now often include AI-written summaries. That changes how people find content, but good writing still decides which pages get cited and clicked. The basics matter more, not less."],
 ['h', "What still works"],
 ['list', ["Answer a real question clearly in the first paragraph", "Use descriptive headings and short paragraphs", "Show real experience, examples and sources", "Keep pages fast and easy to read on a phone"]],
 ['h', "What is fading"],
 ['p', "Keyword stuffing, thin pages written only for search engines and copied content no longer help. Summaries reward pages that answer directly and add something original that a summary cannot reproduce."],
 ['h', "Write for people and machines"],
 ['p', "Structure your article with clear headings and facts that are easy to quote, then add your own view, data or examples. Clear structure helps software understand the page, and original insight gives people a reason to click through."],
 ['h', "A simple checklist"],
 ['ol', ["Find the question your reader is really asking.", "Answer it in the first two sentences.", "Support the answer with examples, data or a short story.", "Use headings that describe each section.", "Add a clear title and a short description."]],
 ['h', "Measure what matters"],
 ['p', "Watch how long people stay, whether they return and whether they share your work. Raw traffic numbers can fall when summaries answer simple questions, so measure the quality of visits, not only the quantity."],
 ['takeaways', ["Clear answers and original insight still win.", "Thin and copied pages lose value.", "Measure engagement and returning readers, not just traffic."]]
],
12: [
 ['p', "Cutting sleep to study more usually backfires. Sleep is when the brain sorts what you learned into long-term memory, so a rested student often remembers more than a tired one who studied longer."],
 ['h', "What sleep does for learning"],
 ['p', "During sleep the brain strengthens new memories and clears out the day's clutter. After a poor night, attention, mood and recall all drop, even if you feel fine. The effect builds up when short nights repeat for several days."],
 ['h', "Build a better night"],
 ['list', ["Keep the same sleep and wake time, even on weekends", "Stop screens 30 to 60 minutes before bed", "Keep the room dark, cool and quiet", "Avoid caffeine late in the afternoon"]],
 ['h', "Before exams"],
 ['p', "Plan your revision so the last night is light. Review summaries instead of learning new material, prepare your bag in advance and go to bed at your usual time. A calm evening helps you sleep, and sleep helps you perform."],
 ['h', "If you cannot fall asleep"],
 ['ol', ["Get up and do something quiet in dim light.", "Avoid checking the time repeatedly.", "Write down anything on your mind.", "Return to bed when you feel sleepy."]],
 ['tip', "Most adults need around seven to nine hours. If sleep problems continue, speak to a doctor."],
 ['takeaways', ["Sleep turns study into lasting memory.", "A regular schedule and a calm evening improve sleep.", "Protect sleep before exams instead of cramming."]]
],
13: [
 ['p', "For years the answer to every computing problem was to send the data to a big data centre. Edge computing flips that by processing data close to where it is created, on or near the device itself."],
 ['h', "What edge computing means"],
 ['p', "Instead of sending every camera frame or sensor reading across the internet, a small computer near the device filters and processes it first. Only the useful results travel onward to the cloud."],
 ['h', "Why it matters"],
 ['list', ["Lower delay, because data travels a shorter distance", "Less internet bandwidth used", "Better privacy, since raw data can stay on site", "Devices keep working during network problems"]],
 ['h', "Where you see it"],
 ['p', "Smart cameras, factory sensors, self-checkout machines and vehicles all rely on processing near the source. A camera that detects a person locally does not need to upload hours of empty video."],
 ['h', "Edge and cloud work together"],
 ['p', "The edge reacts quickly, and the cloud stores history, trains larger models and analyses the bigger picture. Most real systems use both, and the design question is which work belongs where."],
 ['h', "Challenges"],
 ['list', ["Managing and updating thousands of small devices", "Securing devices that sit outside a locked data centre", "Limited power and computing capacity on each device"]],
 ['takeaways', ["Edge computing processes data near its source.", "It reduces delay, bandwidth use and privacy risk.", "Edge and cloud complement each other."]]
],
14: [
 ['p', "Procrastination is rarely about laziness. It is about the cost of starting. The two-minute rule lowers that cost to almost nothing, and once you have started, continuing is much easier."],
 ['h', "How the rule works"],
 ['p', "Pick any task you keep avoiding and commit to doing only two minutes of it. Open the document, write one sentence, put on your shoes. You are allowed to stop after two minutes, and that permission is what makes starting feel safe."],
 ['h', "Why it works"],
 ['p', "Starting removes the fear. Most of the time you keep going, and even when you stop, you have kept the habit alive. A small action done daily is stronger than a big action that never begins."],
 ['h', "Make it your own"],
 ['list', ["Study: read one page", "Writing: draft one paragraph", "Exercise: do one set", "Cleaning: tidy one surface", "Coding: write one failing test"]],
 ['h', "Common mistakes"],
 ['ol', ["Making the starting action too big.", "Waiting for motivation instead of acting first.", "Judging the day by how much you finished.", "Forgetting to celebrate the start."]],
 ['h', "Use it with a routine"],
 ['p', "Attach the two-minute start to something you already do, such as sitting at your desk after breakfast. The cue triggers the start, and the rule removes the resistance."],
 ['quote', "A small start today beats a perfect plan for tomorrow."],
 ['takeaways', ["Shrink the first step until it feels almost silly.", "Starting matters more than finishing on any single day.", "Attach the rule to a daily cue."]]
],
15: [
 ['p', "Headlines are designed to be shared quickly. Reading a story critically takes a few extra seconds and protects you, and the people who trust you, from being misled."],
 ['h', "Five questions to ask"],
 ['ol', ["Who published this, and do they have a track record?", "What evidence supports the main claim?", "Is the headline supported by the article itself?", "Are other credible sources reporting the same thing?", "What is missing, and who might disagree?"]],
 ['h', "Check before you share"],
 ['p', "Look at the date, because old stories often resurface as new ones. Search the key claim to see whether reliable outlets confirm it. If a story makes you very angry or very excited, pause, because strong emotion is a common tactic."],
 ['h', "Spotting weak evidence"],
 ['list', ["Unnamed sources with no way to check them", "Photos or videos with no clear origin", "Statistics given without a source or time period", "Claims of a single shocking cause for a complex problem"]],
 ['h', "Read beyond the headline"],
 ['p', "Headlines simplify. The details, qualifications and context sit inside the article, and sometimes they contradict the headline. Reading two or three paragraphs is often enough to notice."],
 ['h', "Build the habit"],
 ['p', "Choose a few sources with different viewpoints and compare how they report the same event. Differences in emphasis show you what each source considers important."],
 ['tip', "You do not need to be an expert. Slowing down is the most powerful habit."],
 ['takeaways', ["Check the source, the evidence and the date.", "Compare several credible sources before sharing.", "Pause when a story triggers strong emotion."]]
],
16: [
 ['p', "Clean code is not about clever tricks. It is about writing code that the next person, often you in six months, can read quickly and change safely. These habits cost little to learn early and save a great deal of time later."],
 ['h', "Name things well"],
 ['p', "A variable called d tells nobody anything, while daysSinceLastLogin explains itself. Good names remove the need for most comments. If you struggle to name something, the code may be doing too much."],
 ['h', "Keep methods small"],
 ['p', "A method should do one thing. If you need the word 'and' to describe it, split it. Short methods are easier to read, test and reuse."],
 ['code', 'java', `// Hard to read
double c(double p, int q) { return p * q * 1.18; }

// Easy to read
double calculateTotalWithTax(double unitPrice, int quantity) {
    double taxRate = 0.18;
    return unitPrice * quantity * (1 + taxRate);
}`],
 ['h', "Handle errors openly"],
 ['p', "Never leave an empty catch block. Either handle the problem, log it with useful detail, or let it travel up to code that can respond. Silent failures are the hardest bugs to find."],
 ['h', "Avoid duplication"],
 ['p', "If you copy and paste the same logic in three places, a future fix must be made three times, and someone will forget one. Extract a method and give it a clear name."],
 ['h', "More habits worth building"],
 ['list', ["Write a small test for every important rule", "Keep classes focused on one responsibility", "Remove unused code instead of commenting it out", "Read your own code before asking for a review"]],
 ['takeaways', ["Clear names and small methods make code readable.", "Handle errors openly and avoid duplicated logic.", "Tests and self-review keep quality high."]]
],
17: [
 ['p', "Recruiters often spend only a few seconds on a first look. A clear one-page resume makes those seconds count, especially for freshers who do not yet have long work histories."],
 ['h', "Lead with results"],
 ['p', "Replace 'worked on a project' with what you built and what it achieved: 'Built a REST API with Spring Boot and MySQL that supports user login and article search.' Specific lines stand out, and numbers make them stronger."],
 ['h', "Keep the structure simple"],
 ['ol', ["Name and contact details, with a GitHub or portfolio link", "A short summary of two lines", "Skills, grouped by type", "Projects and internships, newest first", "Education"]],
 ['h', "Write strong project lines"],
 ['list', ["Start with a verb: built, designed, reduced, deployed", "Name the technologies you used", "Add a result, such as users, speed or features", "Keep each line to one or two lines of text"]],
 ['h', "Tailor and check"],
 ['p', "Adjust your skills and project order for each role, and match keywords from the job description honestly. Many companies use software to scan resumes, so use plain headings and a clean layout."],
 ['h', "Final checks"],
 ['list', ["One clean font and consistent spacing", "No photos, tables or graphics that confuse scanners", "Save as a PDF with a clear file name", "Ask a friend to proofread it"]],
 ['tip', "Only include skills and results you can explain in an interview."],
 ['takeaways', ["Lead with what you built and what it achieved.", "Keep one page, one clean layout and clear headings.", "Tailor each version honestly and proofread it."]]
],
18: [
 ['p', "Long study sessions on a screen can leave eyes dry and tired. A few small habits make a real difference, and none of them cost anything."],
 ['h', "The 20-20-20 habit"],
 ['p', "Every 20 minutes, look at something about 20 feet (six metres) away for 20 seconds. This relaxes the focusing muscles of the eye. Set a gentle timer until the habit becomes automatic."],
 ['h', "Set up your space"],
 ['list', ["Place the screen about an arm's length away, slightly below eye level", "Use soft, even lighting and avoid glare from windows", "Increase text size instead of leaning forward", "Blink often and keep water nearby"]],
 ['h', "Take real breaks"],
 ['p', "Every hour, stand up, stretch and look outside for a few minutes. Breaks help your eyes, your back and your concentration at the same time."],
 ['h', "Signs to watch for"],
 ['list', ["Dry, burning or watery eyes", "Headaches after screen use", "Blurred vision that does not clear quickly", "Neck and shoulder pain"]],
 ['p', "Many of these improve with better habits. If they continue, an eye check can find out whether you need glasses or other care."],
 ['tip', "This is general advice, not medical advice. If you have pain, blurred vision or headaches that continue, see an eye doctor."],
 ['takeaways', ["Use the 20-20-20 habit during every long session.", "Arrange your screen, lighting and posture comfortably.", "See an eye doctor if symptoms continue."]]
]
};


/* A real photo shown inside the article text, after the first paragraph: [keywords, topic label].
   Photos come from LoremFlickr (random Flickr photos that match the keywords). Change the keywords to get a different photo. */
const ARTICLE_PHOTOS = {
  1: ['automation,machine', 'automation and technology'], 2: ['code,laptop', 'software development'], 3: ['notebook,desk', 'study and learning'],
  4: ['science,experiment', 'science and research'], 5: ['team,meeting', 'startups and teamwork'], 6: ['coins,savings', 'saving and investing'],
  7: ['running,exercise', 'exercise and fitness'], 8: ['village,trek', 'mountain travel'], 9: ['clean,room', 'a simple, tidy space'],
  10: ['office,handshake', 'interviews and careers'], 11: ['analytics,screen', 'search and marketing'], 12: ['night,bed', 'rest and sleep'],
  13: ['network,cables', 'servers and networks'], 14: ['morning,run', 'getting started'], 15: ['headline,news', 'news and media'],
  16: ['keyboard,software', 'programming'], 17: ['career,workplace', 'jobs and resumes'], 18: ['glasses,computer', 'working at a screen']
};
