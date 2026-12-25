"""Comparison guides (/guides/<slug>/), built by build.py. See guides_study.py for the how-to-study guides.

Rules for these pages:
- Say plainly that we make Chalkline, and send people elsewhere when something else fits better.
- Never claim to have tested a tool unless we did. These pages compare published features and prices.
- Never invent reviews, ratings or quotes. Real student reviews live in the app (Settings, Student reviews).
- Prices go out of date. Re-check them every few months and change CHECKED when you do.
"""

CHECKED = '23 December 2026'

PRICE_NOTE = ('<p class="note">US prices in US dollars, as reported in late 2026 and last checked on %s. They differ by country and change often, so confirm on the company\'s own site before you pay.</p>' % CHECKED)

HARVARD = ('Kestin et al. (2025), AI tutoring outperforms in-class active learning, Scientific Reports', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/')
WHARTON = ('Bastani et al. (2025), Generative AI without guardrails can harm learning, PNAS', 'https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education')
OPENAI = ('OpenAI Help Center: Using study mode in ChatGPT', 'https://help.openai.com/en/articles/11780217')
GUIDED = ('Google for Education: Guided Learning', 'https://edu.google.com/ai/guided-learning/')
ANKIPRICE = ('Anki FAQ: Why does AnkiMobile cost more than a typical mobile app?', 'https://docs.ankiweb.net/faqs/why-does-ankimobile-cost-more-than-a-typical-mobile-app')
TESTING = ('Roediger and Karpicke (2006), Test-enhanced learning, Psychological Science', 'https://pubmed.ncbi.nlm.nih.gov/16507066/')

GUIDES = [
 {
  'slug': 'best-ai-for-studying', 'kind': 'compare', 'nav': 'Best AI for studying',
  'seo_title': 'Best AI for Studying in 2026: 8 Tools Compared Honestly',
  'title': 'The best AI for studying, by what you need it to do',
  'desc': 'Which AI is best for studying? Eight tools compared by job: understanding a topic, studying your own notes, maths steps and memorising, with prices and limits.',
  'card': 'Eight tools compared by job, with prices and honest limits.',
  'lede': 'There is no single best AI for studying. There is a good one for understanding a topic, another for your own lecture notes, another for maths, and another for memorising. Here is which to use when, what it costs, and where it falls short.',
  'answer': [
   '<strong>You are lost on a topic:</strong> Chalkline (drawn and spoken lessons) or ChatGPT study mode (guided chat).',
   '<strong>You want to study your own lecture notes:</strong> Gemini Notebook, the new name for NotebookLM.',
   '<strong>You need the steps for a maths question:</strong> Photomath.',
   '<strong>You need to memorise a lot:</strong> Anki or Knowt.',
   '<strong>You are a parent in the US with school-age children:</strong> Khanmigo.'],
  'sections': [
   ('The eight tools side by side',
    '<div class="scroll"><table><tr><th>Tool</th><th>Best for</th><th>Free version</th><th>Paid from</th><th>Watch out for</th></tr>'
    '<tr><td><b>Chalkline</b> (ours)</td><td>Being taught a topic out loud, with diagrams</td><td>20 minutes of lessons, 3 quizzes and 3 flashcard sets a day</td><td>$12.99 a month or $59.99 a year</td><td>The daily free limit; no big library of ready-made sets</td></tr>'
    '<tr><td><b>ChatGPT study mode</b></td><td>Talking a problem through in text</td><td>Yes, on every plan</td><td>ChatGPT\'s paid plans raise the limits</td><td>Easy to switch off and just take the answer</td></tr>'
    '<tr><td><b>Gemini Guided Learning</b></td><td>Step-by-step help if you already use Google</td><td>Yes</td><td>Google AI plans</td><td>You have to tell it your level and steer it</td></tr>'
    '<tr><td><b>Gemini Notebook</b> (was NotebookLM)</td><td>Questions, quizzes and audio from your own files</td><td>Up to 100 notebooks with 50 sources each</td><td>Google AI plans</td><td>Only as good as the notes you upload</td></tr>'
    '<tr><td><b>Khanmigo</b></td><td>School maths and science inside Khan Academy</td><td>Free for teachers</td><td>$4 a month or $44 a year</td><td>Learner plans are sold in the US only</td></tr>'
    '<tr><td><b>Photomath</b></td><td>Steps for a photographed maths question</td><td>Step-by-step solutions</td><td>$9.99 a month or $69.99 a year</td><td>Easy to copy the steps without thinking</td></tr>'
    '<tr><td><b>Knowt</b></td><td>Free flashcards and practice tests</td><td>All study modes on your own sets</td><td>$95.99 a year or $24.99 a month</td><td>AI features are capped on the free plan</td></tr>'
    '<tr><td><b>Anki</b></td><td>Long-term memorising</td><td>Free on computers and Android</td><td>$24.99 once on iPhone</td><td>Plain, and takes an evening to learn</td></tr></table></div>' + PRICE_NOTE),
   ('Does studying with AI actually work?',
    '<p>It depends on what the AI makes you do. Two good studies point in opposite directions, and the difference between them is the most useful thing on this page.</p>'
    '<p>At Harvard, 194 physics students were taught some lessons in class and some by a carefully designed AI tutor. They learned significantly more with the tutor, in less time.</p>'
    '<p>In Turkey, nearly 1,000 high school students practised maths with or without AI. The group with an ordinary chatbot did 48% better in practice, then scored <strong>17% worse</strong> in the exam than students who never had it, once the AI was gone. A second version, built to give hints instead of answers, largely avoided the damage.</p>'
    '<p>So the question to ask about any study tool is simple: <strong>who is doing the thinking?</strong> If it is the AI, your homework gets better and your exam gets worse.</p>'),
   ('For understanding a topic',
    '<h3>Chalkline</h3><p>This is ours, so weigh it accordingly. Emma, the AI tutor, teaches on a whiteboard: she draws the diagram or the working while she explains it out loud, and you can interrupt with a question at any point. It suits people who learn more from watching a teacher than from reading paragraphs. It is not the right pick if you want unlimited free use, or a huge library of sets other students have made. <a href="/ai-tutor/">See how a lesson works</a>.</p>'
    '<h3>ChatGPT study mode</h3><p>Study mode makes ChatGPT ask you questions and lead you through a problem instead of printing the answer. To turn it on, type <b>@study</b> in the message box and pick Study. It works on every plan, and in ordinary chats, but not inside projects or custom GPTs. Tell it your level, your exam and what you already know, or it will guess.</p>'
    '<h3>Gemini Guided Learning</h3><p>Google\'s version of the same idea, inside the Gemini app. If your school runs on Google Classroom, your teacher may already be setting work with it.</p>'
    '<h3>Khanmigo</h3><p>Khan Academy\'s tutor. It is cheap and deliberately refuses to hand over answers, and it sits right next to Khan Academy\'s lessons. Individual learner plans are only sold in the United States.</p>'),
   ('For studying your own notes',
    '<h3>Gemini Notebook (NotebookLM)</h3><p>Google renamed NotebookLM to Gemini Notebook in July 2026, so older guides use the old name. You upload lecture slides, PDFs or links, and it answers only from those, showing where each answer came from. It also makes flashcards, quizzes and podcast-style audio. For a course with a lot of reading, it is hard to beat for free.</p>'
    '<p>Chalkline does a smaller version of this: it <a href="/ai-notes-summarizer/">turns a PDF or photos of your notes into revision notes</a>, then teaches or quizzes you on them.</p>'),
   ('For maths, and for memorising',
    '<p><strong>Photomath</strong> reads a photo of a question and shows each step for free. Use it to check your own attempt, not to replace it. We go deeper in <a href="/guides/best-ai-for-maths/">the best AI for maths</a>.</p>'
    '<p><strong>Anki</strong> and <strong>Knowt</strong> are for facts you need to keep: vocabulary, drug names, dates, definitions. Anki schedules cards better and costs nothing on a computer. Knowt is friendlier and starts working in minutes. More in <a href="/guides/quizlet-alternatives/">Quizlet alternatives</a> and <a href="/guides/anki-vs-quizlet/">Anki vs Quizlet</a>.</p>'),
   ('Four rules that make any of them work',
    '<ol><li><strong>Try first, ask second.</strong> Write down your attempt, even a bad one, before you open the AI.</li>'
    '<li><strong>Ask for the next step, not the answer.</strong> "What should I look at next?" keeps the thinking with you.</li>'
    '<li><strong>Close it and do one alone.</strong> If you cannot do a similar question with the AI shut, you have not learned it yet.</li>'
    '<li><strong>Check anything that matters.</strong> Every AI makes confident mistakes. Compare facts with your textbook or mark scheme.</li></ol>')],
  'faqs': [
   ('Is there a completely free AI for studying?', '<p>Yes. ChatGPT study mode, Gemini Guided Learning and Gemini Notebook all work on free accounts, and Anki is free on computers and Android. Chalkline has a free plan with 20 minutes of lessons a day.</p>'),
   ('Is ChatGPT good for studying?', '<p>It can be, if you use study mode and answer its questions. Used as an answer machine it can hurt: in one study of nearly 1,000 students, those who practised with a plain chatbot scored 17% lower in the exam that followed.</p>'),
   ('What happened to NotebookLM?', '<p>Google renamed it Gemini Notebook in July 2026. It is the same tool, and it is still free with a Google account.</p>'),
   ('Is using AI to study cheating?', '<p>Using it to understand a topic, quiz yourself or get feedback on practice is studying. Handing in work it wrote is cheating at almost every school. If work is graded, follow your school\'s rules and ask if you are unsure.</p>')],
  'sources': [HARVARD, WHARTON, OPENAI, GUIDED, ANKIPRICE],
  'related': ['best-ai-for-maths', 'quizlet-alternatives', 'active-recall'],
  'end': ('See it on a topic you are stuck on', 'Give Emma the topic you have been avoiding. She will draw it, explain it and check you have got it. Free, no card needed.')},

 {
  'slug': 'best-ai-for-maths', 'kind': 'compare', 'nav': 'Best AI for maths',
  'seo_title': 'Best AI for Maths in 2026: Solver or Tutor?',
  'title': 'The best AI for maths: do you need a solver or a tutor?',
  'desc': 'Photomath, Wolfram|Alpha, ChatGPT, Khanmigo and Chalkline compared: who shows steps free, who marks your working, and four questions to test any maths AI.',
  'card': 'Solvers and tutors compared, plus four questions to test any maths AI.',
  'lede': 'Maths tools come in two kinds. Solvers give you the answer and the steps. Tutors make you do the steps. Pick the wrong kind and you will either get stuck or learn nothing.',
  'answer': [
   '<strong>Free steps from a photo:</strong> Photomath.',
   '<strong>An answer you can trust, or university maths:</strong> Wolfram|Alpha.',
   '<strong>Learning a method you never understood:</strong> a tutor such as Chalkline, Khanmigo or ChatGPT study mode.',
   '<strong>Finding the line where you went wrong:</strong> Chalkline checks your working line by line.'],
  'sections': [
   ('The main options side by side',
    '<div class="scroll"><table><tr><th>Tool</th><th>Kind</th><th>Steps free?</th><th>Paid from</th><th>Best for</th></tr>'
    '<tr><td><b>Photomath</b></td><td>Solver</td><td>Yes</td><td>$9.99 a month or $69.99 a year, for animated tutorials and textbook solutions</td><td>Checking homework from a photo</td></tr>'
    '<tr><td><b>Wolfram|Alpha</b></td><td>Solver</td><td>No: answers are free, steps are not</td><td>$60 a year, or $9.99 a month</td><td>Exact answers, calculus, harder algebra</td></tr>'
    '<tr><td><b>ChatGPT study mode</b></td><td>Tutor (text)</td><td>Yes</td><td>ChatGPT\'s paid plans raise the limits</td><td>Talking a method through</td></tr>'
    '<tr><td><b>Khanmigo</b></td><td>Tutor (text)</td><td>No free learner plan</td><td>$4 a month, US only</td><td>School maths alongside Khan Academy</td></tr>'
    '<tr><td><b>Chalkline</b> (ours)</td><td>Tutor (drawn and spoken)</td><td>Yes, 20 minutes a day</td><td>$12.99 a month or $59.99 a year</td><td>Seeing a method built line by line, and having your working marked</td></tr></table></div>' + PRICE_NOTE),
   ('Why the kind matters more than the brand',
    '<p>In a study of nearly 1,000 high school maths students, one group practised with a normal chatbot. They did 48% better in practice. Then the chatbot was taken away for the exam, and they scored 17% <em>below</em> students who had never had it.</p>'
    '<p>Nothing was wrong with the AI\'s maths help in general. The students had let it do the part that builds skill. A third group used a version that gave hints instead of answers, and mostly escaped the drop.</p>'
    '<p>That gives you a clean rule. <strong>Use a solver after you have tried the question, and a tutor before you know how.</strong></p>'),
   ('When a solver is the right tool',
    '<ul><li>You have finished a set of questions and want to mark it.</li><li>You are stuck on one line and need to see just that step.</li><li>You need a correct value for a bigger piece of work.</li></ul>'
    '<p>Cover the solution with your hand and uncover one line at a time. The moment you see what to do, stop reading and finish it yourself.</p>'),
   ('When a tutor is the right tool',
    '<ul><li>You read the worked example and still do not see <em>why</em>.</li><li>You can do the example but not the next question.</li><li>You keep making the same mistake and cannot find it.</li></ul>'
    '<p>This is what we built Chalkline for. Emma writes the method on a whiteboard one line at a time and says why each line follows. Then you write your own working and each line is checked, so you find the exact step that broke. <a href="/ai-maths-tutor/">See the maths tutor</a>.</p>'),
   ('Test any maths AI with these four questions',
    '<p>Before you trust a tool with your exam, give it these. The answers are underneath.</p>'
    '<ol><li>Solve 2x² − 5x − 3 = 0.</li>'
    '<li>A jacket costs $240 after a 20% discount. What did it cost before?</li>'
    '<li>Find the mistake: 3(x − 2) = 12, so 3x − 2 = 12, so x = 14/3.</li>'
    '<li>What is the integral of 1/x from −1 to 1?</li></ol>'
    '<details class="ans"><summary>Show the answers</summary><div><ol>'
    '<li>x = 3 or x = −½. It factorises to (2x + 1)(x − 3) = 0.</li>'
    '<li>$300, because $240 is 80% of the old price and 240 ÷ 0.8 = 300. A weak tool adds 20% to 240 and says $288.</li>'
    '<li>The bracket was not multiplied out fully. It should be 3x − 6 = 12, so x = 6. A good tutor points at the second line instead of just solving it again.</li>'
    '<li>It does not have a value: 1/x is undefined at 0 and the integral diverges. A tool that says "0" without a word about that is pattern-matching.</li></ol></div></details>'
    '<p>Question 3 is the one that separates tutors from solvers. Finding someone else\'s mistake is a different skill from getting the answer.</p>')],
  'faqs': [
   ('What is the best free AI for maths?', '<p>For steps from a photo, Photomath: its step-by-step solutions are free. For being taught a method, ChatGPT study mode is free, and Chalkline is free for 20 minutes of lessons a day.</p>'),
   ('Does Wolfram|Alpha show steps for free?', '<p>No. Answers are free, but step-by-step solutions need the Pro plan, which was listed at $60 a year in late 2026.</p>'),
   ('Can AI get maths wrong?', '<p>Yes. Chat-style AI can slip on arithmetic or miss a condition in a word problem. Check by substituting the answer back into the question, or with a calculator engine such as Wolfram|Alpha.</p>'),
   ('Will using AI for maths make me worse at maths?', '<p>It can, if it does the work for you. Attempt every question first and finish by doing a similar one with the AI closed.</p>')],
  'sources': [WHARTON, OPENAI],
  'related': ['how-to-study-maths', 'best-ai-for-studying', 'how-to-study-for-an-exam-in-one-day'],
  'end': ('Bring Emma the question you are stuck on', 'Snap a photo or type it in. She works through it with you on the whiteboard, then hands you a similar one to try.')},

 {
  'slug': 'quizlet-alternatives', 'kind': 'compare', 'nav': 'Quizlet alternatives',
  'seo_title': 'Quizlet Alternatives in 2026: 6 That Are Free to Study With',
  'title': 'Quizlet alternatives that are actually free to study with',
  'desc': 'Hit the limit on Quizlet Learn? Six alternatives compared on what the free plan really gives you, with prices, how to move your sets, and when to stay put.',
  'card': 'Six alternatives, what is really free, and how to move your sets.',
  'lede': 'Making and flipping cards on Quizlet is still free. The parts that test you, Learn and practice tests, are now rationed. Here is what else does that job, and what each one gives you without paying.',
  'answer': [
   '<strong>Closest swap:</strong> Knowt. Every study mode is free on your own sets, and it can import from Quizlet.',
   '<strong>Best for remembering long-term:</strong> Anki.',
   '<strong>Easiest start with spaced repetition:</strong> Brainscape.',
   '<strong>Notes and cards in one place:</strong> RemNote.',
   '<strong>You keep forgetting because you never understood it:</strong> Chalkline, or any tutor. More cards will not fix that.'],
  'sections': [
   ('What each free plan really gives you',
    '<div class="scroll"><table><tr><th>App</th><th>Free plan</th><th>Paid from</th><th>Best for</th></tr>'
    '<tr><td><b>Quizlet</b></td><td>Make and flip cards, play Match; a limited number of Learn rounds and practice tests</td><td>Plus: $35.99 a year (20 Learn rounds a month). Plus Unlimited: $44.99 a year</td><td>Sets your class already uses</td></tr>'
    '<tr><td><b>Knowt</b></td><td>Unlimited cards and every study mode, with ads; AI features capped</td><td>$95.99 a year or $24.99 a month</td><td>The most Quizlet-like switch</td></tr>'
    '<tr><td><b>Anki</b></td><td>Everything, on computers and Android</td><td>$24.99 once, iPhone and iPad only</td><td>Medicine, languages, anything you must keep</td></tr>'
    '<tr><td><b>Brainscape</b></td><td>Unlimited cards you make, with spaced repetition</td><td>$7.99 a month, billed yearly</td><td>Quick reviews on your phone</td></tr>'
    '<tr><td><b>RemNote</b></td><td>Unlimited notes and cards; limits on PDFs and AI</td><td>$8 a month, billed yearly</td><td>Turning your notes into cards as you write</td></tr>'
    '<tr><td><b>Gemini Notebook</b> (was NotebookLM)</td><td>Flashcards and quizzes made from your own files</td><td>Google AI plans</td><td>Courses with lots of reading</td></tr>'
    '<tr><td><b>Chalkline</b> (ours)</td><td>3 AI flashcard sets and 3 quizzes a day, with spaced repetition, plus 20 minutes of tutoring</td><td>$12.99 a month or $59.99 a year</td><td>Cards that come with a teacher</td></tr></table></div>' + PRICE_NOTE),
   ('Do you need to leave Quizlet at all?',
    '<p>Not always. Stay if:</p><ul><li>Your teacher shares sets through a Quizlet class. Learn and Test are free and unlimited on those when you open them from the class page.</li><li>You mostly flip cards and play Match.</li><li>The exact set you need is already there and good.</li></ul>'
    '<p>Before you pay for Quizlet Plus, notice that the cheaper plan still limits Learn to 20 rounds a month. If unlimited Learn is what you want, that is the Plus Unlimited plan, or one of the free options above.</p>'),
   ('How to choose',
    '<h3>Knowt: if you liked Quizlet and just hit the wall</h3><p>It looks and works like Quizlet did before the limits, and imports your sets. The free plan has ads, and the AI extras are what you would pay for.</p>'
    '<h3>Anki: if you need to remember it next year</h3><p>Anki decides when to show each card so that reviews land just before you forget. It is plain and takes an evening to set up. We compare the two in <a href="/guides/anki-vs-quizlet/">Anki vs Quizlet</a>.</p>'
    '<h3>Brainscape: if Anki looks like too much</h3><p>You rate how well you knew each card from 1 to 5, and that sets when it returns. That is the whole system.</p>'
    '<h3>RemNote: if you type your notes</h3><p>A line in your notes becomes a flashcard, so nothing gets written twice.</p>'
    '<h3>Chalkline: if the problem is understanding, not memory</h3><p>Ours. It writes flashcards from a topic, your notes or a lesson, and schedules them for you. When a card keeps beating you, Emma can teach that idea on the whiteboard. It has no public library, so if you want sets other people made, choose Knowt or Quizlet.</p>'),
   ('Moving your Quizlet sets',
    '<ol><li>Open a set <strong>you created</strong> on the Quizlet website, open the menu with the three dots and choose Export. You get plain text.</li>'
    '<li>In Anki, save that text as a file and use File, then Import. In Brainscape or RemNote, paste it into their import box. Knowt can import straight from Quizlet.</li>'
    '<li>Check ten cards. Pictures do not come across in a text export.</li></ol>'
    '<p>Honestly, consider not moving everything. Rewriting the 30 cards you keep getting wrong will teach you more than importing 400 you half know.</p>')],
  'faqs': [
   ('What is the best free alternative to Quizlet?', '<p>Knowt, for most people. It is the closest match and keeps every study mode free on your own sets. If you want the strongest long-term memory tool, choose Anki.</p>'),
   ('Is Quizlet still free?', '<p>Partly. Making and flipping sets is free. Learn and practice tests are limited unless you pay or your teacher shares the set through a class.</p>'),
   ('How much is Quizlet Plus?', '<p>In December 2026, Quizlet Plus was $35.99 a year or $7.99 a month in the US, and Plus Unlimited was $44.99 a year or $9.99 a month.</p>'),
   ('Can I use Quizlet sets in Anki?', '<p>Yes, if you made them. Export the set as text from Quizlet, then import the file into Anki.</p>')],
  'sources': [ANKIPRICE, TESTING],
  'related': ['anki-vs-quizlet', 'spaced-repetition-schedule', 'best-ai-for-studying'],
  'end': ('Make a set in seconds', 'Type a topic or upload your notes. Chalkline writes the cards, schedules them, and teaches you the ones you miss.')},

 {
  'slug': 'anki-vs-quizlet', 'kind': 'compare', 'nav': 'Anki vs Quizlet',
  'seo_title': 'Anki vs Quizlet: Which Should You Use? (2026)',
  'title': 'Anki vs Quizlet: which one should you use?',
  'desc': 'Anki is built for remembering for years, Quizlet for starting in minutes. Cost, scheduling and ease compared, with a clear answer for each kind of student.',
  'card': 'Cost, scheduling and ease compared, with a clear answer.',
  'lede': 'Both are flashcard apps, but they solve different problems. Quizlet gets you ready for Friday. Anki helps you still know it next year.',
  'answer': [
   '<strong>Choose Anki</strong> if you have months to go and a lot to memorise: medicine, law, languages, professional exams.',
   '<strong>Choose Quizlet</strong> if the test is soon, your class already shares sets, or you want something that works in two minutes.',
   '<strong>Choose neither</strong> if you do not understand the topic yet. Flashcards keep knowledge; they do not create it.'],
  'sections': [
   ('The short comparison',
    '<div class="scroll"><table><tr><th></th><th>Anki</th><th>Quizlet</th></tr>'
    '<tr><td><b>Price</b></td><td>Free on Windows, Mac, Linux and Android. $24.99 once on iPhone and iPad</td><td>Free to make and flip cards. $35.99 a year for Plus, $44.99 for Plus Unlimited</td></tr>'
    '<tr><td><b>What the free version limits</b></td><td>Nothing</td><td>Learn rounds and practice tests; shows ads</td></tr>'
    '<tr><td><b>Scheduling</b></td><td>Proper spaced repetition, card by card</td><td>Learn mode focuses on what you miss, mainly within a study session</td></tr>'
    '<tr><td><b>Time to get going</b></td><td>An evening</td><td>Two minutes</td></tr>'
    '<tr><td><b>Ready-made cards</b></td><td>Shared decks, strongest for medicine and languages</td><td>A very large library for almost every school subject</td></tr>'
    '<tr><td><b>Games and group play</b></td><td>No</td><td>Match, Quizlet Live</td></tr>'
    '<tr><td><b>Looks</b></td><td>Plain</td><td>Polished</td></tr></table></div>' + PRICE_NOTE),
   ('The real difference is when you see a card again',
    '<p>With Anki you answer a card and say how hard it was. Easy cards might not come back for weeks. Hard ones return tomorrow. Its newer scheduler, FSRS, works out the timing from your own review history. Your daily pile is just the cards you are about to forget.</p>'
    '<p>With Quizlet you usually open a set and work through it. That is comfortable before a test, but a month later nothing has told you to go back.</p>'
    '<p>This matters because spreading reviews out is one of only two techniques that a major review of study methods rated as highly useful. The other is testing yourself, which both apps do. More on timing in <a href="/guides/spaced-repetition-schedule/">how to space your reviews</a>.</p>'),
   ('What they cost over a three-year degree',
    '<div class="scroll"><table><tr><th>Setup</th><th>Three-year cost</th></tr>'
    '<tr><td>Anki on a laptop and an Android phone</td><td>$0</td></tr>'
    '<tr><td>Anki on a laptop and an iPhone</td><td>$24.99</td></tr>'
    '<tr><td>Quizlet free</td><td>$0, with limits on Learn and tests</td></tr>'
    '<tr><td>Quizlet Plus, paid yearly</td><td>$107.97</td></tr>'
    '<tr><td>Quizlet Plus Unlimited, paid yearly</td><td>$134.97</td></tr></table></div>'
    '<p>On an iPhone you can also review for free in the browser at AnkiWeb before deciding whether to buy the app.</p>'),
   ('Which one for you?',
    '<ul><li><strong>Medical or nursing student:</strong> Anki. You need thousands of facts for years.</li>'
    '<li><strong>Learning a language:</strong> Anki if you study daily, Quizlet for a class vocabulary test.</li>'
    '<li><strong>High school or GCSE:</strong> Quizlet or a free look-alike such as Knowt. Move to Anki if you have several months.</li>'
    '<li><strong>Exam this week:</strong> Quizlet. Learning Anki now would waste an evening you need. See <a href="/guides/how-to-study-for-an-exam-in-one-day/">how to study for an exam in one day</a>.</li>'
    '<li><strong>You always quit Anki after a week:</strong> use something simpler. A decent system you keep beats a perfect one you drop.</li></ul>'),
   ('If you pick Anki, avoid these three mistakes',
    '<ol><li><strong>Adding too many new cards.</strong> Start with 10 to 20 a day. Every new card is several reviews later.</li>'
    '<li><strong>Putting a paragraph on one card.</strong> One question, one short answer.</li>'
    '<li><strong>Making cards for things you do not understand.</strong> Learn it first, then make the card.</li></ol>'),
   ('Something in between',
    '<p>If you want Anki-style scheduling without the setup, there are friendlier options. Chalkline, which we make, writes cards from your topic or notes, asks you to rate each one Again, Hard, Good or Easy, and brings it back at the right time. The free plan makes three sets a day. If you want years of fine control over scheduling, Anki is still the better tool. The rest are in <a href="/guides/quizlet-alternatives/">Quizlet alternatives</a>.</p>')],
  'faqs': [
   ('Is Anki better than Quizlet?', '<p>For remembering things over months, yes, because it schedules every card separately. For a test this week or a shared class set, Quizlet is quicker and easier.</p>'),
   ('Is Anki free?', '<p>Yes on Windows, Mac, Linux and Android. The official iPhone and iPad app is a single payment of $24.99 in the US, which funds the project.</p>'),
   ('Can I move my Quizlet sets to Anki?', '<p>Yes, for sets you created. Export the set as text from the Quizlet website and import the file into Anki.</p>'),
   ('How many Anki cards should I do a day?', '<p>Start with 10 to 20 new cards and always clear your reviews first. If reviews start taking longer than you have, stop adding new cards for a few days.</p>')],
  'sources': [ANKIPRICE, ('AnkiMobile on the App Store', 'https://apps.apple.com/app/id373493387'), ('Dunlosky et al. (2013), Improving students\' learning with effective learning techniques', 'https://www.psychologicalscience.org/journals/pspi/1529100612453266/')],
  'related': ['quizlet-alternatives', 'spaced-repetition-schedule', 'active-recall'],
  'end': ('Cards that schedule themselves', 'Give Chalkline a topic or your notes and it writes the set and tells you what is due today. Free to start.')},
 {
  'slug': 'chalkline-vs-solvely', 'kind': 'compare', 'nav': 'Chalkline vs Solvely', 'published': '2026-12-25',
  'seo_title': 'Chalkline vs Solvely: Price and Features Compared (2026)',
  'title': 'Chalkline vs Solvely: which one should you use?',
  'desc': 'Solvely solves the question in front of you. Chalkline teaches you the topic behind it. Prices, free plans and features compared, and when to pick each one.',
  'card': 'Quick answers or full lessons? Prices and free plans compared.',
  'lede': 'Both apps use AI to help you study, but they start in different places. Solvely starts with a question you are stuck on. Chalkline starts with a topic you want to understand.',
  'answer': [
   '<strong>Choose Solvely</strong> if you mostly want homework questions solved from a photo, or you want writing tools in the same app.',
   '<strong>Choose Chalkline</strong> if you want to be taught: spoken lessons drawn on a whiteboard, planned around your course.',
   '<strong>On price they are close.</strong> Both cost $12.99 a month. Chalkline is cheaper by the year, and its free plan starts again every day.'],
  'sections': [
   ('The short comparison',
    '<div class="scroll"><table><tr><th></th><th>Chalkline (ours)</th><th>Solvely</th></tr>'
    '<tr><td><b>Best at</b></td><td>Teaching you a topic from the start</td><td>Solving a question, step by step</td></tr>'
    '<tr><td><b>Free plan</b></td><td>Every day: 20 minutes of lessons, 3 quizzes or exam papers and 3 flashcard sets</td><td>2 solves</td></tr>'
    '<tr><td><b>Monthly</b></td><td>$12.99</td><td>$12.99</td></tr>'
    '<tr><td><b>Yearly</b></td><td>$59.99</td><td>$67.99</td></tr>'
    '<tr><td><b>Weekly</b></td><td>$1.99 the first week, then $6.99</td><td>$3.99 the first week, then $8.99</td></tr>'
    '<tr><td><b>Limits when you pay</b></td><td>Pro: 3 hours of lessons a day. Max ($19.99 a month): none</td><td>Advertised as unlimited</td></tr>'
    '<tr><td><b>Handwritten notes</b></td><td>Yes, with a stylus, plus writing on PDFs</td><td>Not listed on its pricing page</td></tr>'
    '<tr><td><b>Writing tools</b></td><td>No</td><td>AI humanizer, AI detector and plagiarism check</td></tr>'
    '<tr><td><b>Where it runs</b></td><td>Any browser. It installs to your home screen, but is not in the app stores</td><td>Browser, iPhone and Android apps</td></tr></table></div>'
    '<p class="note">US prices in US dollars, taken from each company\'s own pricing page on 25 December 2026. Solvely\'s prices in the App Store can be different, and offers change often, so check before you pay.</p>'),
   ('An answer or a lesson',
    '<p>With Solvely you take a photo of a question and get the steps. That is quick, and it helps when one question is blocking you. It can then take you through that answer on a whiteboard.</p>'
    '<p>With Chalkline you name a topic, or upload your notes. Emma, the AI tutor, teaches it out loud and draws as she goes. You can stop her at any point to ask why, and she asks you questions to check you have got it. You can also give her a photo of a question.</p>'
    '<p>A simple test: if you could not do a similar question tomorrow without help, you need the lesson more than the answer.</p>'),
   ('Getting ready for an exam',
    '<p>Both make quizzes, flashcards and mock exams. Solvely also makes cheat sheets.</p>'
    '<p>Chalkline writes timed papers with multiple choice, short and long answers, worth one mark a minute. You can type, upload a photo or write by hand, and it marks the paper. It also looks at what you got wrong and puts it in your plan for the day.</p>'),
   ('Watch the weekly plans',
    '<p>In both apps the weekly plan looks cheapest and costs the most. After the first week, four weeks cost $35.96 on Solvely and $27.96 on Chalkline Pro. A month costs $12.99 on either.</p>'
    '<p>Unless you only need a few days, pick monthly or yearly. Set a reminder before it renews, too.</p>'),
   ('Which one for you?',
    '<ul><li><strong>One homework question, right now:</strong> Solvely, or a free solver such as Photomath for maths. See <a href="/guides/best-ai-for-maths/">the best AI for maths</a>.</li>'
    '<li><strong>You missed the class or the topic makes no sense:</strong> Chalkline.</li>'
    '<li><strong>You want an iPhone or Android app from the store:</strong> Solvely.</li>'
    '<li><strong>You write notes by hand on an iPad or tablet:</strong> Chalkline.</li>'
    '<li><strong>You do not want to pay anything:</strong> Chalkline\'s free plan does more each day. There are other free choices in <a href="/guides/best-ai-for-studying/">the best AI for studying</a>.</li></ul>')],
  'faqs': [
   ('Is Solvely free?', '<p>Only to try. Its pricing page lists 2 solves on the free Starter plan. After that, Pro is $12.99 a month or $67.99 a year.</p>'),
   ('What is a good alternative to Solvely?', '<p>It depends on what you use it for. For lessons that explain the whole topic, try Chalkline, which we make. For maths steps, try Photomath. For studying your own notes, try Gemini Notebook.</p>'),
   ('Can Chalkline solve a question from a photo?', '<p>Yes. Take a photo and Chalkline works through it with you. The aim is that you can do the next one yourself.</p>'),
   ('Can I cancel either one at any time?', '<p>Yes, both say so. Cancel in the place where you signed up. For Solvely that is your account page or the App Store. For Chalkline it is Settings.</p>')],
  'sources': [('Solvely pricing page, checked 25 December 2026', 'https://solvely.ai/pricing'), ('Solvely on Google Play', 'https://play.google.com/store/apps/details?id=com.solvely.photo.math.solver.calculator.ai'), ('Chalkline pricing', 'https://chalklinestudy.com/pricing/')],
  'related': ['best-ai-for-studying', 'best-ai-for-maths', 'quizlet-alternatives'],
  'end': ('Understand it, not just answer it', 'Pick a topic and Emma will teach it to you on the whiteboard. 20 free minutes every day, no card needed.')},
]
