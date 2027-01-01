"""How-to-study guides (/guides/<slug>/), built by build.py.

Every number here comes from the study it links to. Worked examples have been checked. Keep it that way:
if you add a claim about what research shows, read the source and link it.
"""

TESTING = ('Roediger and Karpicke (2006), Test-enhanced learning, Psychological Science', 'https://pubmed.ncbi.nlm.nih.gov/16507066/')
TESTNEWS = ('Washington University: the results of the same study in plain English', 'https://source.washu.edu/2006/03/repeated-testtaking-better-for-retention-than-repeated-studying-research-shows/')
DUNLOSKY = ('Dunlosky et al. (2013), Improving students\' learning with effective learning techniques', 'https://www.psychologicalscience.org/journals/pspi/1529100612453266/')
SPACING = ('Cepeda et al. (2008), Spacing effects in learning, Psychological Science', 'https://pubmed.ncbi.nlm.nih.gov/19076480/')
SLEEP = ('Gillen-O\'Neel et al. (2013), To study or to sleep?, Child Development', 'https://pubmed.ncbi.nlm.nih.gov/22906052/')
MIXED = ('Rohrer et al. (2020), A randomized controlled trial of interleaved mathematics practice (US Institute of Education Sciences)', 'https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice')

GUIDES = [
 {
  'slug': 'how-to-study-for-exams', 'kind': 'study', 'nav': 'How to study for exams',
  'seo_title': 'How to Study for Exams: A 4-Week Plan That Works',
  'title': 'How to study for exams: a plan that works',
  'desc': 'A four-week exam plan built on the two study methods with the best evidence: testing yourself and spacing it out. With a weekly table and what to stop doing.',
  'card': 'A four-week plan built on the methods with the best evidence.',
  'lede': 'Most people revise by reading their notes again. It feels productive and does very little. This plan swaps rereading for two things that work: testing yourself, and coming back to it later.',
  'answer': [
   'List every topic and mark each one red, amber or green.',
   'Learn the reds first. Understand before you memorise.',
   'Test yourself without notes, then check.',
   'Come back to each topic at least three times, on different days.',
   'Spend the last week on past papers under exam conditions.'],
  'sections': [
   ('What works, and what only feels like it works',
    '<p>In 2013 a team of psychologists reviewed ten common study techniques and rated how useful each one is across ages, subjects and types of test. Only two got the top rating.</p>'
    '<div class="scroll"><table><tr><th>Rating</th><th>Technique</th><th>What it looks like</th></tr>'
    '<tr><td><b>High</b></td><td>Practice testing</td><td>Past questions, flashcards, writing out what you remember</td></tr>'
    '<tr><td><b>High</b></td><td>Spreading study out</td><td>Four half-hours over two weeks, not two hours tonight</td></tr>'
    '<tr><td><b>Moderate</b></td><td>Mixing topics, asking why, explaining to yourself</td><td>A mixed problem set; "why does this step follow?"</td></tr>'
    '<tr><td><b>Low</b></td><td>Rereading, highlighting, summarising</td><td>What most of us do by default</td></tr></table></div>'
    '<p>Highlighting is not harmful. It just does not count as revision. The test is easy: if your notes are open the whole time, you are reading, not studying.</p>'),
   ('Before you start: one honest hour',
    '<ol><li>Get the syllabus or topic list for each exam. If your course does not have one, use the headings in your notes.</li>'
    '<li>Go down the list and colour each topic. <strong>Red:</strong> I could not explain this. <strong>Amber:</strong> I would lose marks. <strong>Green:</strong> I could teach it.</li>'
    '<li>Write the exam dates at the top, and count the days.</li></ol>'
    '<p>The reds are your plan. Almost everyone starts with the greens because it feels nice.</p>'),
   ('The four-week plan',
    '<div class="scroll"><table><tr><th>Week</th><th>Main job</th><th>What a session looks like</th></tr>'
    '<tr><td><b>4 weeks to go</b></td><td>Learn the reds</td><td>25 minutes understanding one topic, 10 minutes writing it from memory, 5 minutes fixing the gaps</td></tr>'
    '<tr><td><b>3 weeks to go</b></td><td>Reds again, then ambers</td><td>Start by testing last week\'s topics cold, then one new topic</td></tr>'
    '<tr><td><b>2 weeks to go</b></td><td>Exam questions by topic</td><td>Do the questions closed-book, mark them with the mark scheme, note every lost mark</td></tr>'
    '<tr><td><b>Last week</b></td><td>Full papers</td><td>One timed paper, a proper break, then only the topics that lost you marks</td></tr>'
    '<tr><td><b>Day before</b></td><td>Light review</td><td>Flashcards and your list of mistakes. Pack your bag. Sleep</td></tr></table></div>'
    '<p>Got less time? Keep the order and shrink the weeks. If you only have a day, use the <a href="/guides/how-to-study-for-an-exam-in-one-day/">one-day version</a>. Writing matric? There is a <a href="/guides/how-to-study-for-matric/">term-by-term matric plan</a>.</p>'),
   ('Keep a list of mistakes',
    '<p>Of everything on this page, this takes the least effort and gives the most back. Each time you lose a mark, write one line: the topic, what you wrote, and what the examiner wanted.</p>'
    '<div class="ex"><b>Example</b>Rates of reaction. I wrote "particles move faster". Mark scheme wanted "more frequent successful collisions".</div>'
    '<p>After two or three papers you will see the same few mistakes repeating. Those are the cheapest marks you will ever pick up.</p>'),
   ('How long should you study each day?',
    '<p>Fewer hours than you think, if they are real. Three focused sessions of 40 minutes with your phone in another room beat a six-hour day at a desk with it next to you. If you cannot say what you learned in the last half hour, take a break and change method, not topic.</p>'),
   ('In the exam',
    '<ul><li>Read the whole paper first and star the questions you can do.</li><li>Work out your minutes per mark. A 90-minute paper worth 75 marks gives you 72 seconds a mark.</li>'
    '<li>Stuck for two minutes? Leave a gap and move on.</li><li>Answer the command word. "Describe" wants what happens. "Explain" wants why.</li></ul>')],
  'faqs': [
   ('How many weeks before an exam should I start studying?', '<p>Four weeks is comfortable for most school exams, and six to eight for a full set of A levels or finals. If you have less, start today with your weakest topic.</p>'),
   ('What is the most effective way to study?', '<p>Testing yourself, spread over several days. In a review of ten techniques, those two were the only ones rated highly useful.</p>'),
   ('Is it better to study at night or in the morning?', '<p>Whenever you can actually concentrate. What matters more is not trading sleep for study: students who did had more trouble in class and on tests the next day.</p>'),
   ('Should I rewrite my notes?', '<p>Only from memory. Copying them out neatly is slow rereading. Close the book, write what you know, then open it and fix the gaps.</p>')],
  'sources': [DUNLOSKY, TESTING, SLEEP],
  'related': ['active-recall', 'revision-timetable', 'spaced-repetition-schedule'],
  'end': ('Let Chalkline build the plan', 'Upload your syllabus and add your exam date. You get a day-by-day plan of lessons, quizzes and reviews, and Emma to teach the red topics.')},

 {
  'slug': 'how-to-study-for-an-exam-in-one-day', 'kind': 'study', 'nav': 'Study in one day',
  'seo_title': 'How to Study for an Exam in One Day: Hour by Hour',
  'title': 'How to study for an exam in one day',
  'desc': 'Exam tomorrow? How to prepare in one day: an hour-by-hour plan, a shorter one for tonight, tips for each subject, and what to do with one hour left.',
  'card': 'Exam tomorrow? An hour-by-hour plan that picks up marks.',
  'lede': 'You will not learn the whole course today, and you do not need to. The aim is to pick up the most marks you can in the hours you have. Take a breath, get some water, and start with the list below.',
  'answer': [
   'Spend 30 minutes choosing topics. It saves hours.',
   'Pick what comes up most and what you nearly know. Drop the rest without guilt.',
   'Work in short rounds: learn, close the book, write it out, check.',
   'Do real exam questions by the afternoon.',
   'Stop in time to sleep. A tired brain loses marks it already had.'],
  'sections': [
   ('The day, hour by hour',
    '<p>Shift the times to suit you. The order matters more than the clock.</p>'
    '<div class="scroll"><table><tr><th>Time</th><th>Do this</th></tr>'
    '<tr><td><b>9:00</b></td><td>Choose your topics using two or three past papers (method below)</td></tr>'
    '<tr><td><b>9:30</b></td><td>Topics 1 and 2: 40 minutes each, 10-minute break after each</td></tr>'
    '<tr><td><b>11:10</b></td><td>Topics 3 and 4</td></tr>'
    '<tr><td><b>12:50</b></td><td>Proper lunch, away from your desk</td></tr>'
    '<tr><td><b>13:40</b></td><td>Test topics 1 to 4 from memory. Fix only what you missed</td></tr>'
    '<tr><td><b>14:20</b></td><td>Topics 5 and 6</td></tr>'
    '<tr><td><b>16:00</b></td><td>One past paper, or as many real questions as fit in an hour</td></tr>'
    '<tr><td><b>17:00</b></td><td>Mark it. Write down every mark you lost and why</td></tr>'
    '<tr><td><b>17:45</b></td><td>Food, a walk, nothing with a screen</td></tr>'
    '<tr><td><b>19:00</b></td><td>Relearn the two topics that cost you the most marks</td></tr>'
    '<tr><td><b>20:30</b></td><td>Write one page of formulas, dates and definitions from memory</td></tr>'
    '<tr><td><b>21:15</b></td><td>Pack your bag, set two alarms, stop</td></tr></table></div>'),
   ('Only have this evening? A four-hour plan',
    '<p>Same order, fewer topics. Three done properly beat eight skimmed.</p>'
    '<div class="scroll"><table><tr><th>Time</th><th>Do this</th></tr>'
    '<tr><td><b>18:00</b></td><td>Pick three topics that are worth a lot of marks and that you half know</td></tr>'
    '<tr><td><b>18:20</b></td><td>One 40-minute round on each (method below), with 5 minutes between them</td></tr>'
    '<tr><td><b>20:30</b></td><td>Eat something and walk around</td></tr>'
    '<tr><td><b>20:50</b></td><td>Real exam questions on all three topics, mixed up</td></tr>'
    '<tr><td><b>21:30</b></td><td>Mark them and fix what you got wrong</td></tr>'
    '<tr><td><b>21:45</b></td><td>Write one page of key facts from memory</td></tr>'
    '<tr><td><b>22:00</b></td><td>Pack your bag and stop</td></tr></table></div>'),
   ('How to choose what to study',
    '<p>Open the last two or three past papers and tally how many marks each topic was worth. Then score yourself honestly out of 3, where 0 is "no idea" and 3 is "solid".</p>'
    '<ul><li><strong>Big marks, and you are on 1 or 2:</strong> do these first. This is where today\'s marks are.</li>'
    '<li><strong>Big marks, and you are on 0:</strong> do the simplest part only. Definitions, the main diagram, the first steps of the method.</li>'
    '<li><strong>Small marks, and you are on 0:</strong> leave it. Really.</li>'
    '<li><strong>You are on 3:</strong> two minutes tonight to keep it warm.</li></ul>'
    '<p>No past papers? Use the headings in your notes, and whatever your teacher repeated, put in bold, or spent a whole lesson on.</p>'),
   ('One 40-minute round',
    '<ol><li><strong>15 minutes: understand it.</strong> One explanation, from one place. Do not open five tabs.</li>'
    '<li><strong>10 minutes: close everything and write it out.</strong> Headings, a rough diagram, the key words.</li>'
    '<li><strong>5 minutes: check in another colour.</strong> What you missed is what you study next.</li>'
    '<li><strong>10 minutes: two real questions on it.</strong></li></ol>'
    '<p>The writing-out part will feel worse than rereading. Do it anyway. In a well-known experiment, students who reread a passage did slightly better five minutes later, but those who had tested themselves remembered far more after a week, and already did better after two days. Even with an exam tomorrow, testing also shows you what you do not know while there is still time to fix it.</p>'),
   ('How to study four chapters in one day',
    '<p>Give each chapter an hour, not a read-through. Four chapters take about six hours this way, with breaks.</p>'
    '<div class="scroll"><table><tr><th>Minutes</th><th>For each chapter</th></tr>'
    '<tr><td><b>10</b></td><td>Read the headings, the summary and the questions at the end. Now you know what the chapter thinks is important</td></tr>'
    '<tr><td><b>20</b></td><td>Study only the parts those questions need</td></tr>'
    '<tr><td><b>15</b></td><td>Close it. Write down the main points and draw the main diagram from memory, then check</td></tr>'
    '<tr><td><b>15</b></td><td>Answer three or four of the questions</td></tr>'
    '<tr><td><b>10</b></td><td>Break, away from your desk</td></tr></table></div>'
    '<p>After the last chapter, spend 45 minutes on questions from all four, mixed up. Then give half an hour to whatever you got wrong. If the chapters are not worth equal marks, take 15 minutes from the smallest one and give them to the biggest.</p>'),
   ('How to memorise a chapter quickly',
    '<p>Reading it again is the slow way. Turn it into questions instead.</p>'
    '<ol><li>Write each heading as a question. "Causes of the war" becomes "What were the four main causes?"</li>'
    '<li>Read one section, close the book, and answer its question out loud.</li>'
    '<li>Shrink each answer to three or four key words.</li>'
    '<li>At the end, use only the key words to talk through the whole chapter.</li>'
    '<li>Do it once more before bed, starting with the parts you missed.</li></ol>'
    '<p>This is <a href="/guides/active-recall/">active recall</a>, and it also works well for <a href="/guides/blurting-method/">whole topics on a blank page</a>.</p>'),
   ('One day, by subject',
    '<div class="scroll"><table><tr><th>Exam</th><th>Spend most of the day on</th><th>Skip</th></tr>'
    '<tr><td><b>History</b></td><td>A one-page timeline, then essay plans: a main point and two pieces of evidence for each likely question</td><td>Rereading the textbook</td></tr>'
    '<tr><td><b>Maths, physics</b></td><td>Past questions, closed book. Look up a method only when you are stuck, then redo the question</td><td>Reading worked examples without a pen</td></tr>'
    '<tr><td><b>Biology, chemistry</b></td><td>Drawing processes from memory, exact definitions, and questions marked with the mark scheme</td><td>Making neat notes</td></tr>'
    '<tr><td><b>Languages</b></td><td>The words and phrases that fit any topic, then one timed piece of writing</td><td>Long new word lists</td></tr>'
    '<tr><td><b>English literature</b></td><td>A few short quotes for each theme, and two essay plans</td><td>Reading the whole book again</td></tr>'
    '<tr><td><b>Economics, business</b></td><td>The main graphs or models drawn from memory, each with a real example</td><td>Copying definitions</td></tr></table></div>'
    '<p>For numbers subjects, here is more on <a href="/guides/how-to-study-maths/">how to study maths for an exam</a>.</p>'),
   ('Only one hour before the exam?',
    '<p>You can still pick up marks. Do not open anything new.</p>'
    '<ol><li><strong>First 5 minutes:</strong> choose three things that nearly always come up.</li>'
    '<li><strong>Next 20:</strong> write out the formulas, definitions or key points for those three from memory. Check, and rewrite only what was wrong.</li>'
    '<li><strong>Next 20:</strong> do one real question on each. If you get stuck, read the answer, cover it, and do it again.</li>'
    '<li><strong>Next 10:</strong> read your list of past mistakes, or your one page of notes.</li>'
    '<li><strong>Last 5:</strong> stop. Toilet, water, pens, calculator. Walk in slowly.</li></ol>'),
   ('Should you stay up all night?',
    '<p>No. Researchers followed 535 high school students through two-week sleep and study diaries. When a student gave up sleep to study more than usual, they had more trouble understanding class and doing well on tests the next day. That held no matter how much they normally studied.</p>'
    '<p>If you must take time from somewhere, take it from the topics you scored 0 on.</p>'),
   ('Tomorrow morning',
    '<ul><li>Eat something, even if you are nervous.</li><li>Read your one page twice. Do not start anything new.</li><li>Stay away from the group comparing answers outside the door.</li>'
    '<li>When you can write, put any formulas you are scared of forgetting straight onto the paper.</li></ul>'),
   ('If you are panicking right now',
    '<p>Put your phone in another room and set a timer for ten minutes. Pick the easiest topic on your list and write down everything you know about it. You will know more than you expected, and starting is the hard part. One exam, even a bad one, is rarely the end of a plan. If the stress is about more than tomorrow, tell someone you trust how it is going.</p>')],
  'faqs': [
   ('Can you really study for an exam in one day?', '<p>You can raise your mark in a day, often by more than you would think, if you pick topics by marks and practise real questions. You cannot learn a whole course from nothing.</p>'),
   ('How do I study for a final in one day?', '<p>Finals cover more, so cut harder. Use past papers to find the topics worth the most marks, learn six of them at most, and do one full paper in the afternoon. The timetable above works for a final too.</p>'),
   ('How do I prepare for two exams in one day?', '<p>Start with the one you sit first and give it about two thirds of the day. Use the rest on the biggest topics for the second. If there is a gap between the exams, save a light review for then.</p>'),
   ('What if I have not studied at all?', '<p>Start with what you remember from class. Take one past paper, answer whatever you can with no help, and let the gaps choose your topics. It takes an hour, and it is better than starting at page one.</p>'),
   ('How many hours should I study the day before?', '<p>Six to eight focused hours with breaks is about the limit for most people. After that you are mostly tired, and tomorrow needs you awake.</p>'),
   ('Is cramming a bad idea?', '<p>It is better than nothing for tomorrow and poor for next month. If you will need this subject again, review it once more a few days after the exam.</p>'),
   ('What should I study first?', '<p>The topic worth a lot of marks that you half know. It is the quickest way to turn an hour into marks.</p>')],
  'sources': [SLEEP, TESTING],
  'related': ['how-to-study-for-exams', 'blurting-method', 'best-ai-for-studying'],
  'end': ('Short on time? Start with your worst topic', 'Tell Emma what you do not get. She draws it out and explains it in a few minutes, then checks you have got it. You can start free.')},

 {
  'slug': 'active-recall', 'kind': 'study', 'nav': 'Active recall',
  'seo_title': 'What Is Active Recall? Meaning, Examples and How to Do It',
  'title': 'Active recall: what it is and how to do it',
  'desc': 'Active recall means testing your memory instead of rereading. Seven ways to do it, example questions with answers for each subject, and a 20-minute routine.',
  'card': 'Seven ways to do it, with examples for each subject.',
  'lede': 'Active recall means closing the book and trying to remember. That is all it is. It feels harder than rereading, and that effort is the reason it works.',
  'answer': [
   'Close your notes and get the information out of your head: say it, write it, draw it or answer a question.',
   'Then check, and fix only what you missed.',
   'Do it again a few days later.',
   'If your notes are open, it is not active recall.'],
  'sections': [
   ('What is active recall?',
    '<p>Active recall is a way of studying where you pull information out of your memory instead of putting it in front of your eyes again. You ask yourself a question, answer it without looking, and then check.</p>'
    '<p>The opposite is passive review: rereading, highlighting, or watching the same video twice. You may also see active recall called <em>retrieval practice</em>, <em>practice testing</em> or the <em>testing effect</em>. They all rest on the same idea.</p>'
    '<div class="scroll"><table><tr><th>Passive review</th><th>Active recall</th></tr>'
    '<tr><td>Notes open</td><td>Notes closed</td></tr>'
    '<tr><td>You recognise the answer</td><td>You produce the answer</td></tr>'
    '<tr><td>Feels easy</td><td>Feels like effort</td></tr>'
    '<tr><td>Hides what you do not know</td><td>Shows you exactly what you do not know</td></tr></table></div>'),
   ('What the research found',
    '<p>In 2006 two psychologists gave students a short passage to learn. Some read it again and again. Others read it once, then wrote down what they could remember, several times. Then everyone was tested, some after five minutes and some after a week.</p>'
    '<div class="scroll"><table><tr><th>Tested after</th><th>Kept rereading</th><th>Kept testing themselves</th></tr>'
    '<tr><td><b>5 minutes</b></td><td>81% remembered</td><td>75% remembered</td></tr>'
    '<tr><td><b>1 week</b></td><td>40% remembered</td><td>61% remembered</td></tr></table></div>'
    '<p>Look at the first row. Straight after studying, rereading <em>wins</em>. That is the trap. It feels like it is working, and the students who reread were more confident too. A week later they had lost half of it.</p>'
    '<p>A later review of ten study techniques rated testing yourself as one of only two that are highly useful, across ages and subjects.</p>'),
   ('Seven ways to do it',
    '<ol><li><strong>The blank page.</strong> Pick a topic, write everything you remember, then check in another colour. Also called <a href="/guides/blurting-method/">blurting</a>.</li>'
    '<li><strong>Flashcards.</strong> Say the answer before you flip. If you flip first, you are reading.</li>'
    '<li><strong>Past questions.</strong> Closed book, then mark it properly with the mark scheme.</li>'
    '<li><strong>Turn headings into questions.</strong> "Causes of inflation" becomes "What are three causes of inflation, and how does each one work?"</li>'
    '<li><strong>Teach it.</strong> Out loud, to a friend, a wall or a pet. See the <a href="/guides/feynman-technique/">Feynman technique</a>.</li>'
    '<li><strong>Draw it from memory.</strong> The heart, the water cycle, a supply and demand graph, with labels.</li>'
    '<li><strong>Cover and predict.</strong> In maths, cover the worked solution and guess each next line before you reveal it.</li></ol>'),
   ('What it looks like on a real topic',
    '<p>Say you are learning osmosis.</p>'
    '<div class="ex"><b>Passive</b>Read the page. Highlight the definition. Read it again. Feel fine about it.</div>'
    '<div class="ex"><b>Active</b>Close the book and write: "Water moves through a membrane from more water to less." Open the book. You missed <em>partially permeable</em> and <em>water potential</em>. Write the full definition once from memory. Then answer: what happens to a potato chip in strong salt solution, and why?</div>'
    '<p>The second version takes about the same time, and you now know exactly which two words you would have lost marks on. Check yours against our page on <a href="/learn/osmosis-and-diffusion/">osmosis and diffusion</a>.</p>'),
   ('Examples for different subjects',
    '<div class="scroll"><table><tr><th>Subject</th><th>Instead of this</th><th>Try this</th></tr>'
    '<tr><td><b>Maths</b></td><td>Reading a worked example</td><td>Cover it, do it on a blank page, then compare line by line</td></tr>'
    '<tr><td><b>Biology</b></td><td>Highlighting a diagram</td><td>Draw it from memory and label it, with one job for each part</td></tr>'
    '<tr><td><b>Chemistry</b></td><td>Copying out equations</td><td>Write only the reactants, then finish and balance it yourself</td></tr>'
    '<tr><td><b>History</b></td><td>Rereading the chapter</td><td>Write five causes in order of importance, and defend your first choice out loud</td></tr>'
    '<tr><td><b>Languages</b></td><td>Reading a word list</td><td>See the English, say the word, then use it in a sentence</td></tr>'
    '<tr><td><b>Economics</b></td><td>Looking at a graph</td><td>Draw it, shift one curve, and explain what happens to price and quantity</td></tr>'
    '<tr><td><b>Accounting</b></td><td>Reading a finished statement</td><td>Rebuild it from the trial balance with the answer covered</td></tr></table></div>'),
   ('Active recall questions you can try now',
    '<p>Good recall questions ask for more than one word. Answer these out loud or on paper, then open the answers.</p>'
    '<ol><li><strong>Biology:</strong> What is the difference between diffusion and osmosis?</li>'
    '<li><strong>Chemistry:</strong> What holds the particles together in an ionic bond, and what is shared in a covalent bond?</li>'
    '<li><strong>Physics:</strong> What happens to the current at each point in a series circuit?</li>'
    '<li><strong>Maths:</strong> When can you use Pythagoras\' theorem, and what does it say?</li>'
    '<li><strong>Economics:</strong> Demand rises and supply stays the same. What happens to price and quantity?</li></ol>'
    '<details class="ans"><summary>Show the answers</summary><div><ol>'
    '<li>Diffusion is particles spreading from a higher to a lower concentration. Osmosis is only about water, moving through a partially permeable membrane from a higher to a lower water potential.</li>'
    '<li>Ionic: the attraction between oppositely charged ions. Covalent: atoms share pairs of electrons.</li>'
    '<li>It is the same at every point.</li>'
    '<li>Only in a right-angled triangle. The square of the longest side equals the sum of the squares of the other two: a² + b² = c².</li>'
    '<li>Both rise.</li></ol></div></details>'
    '<p>To write your own, start with <em>why</em>, <em>how</em>, <em>compare</em> or <em>what happens if</em>. A question you can answer with "yes" tests very little.</p>'),
   ('How to make active recall notes',
    '<p>Most notes are written to be read. These are written to be answered.</p>'
    '<ol><li><strong>Split the page.</strong> Draw a line about a third of the way across.</li>'
    '<li><strong>Questions on the left.</strong> One for each idea, not one for each line.</li>'
    '<li><strong>Short answers on the right.</strong> Key words and a small sketch.</li>'
    '<li><strong>Fold or cover the right side</strong> and work down the questions.</li>'
    '<li><strong>Put a dot next to each one you miss.</strong> Next time, start with the dots.</li></ol>'
    '<p>Already have pages of normal notes? Do not rewrite them. Add questions in the margin and cover the text.</p>'),
   ('How to memorise notes fast: a 20-minute routine',
    '<p>Take one page of notes, not a whole chapter.</p>'
    '<ol><li><strong>3 minutes:</strong> turn each heading into a question and write the questions on a separate sheet.</li>'
    '<li><strong>5 minutes:</strong> read the page once, looking for the answers.</li>'
    '<li><strong>6 minutes:</strong> put the notes away and answer every question on paper.</li>'
    '<li><strong>3 minutes:</strong> check, and mark the ones you missed.</li>'
    '<li><strong>3 minutes:</strong> answer only those again.</li></ol>'
    '<p>Keep the sheet of questions. Tomorrow, answer them before you open the notes. After that you can study without the book at all: on the bus, in a queue, anywhere you have the questions.</p>'
    '<div class="ex"><b>Example</b>Heading: "Factors affecting enzyme activity".<br>Questions: What are the three factors? What happens to the active site above the optimum temperature? Why does the graph level off when you add more substrate?</div>'),
   ('Mistakes that waste it',
    '<ul><li><strong>Peeking too early.</strong> Give it a real try first. Ten seconds of struggle is the useful part.</li>'
    '<li><strong>Never checking.</strong> If you do not correct mistakes, you practise them.</li>'
    '<li><strong>Doing it once.</strong> Recall works best repeated on different days. Here is <a href="/guides/spaced-repetition-schedule/">when to come back</a>.</li>'
    '<li><strong>Starting before you understand.</strong> If a topic makes no sense, get it explained first. You cannot recall what never went in.</li>'
    '<li><strong>Quitting because it feels bad.</strong> Getting things wrong in week one is the method working.</li></ul>')],
  'faqs': [
   ('What does active recall mean in simple terms?', '<p>It means testing yourself from memory. Close the book, try to remember, then check what you missed.</p>'),
   ('Is active recall better than rereading?', '<p>For anything you need to remember beyond today, yes. In the 2006 study, students who tested themselves remembered 61% after a week, against 40% for those who reread.</p>'),
   ('How do I memorise something quickly?', '<p>Read it once, close it, and say or write it. Check, then try again after a few minutes, and again tomorrow. Three short tries like that beat half an hour of reading it over and over.</p>'),
   ('How many times do I need to review something to remember it?', '<p>There is no magic number, whatever you have read about seven times. It depends on how hard it is and how long you need it. A sensible start is the next day, a few days later and a week after that. Then keep testing the ones you still get wrong.</p>'),
   ('How long should an active recall session be?', '<p>Short. Ten to twenty minutes on one topic, including checking, is plenty. Then switch topic or take a break.</p>'),
   ('Does active recall work for maths?', '<p>Yes. In maths, recalling means choosing and carrying out the method without looking. Do questions closed-book, and mix the types.</p>'),
   ('What is the difference between active recall and spaced repetition?', '<p>Active recall is <em>how</em> you review: from memory. Spaced repetition is <em>when</em>: at growing gaps. They work best together.</p>')],
  'sources': [TESTING, TESTNEWS, DUNLOSKY],
  'related': ['blurting-method', 'spaced-repetition-schedule', 'feynman-technique'],
  'end': ('Be tested by someone patient', 'After each idea, Emma asks you a question before moving on. Make a quiz or flashcards from the same lesson in one tap.')},

 {
  'slug': 'spaced-repetition-schedule', 'kind': 'study', 'nav': 'Spaced repetition',
  'seo_title': 'Spaced Repetition Schedule: When to Review for Any Exam',
  'title': 'Spaced repetition: the best schedule for your exam date',
  'desc': 'How long should you wait between reviews? Ready-made spaced repetition schedules for exams one week, one month and three months away, and why they work.',
  'card': 'Ready-made review dates for one week, one month or three months.',
  'lede': 'Spaced repetition means reviewing something just as you start to forget it, with the gaps getting longer each time. The best gap depends on one thing: how far away your exam is.',
  'answer': [
   '<strong>Exam in 1 week:</strong> learn it today, review on days 2, 5 and 6.',
   '<strong>Exam in 1 month:</strong> review on days 2, 7, 16 and 27.',
   '<strong>Exam in 3 months:</strong> review on days 3, 10, 30, 60 and 85.',
   'Every review is a test from memory, not a reread.',
   'Missed it? Start that topic again from the first gap.'],
  'sections': [
   ('Why the gap matters',
    '<p>If you review too soon, it is still fresh and the review does very little. Too late, and you are learning it from scratch. Somewhere between is a sweet spot.</p>'
    '<p>A 2008 study went looking for it. More than 1,350 people learned a set of facts, reviewed them once after a gap of up to three and a half months, and were tested up to a year later. The best gap grew as the test got further away:</p>'
    '<ul><li>For a test <strong>one week</strong> away, the best gap was about 20 to 40% of the wait: one to three days.</li>'
    '<li>For a test <strong>a few weeks</strong> away, about 20%: so roughly 6 days for a month.</li>'
    '<li>For a test <strong>a year</strong> away, about 5 to 10%: three to five weeks.</li></ul>'
    '<p>In plain terms, <strong>the longer you need to remember it, the longer you should wait before looking at it again.</strong> That is why a week of intense revision fades so quickly.</p>'),
   ('Schedules you can copy',
    '<p>Day 0 is the day you first learn the topic.</p>'
    '<div class="scroll"><table><tr><th>Exam in</th><th>Review 1</th><th>Review 2</th><th>Review 3</th><th>Review 4</th><th>Review 5</th></tr>'
    '<tr><td><b>1 week</b></td><td>Day 2</td><td>Day 5</td><td>Day 6</td><td></td><td></td></tr>'
    '<tr><td><b>1 month</b></td><td>Day 2</td><td>Day 7</td><td>Day 16</td><td>Day 27</td><td></td></tr>'
    '<tr><td><b>3 months</b></td><td>Day 3</td><td>Day 10</td><td>Day 30</td><td>Day 60</td><td>Day 85</td></tr></table></div>'
    '<p class="note">To be clear about the evidence: the study above tested a single review. These schedules are our suggestion based on its pattern plus a last look before the exam. A day either way makes little difference, so do not stress about it.</p>'),
   ('What to do in each review',
    '<ol><li>Close your notes and write or say everything you remember. Two to five minutes is enough.</li>'
    '<li>Check. Mark what you missed.</li>'
    '<li>Got nearly all of it? Move to the next gap.</li>'
    '<li>Missed a lot? Relearn it and start again at Review 1.</li></ol>'
    '<p>Reviews get quicker each time. By the third, most topics take a couple of minutes.</p>'),
   ('Doing it with paper: the Leitner box',
    '<p>You need flashcards and five envelopes or boxes.</p>'
    '<div class="scroll"><table><tr><th>Box</th><th>Review it</th></tr><tr><td><b>1</b></td><td>Every day</td></tr><tr><td><b>2</b></td><td>Every 2 days</td></tr><tr><td><b>3</b></td><td>Every 4 days</td></tr><tr><td><b>4</b></td><td>Once a week</td></tr><tr><td><b>5</b></td><td>Every 2 weeks</td></tr></table></div>'
    '<p>New cards start in box 1. Get a card right and it moves up one box. Get it wrong and it goes back to box 1. Hard cards come round often and easy ones leave you alone.</p>'),
   ('Doing it with an app',
    '<p>An app does the sums for you, one card at a time. Anki is the most powerful. Brainscape and Knowt are simpler. Chalkline, which we make, schedules cards when you rate them Again, Hard, Good or Easy, and shows what is due today. Compare them in <a href="/guides/quizlet-alternatives/">Quizlet alternatives</a>.</p>'
    '<p>An app is best for facts. For whole topics, essays and maths methods, the calendar table above works better.</p>'),
   ('The mistake almost everyone makes',
    '<p>Starting too big. If you add 100 cards on Sunday, you will have a wall of reviews by Thursday and quit. Start with one subject and 10 to 20 new cards a day. When a pile builds up, stop adding and clear it.</p>')],
  'faqs': [
   ('What is the best spaced repetition schedule?', '<p>There is no single best one, because it depends on your exam date. For an exam a month away, reviewing on about days 2, 7, 16 and 27 is a good start.</p>'),
   ('Does the 1-3-7-14 rule work?', '<p>It is a sensible rule of thumb for an exam a few weeks away. For something you need in a year, the gaps should be longer.</p>'),
   ('What if I miss a review day?', '<p>Do it the next day and carry on. A late review is still worth much more than none.</p>'),
   ('Can I use spaced repetition with only a week left?', '<p>Yes. Review after two days, again on day five, and once more the day before. Even that beats doing it all in one evening.</p>')],
  'sources': [SPACING, DUNLOSKY],
  'related': ['active-recall', 'anki-vs-quizlet', 'revision-timetable'],
  'end': ('Let something else keep track', 'Make cards from any topic or your own notes, and Chalkline tells you what is due today.')},

 {
  'slug': 'blurting-method', 'kind': 'study', 'nav': 'Blurting method',
  'seo_title': 'The Blurting Method: How to Do It, With an Example',
  'title': 'The blurting method, step by step',
  'desc': 'Blurting means writing all you remember about a topic, then checking what you missed. Four steps, a worked example on photosynthesis, and when not to use it.',
  'card': 'Four steps and a full worked example on photosynthesis.',
  'lede': 'Blurting is revision with nothing but a pen and a blank page. You write down everything you can remember about a topic, check it against your notes, and add what you missed in another colour. The gaps tell you exactly what to study.',
  'answer': [
   '<strong>Read</strong> one small topic for 5 to 10 minutes.',
   '<strong>Close</strong> your notes and write everything you remember, messy and fast.',
   '<strong>Check</strong> it and add what you missed in a different colour.',
   '<strong>Repeat</strong> on a new page, looking only at the coloured parts, until there is almost no colour left.'],
  'sections': [
   ('A worked example: photosynthesis',
    '<p>Here is a realistic first try after ten minutes with the textbook.</p>'
    '<div class="ex"><b>First blurt</b>Plants make food from sunlight. Carbon dioxide + water makes glucose and oxygen. Happens in the leaf, in chloroplasts. Green stuff absorbs the light. More light = faster.</div>'
    '<p>Now open the book and check. This is what goes in with the coloured pen:</p>'
    '<ul class="miss"><li>The green pigment is <b>chlorophyll</b>.</li><li>It is an <b>endothermic</b> reaction: it takes in energy.</li><li>Balanced equation: <b>6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</b>.</li>'
    '<li>More light speeds it up <b>only until something else is limiting</b>: carbon dioxide or temperature.</li><li>Glucose is used for <b>respiration, starch, cellulose, fats and proteins</b>.</li></ul>'
    '<p>Read the coloured parts, turn the page and go again.</p>'
    '<div class="ex"><b>Second blurt, four minutes later</b>Photosynthesis is endothermic. Chlorophyll in chloroplasts absorbs light. 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Limiting factors: light, CO₂, temperature. Glucose used for respiration, stored as starch, cellulose for cell walls, fats, proteins.</div>'
    '<p>That second page would earn far more marks than the first, and it took about fifteen minutes in total. Want to try it yourself? Read our <a href="/learn/photosynthesis/">photosynthesis page</a>, close it, and blurt.</p>'),
   ('Why it works',
    '<p>Psychologists call this free recall. In a 2006 experiment, students read a passage and then wrote down what they could remember, which is blurting by another name. A week later they remembered 61% of it. Students who had spent the same time rereading remembered 40%.</p>'
    '<p>It also fixes a problem rereading hides. When the page is in front of you, everything looks familiar and you feel ready. A blank page does not let you fool yourself.</p>'),
   ('How to get more out of it',
    '<ul><li><strong>Go small.</strong> "Photosynthesis", not "biology". If it takes longer than ten minutes to write, split it.</li>'
    '<li><strong>Use the syllabus as your checklist</strong>, not just your notes. Your notes may have gaps too.</li>'
    '<li><strong>Check key words, not only ideas.</strong> Examiners give marks for words like <em>chlorophyll</em>, not "green stuff".</li>'
    '<li><strong>Keep the pages.</strong> Date them. Next week, blurt the same topic before you look.</li>'
    '<li><strong>Come back to it.</strong> Same topic after 2 days, then a week. See <a href="/guides/spaced-repetition-schedule/">when to review</a>.</li></ul>'),
   ('When not to use it',
    '<p>Blurting is brilliant for content-heavy subjects: biology, history, geography, psychology, business. It is weaker for maths and physics problems, where you need to <em>do</em> questions, though it works well for formulas and definitions. And if a topic makes no sense to you, blurting will only prove it. Get it explained first.</p>'),
   ('Blurting or flashcards?',
    '<p>Use blurting to see how a topic fits together and to find gaps. Use flashcards to nail the small facts you keep missing. A good routine is to blurt first, then turn only the coloured parts into cards. You will make ten cards instead of a hundred.</p>')],
  'faqs': [
   ('What is the blurting method?', '<p>A revision technique where you write down everything you remember about a topic without looking, then check your notes and add what you missed in a different colour.</p>'),
   ('Does blurting actually work?', '<p>Yes. It is a form of recalling from memory, which has some of the strongest evidence of any study method. In one experiment it led to 61% remembered after a week, against 40% for rereading.</p>'),
   ('How long should blurting take?', '<p>About 15 to 20 minutes a topic: up to ten to read, five to write, and a few to check and repeat.</p>'),
   ('Can I blurt on an iPad or out loud?', '<p>Yes. Handwriting on a tablet works the same way, and saying it out loud is fine as long as you check afterwards. Writing makes the gaps easier to see.</p>')],
  'sources': [TESTING, TESTNEWS, DUNLOSKY],
  'related': ['active-recall', 'feynman-technique', 'how-to-study-for-exams'],
  'end': ('Fill the gaps you find', 'Found something you cannot explain? Ask Emma. She will draw it on the whiteboard and take it step by step until you can.')},

 {
  'slug': 'feynman-technique', 'kind': 'study', 'nav': 'Feynman technique',
  'seo_title': 'The Feynman Technique: 4 Steps, With a Real Example',
  'title': 'The Feynman technique, with a real example',
  'desc': 'Explain it simply, find where you get stuck, go back, try again. How to use the Feynman technique, with a real example on inflation and when not to use it.',
  'card': 'Explain it simply, find the gap, fix it. With a real example.',
  'lede': 'If you can explain something in plain words, you understand it. If you cannot, you have just found out where your understanding stops. The Feynman technique turns that into four steps.',
  'answer': [
   '<strong>Pick</strong> one idea and write its name at the top of a page.',
   '<strong>Explain</strong> it as if to a 12-year-old. No jargon, no notes.',
   '<strong>Notice</strong> where you get vague, stuck or reach for a big word. Go back and learn that part.',
   '<strong>Simplify</strong> and explain it again, with an example of your own.'],
  'sections': [
   ('Where it comes from',
    '<p>It is named after Richard Feynman, a Nobel Prize-winning physicist famous for explaining hard ideas in everyday language. The four-step version is a popular summary by other people, not a recipe he published. It has lasted because it works on almost anything.</p>'),
   ('A real example: inflation',
    '<div class="ex"><b>First try</b>"Inflation is when the general price level rises, which reduces purchasing power."</div>'
    '<p>That sounds right, and it would pass in a textbook. Now ask what a 12-year-old would ask. <em>What is a general price level? What is purchasing power? Why does it happen?</em> If you hesitate, you have memorised a sentence, not understood an idea.</p>'
    '<div class="ex"><b>Second try</b>"Imagine a basket of normal shopping: bread, bus fare, rent. Last year it cost $100. This year the same basket costs $105. Prices have gone up 5%, so that is 5% inflation. If your pocket money stayed at $100, you can now buy less than before, even though you have the same number of dollars. It can happen because everyone wants to buy more than shops can supply, or because it got more expensive to make things, like when fuel goes up."</div>'
    '<p>Nothing in the second version is less accurate. It is longer, it has numbers, and you could answer follow-up questions from it. That is the difference examiners pay for in "explain" questions. See the full topic on our <a href="/learn/inflation/">inflation page</a>.</p>'),
   ('How to spot the gap',
    '<p>The third step is where the learning happens, and it is easy to skip. Watch for these:</p>'
    '<ul><li>You use the word itself to explain it. ("Osmosis is when osmosis happens.")</li><li>You say "basically", "sort of" or "it just does".</li><li>You reach for a technical word and could not define it.</li>'
    '<li>You can say <em>what</em> happens but not <em>why</em>.</li><li>You cannot think of an example that was not in the book.</li></ul>'
    '<p>Each one is a small, specific thing to go and look up. That is far better than "revise chapter 6".</p>'),
   ('Does it work?',
    '<p>We are not aware of strong trials of the four steps as a package. The parts are well studied, though. Explaining ideas to yourself was rated moderately useful in a major review of study techniques, and recalling without notes is one of the two best-supported methods there is. The Feynman technique makes you do both.</p>'),
   ('When to use it, and when not to',
    '<p><strong>Good for:</strong> ideas and processes. Why demand curves slope down, how vaccines work, what a derivative means.</p>'
    '<p><strong>Not so good for:</strong> plain facts. There is no way to explain your way to the date of a treaty or the symbol for tungsten. Use <a href="/guides/spaced-repetition-schedule/">spaced repetition</a> for those.</p>'
    '<p><strong>In maths:</strong> explain each line of a worked solution. "I divided both sides by 3 because I want x on its own." If you cannot say why, that is the line to work on.</p>'),
   ('Make it easier to stick with',
    '<ul><li>Say it out loud. You will hear yourself waffle.</li><li>Draw it. A diagram exposes missing pieces faster than words.</li><li>Record a one-minute voice note, then listen back tomorrow.</li>'
    '<li>Explain it to someone who will interrupt. Questions are the best gap-finder there is.</li></ul>')],
  'faqs': [
   ('What are the 4 steps of the Feynman technique?', '<p>Pick an idea, explain it in simple words without notes, find where your explanation breaks down and go back to learn that part, then simplify and explain it again.</p>'),
   ('Is the Feynman technique the same as active recall?', '<p>It includes it. You explain from memory, which is active recall, and you add the extra job of making it simple, which tests understanding as well.</p>'),
   ('How long does it take?', '<p>Around 15 to 25 minutes for one idea. If it takes longer, the idea is probably two ideas.</p>'),
   ('Can I use AI for the Feynman technique?', '<p>Yes. Explain the idea to the AI and ask it to point out what is vague or wrong, rather than asking it to explain to you. You need to be the one doing the explaining.</p>')],
  'sources': [DUNLOSKY, TESTING],
  'related': ['active-recall', 'blurting-method', 'best-ai-for-studying'],
  'end': ('Stuck at step three?', 'That is what Emma is for. Ask about the exact bit you could not explain, and she draws it until you can.')},

 {
  'slug': 'how-to-study-maths', 'kind': 'study', 'nav': 'How to study maths',
  'seo_title': 'How to Study Maths for an Exam: Practice That Works',
  'title': 'How to study maths for an exam',
  'desc': 'Why you can follow maths in class but not in the exam, and how to fix it: worked examples, mixed practice and an error log. With a practice set and answers.',
  'card': 'Why it makes sense in class but not in the exam, and the fix.',
  'lede': 'If maths makes sense in class but falls apart in the exam, you are not bad at maths. You have probably been practising in a way that hides the hardest part: working out which method to use.',
  'answer': [
   'Learn a method from one worked example, line by line.',
   'Cover it and do the same question yourself.',
   'Then <strong>mix the topics</strong>, so you have to choose the method.',
   'Log every mistake and redo that question three days later.',
   'Finish with past papers against the clock.'],
  'sections': [
   ('Why it makes sense in class and not in the exam',
    '<p>A normal homework sheet has 20 questions on the same thing. The title says "Quadratic equations", so you already know the method before you read question 1. You get faster, and it feels like learning.</p>'
    '<p>In the exam nobody tells you it is a quadratic. Choosing the method <em>is</em> the question, and you have never practised that part.</p>'
    '<p>Researchers tested this in 54 real seventh-grade classes. Everyone did the same problems. Half the classes got them in blocks, half got them mixed up. On a surprise test a month later, the mixed group scored <strong>61%</strong> and the block group <strong>38%</strong>. Only the order had changed.</p>'),
   ('Step 1: learn from one worked example',
    '<p>Take one solved question. Cover everything below the first line. Guess the next line, reveal it, and ask <em>why was that allowed?</em></p>'
    '<div class="ex"><b>Example: solve 5x − 7 = 2x + 8</b>'
    'Take 2x from both sides: 3x − 7 = 8. <em>Why? To get all the x terms on one side.</em><br>'
    'Add 7 to both sides: 3x = 15. <em>Why? To get the x term on its own.</em><br>'
    'Divide by 3: x = 5. <em>Check: 5(5) − 7 = 18 and 2(5) + 8 = 18.</em></div>'
    '<p>Now close it and solve it again from scratch. If you can, do two more like it. Two, not twenty.</p>'),
   ('Step 2: mix it up',
    '<p>Take questions from four or five different topics and shuffle them. It will feel worse and your score will drop. That is normal, and it is the point.</p>'
    '<p>Here is a set to start with. For each one, <strong>write the name of the method before you do anything else.</strong></p>'
    '<ol><li>Solve x² − 7x + 12 = 0.</li><li>A right-angled triangle has shorter sides 9 cm and 12 cm. Find the longest side.</li><li>Increase $80 by 15%.</li>'
    '<li>Solve 2x + y = 11 and x − y = 1.</li><li>Find the gradient of the line through (1, 3) and (4, 15).</li><li>A bag has 3 red and 5 blue counters. Two are taken without putting the first back. What is the probability both are red?</li></ol>'
    '<details class="ans"><summary>Show the answers</summary><div><ol><li>Factorise: (x − 3)(x − 4) = 0, so x = 3 or 4.</li><li>Pythagoras: √(81 + 144) = √225 = 15 cm.</li><li>Percentage multiplier: 80 × 1.15 = $92.</li>'
    '<li>Simultaneous equations: add them to get 3x = 12, so x = 4 and y = 3.</li><li>Gradient: (15 − 3) ÷ (4 − 1) = 4.</li><li>Probability without replacement: 3/8 × 2/7 = 6/56 = 3/28.</li></ol></div></details>'
    '<p>Need a refresher first? See <a href="/learn/quadratic-equations/">quadratics</a>, <a href="/learn/pythagoras-theorem/">Pythagoras</a>, <a href="/learn/simultaneous-equations/">simultaneous equations</a> or <a href="/learn/probability-basics/">probability</a>.</p>'),
   ('Step 3: keep an error log',
    '<p>Every wrong answer has a cause. Write it down and give it a type:</p>'
    '<div class="scroll"><table><tr><th>Type</th><th>Sounds like</th><th>Fix</th></tr>'
    '<tr><td><b>Did not know the method</b></td><td>"I had no idea where to start"</td><td>Go back to a worked example</td></tr>'
    '<tr><td><b>Picked the wrong method</b></td><td>"I used Pythagoras but it was trig"</td><td>More mixed practice</td></tr>'
    '<tr><td><b>Slip</b></td><td>"I lost a minus sign"</td><td>Write one step per line; substitute your answer back</td></tr>'
    '<tr><td><b>Misread it</b></td><td>"It wanted the perimeter"</td><td>Underline what is asked before you start</td></tr></table></div>'
    '<p>Redo each question three days later without looking. Most people find that one type makes up most of their lost marks.</p>'),
   ('Step 4: past papers, against the clock',
    '<p>In the last two weeks, do whole papers. Time them, mark them with the real mark scheme, and notice how marks are given for working. In many exams a wrong answer with clear working still earns most of the marks, and a right answer with none can lose some.</p>'),
   ('Things that do not work',
    '<ul><li>Watching someone else do maths for an hour. Pause the video and do the next line yourself.</li><li>Reading your notes. Maths is learned with a pen.</li>'
    '<li>Letting an app do your homework. In one study, students who practised with a plain AI chatbot did better in practice, then 17% worse in the exam. We cover how to avoid that in <a href="/guides/best-ai-for-maths/">the best AI for maths</a>.</li></ul>')],
  'faqs': [
   ('How can I get better at maths fast?', '<p>Do a past paper, mark it, and work only on the topics that lost you marks. Then mix those topics together in short daily sets of five or six questions.</p>'),
   ('How do you study for a maths test the night before?', '<p>Do one mixed set, fix what goes wrong, write out the formulas you need from memory, and sleep. Do not start a brand new topic.</p>'),
   ('How many maths questions should I do a day?', '<p>Six to ten mixed questions, marked and corrected, do more than thirty of the same type.</p>'),
   ('Why do I understand maths but fail tests?', '<p>Usually because you have practised one topic at a time. Tests mix topics, so the hard part is spotting the method. Mixed practice trains exactly that.</p>')],
  'sources': [MIXED, ('Bastani et al. (2025), Generative AI without guardrails can harm learning, PNAS', 'https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education'), DUNLOSKY],
  'related': ['best-ai-for-maths', 'matric-maths-paper-1-and-2', 'active-recall'],
  'end': ('Have your working marked, line by line', 'Write your solution one line at a time and Chalkline shows you the exact line where it went wrong. Then Emma explains why.')},

 {
  'slug': 'revision-timetable', 'kind': 'study', 'nav': 'Revision timetable',
  'seo_title': 'How to Make a Revision Timetable You Will Actually Follow',
  'title': 'How to make a revision timetable you will actually follow',
  'desc': 'Most revision timetables fail by day three. How to build one that survives: real hours, topics not subjects, built-in catch-up time, plus a sample week to copy.',
  'card': 'Five steps and a sample week to copy.',
  'lede': 'A revision timetable usually dies by Wednesday because it was made for a perfect person. This one leaves room for bad days, so you can miss a session and still be on track.',
  'answer': [
   'Block out real life first: school, meals, sport, sleep.',
   'Count what is left, then plan only two thirds of it.',
   'Write topics, not subjects. "Moles calculations", not "Chemistry".',
   'Give your weakest topics the most slots.',
   'Leave one empty session every few days for catching up.'],
  'sections': [
   ('Step 1: find your real hours',
    '<p>Draw a week. Cross out school, travel, meals, sport, family and sleep. What is left is your real time, and it is usually less than you hoped. That is good to know now.</p>'
    '<p>Then plan <strong>two thirds</strong> of it. If you have 15 free hours, plan 10. The rest will be eaten by a headache, a birthday, or a topic that takes twice as long.</p>'),
   ('Step 2: share the sessions out',
    '<p>Do not give every subject equal time. Score each one on two questions, from 1 to 3:</p>'
    '<ul><li><strong>Weakness:</strong> 1 is confident, 3 is worried.</li><li><strong>Weight:</strong> 1 is a small test, 3 is a big exam or one you need for your next step.</li></ul>'
    '<p>Multiply them. Bigger number, more sessions.</p>'
    '<div class="scroll"><table><tr><th>Subject</th><th>Weakness</th><th>Weight</th><th>Score</th><th>Sessions out of 12</th></tr>'
    '<tr><td>Chemistry</td><td>3</td><td>3</td><td><b>9</b></td><td>5 or 6</td></tr><tr><td>Maths</td><td>2</td><td>3</td><td><b>6</b></td><td>3 or 4</td></tr>'
    '<tr><td>English</td><td>1</td><td>3</td><td><b>3</b></td><td>2</td></tr><tr><td>Geography</td><td>2</td><td>1</td><td><b>2</b></td><td>1</td></tr></table></div>'),
   ('Step 3: write topics, not subjects',
    '<p>"Chemistry, 4 pm" is an invitation to sit down and wonder where to start. "Moles: 5 exam questions" is a job you can finish. A good entry has a topic <em>and</em> an action.</p>'
    '<div class="ex"><b>Good entries</b>Blurt the causes of World War One. Ten quadratics, mixed. Flashcards: French food. Osmosis: teach it out loud.</div>'),
   ('Step 4: bring topics back',
    '<p>A timetable that covers each topic once is a reading list. Every time you add a new topic, add it again about two days later and a week later, as a ten-minute test from memory. Here are <a href="/guides/spaced-repetition-schedule/">exact gaps for your exam date</a>.</p>'),
   ('Step 5: leave gaps on purpose',
    '<p>Put an empty "catch-up" session in every three or four days. If you are on track, take it off. If you missed something, that is where it goes. Without gaps, one bad day breaks the whole plan. With them, it does not matter.</p>'),
   ('A sample week to copy',
    '<p>This is for someone at school with two exams coming up, using 40-minute sessions.</p>'
    '<div class="scroll"><table><tr><th>Day</th><th>Session 1</th><th>Session 2</th></tr>'
    '<tr><td><b>Mon</b></td><td>Chemistry: moles, learn and 3 questions</td><td>Maths: quadratics, mixed set</td></tr>'
    '<tr><td><b>Tue</b></td><td>English: plan one essay from memory</td><td>Chemistry: bonding, blurt and fix</td></tr>'
    '<tr><td><b>Wed</b></td><td>10-minute retest: moles. Then chemistry: electrolysis</td><td>Off</td></tr>'
    '<tr><td><b>Thu</b></td><td>Maths: trigonometry, 6 questions</td><td>10-minute retest: bonding. Then catch-up</td></tr>'
    '<tr><td><b>Fri</b></td><td>Flashcards, 20 minutes</td><td>Off</td></tr>'
    '<tr><td><b>Sat</b></td><td>Chemistry past paper, timed</td><td>Mark it and write the mistakes list</td></tr>'
    '<tr><td><b>Sun</b></td><td>Fix the two worst topics from the paper</td><td>Plan next week, 15 minutes</td></tr></table></div>'),
   ('How long should each session be?',
    '<p>Whatever you will actually start. The Pomodoro method uses 25 minutes of work and 5 of rest, with a longer break after four rounds. That suits days when you really do not want to begin. For past papers and essays, 40 to 50 minutes fits better. If you keep skipping sessions, make them shorter, not fewer.</p>')],
  'faqs': [
   ('How many hours a day should I revise?', '<p>On a school day, one to two hours of focused work is realistic. On a free day, four to five hours split up with real breaks is plenty. Quality drops fast after that.</p>'),
   ('When should I start revising?', '<p>Four to eight weeks before your first exam gives you time to come back to each topic several times. If you have less, start with your weakest topic today.</p>'),
   ('Should I do one subject a day or mix them?', '<p>Mix them. Two or three subjects a day spreads each one across the week, and returning to things after a gap is what makes them stick.</p>'),
   ('What if I fall behind my timetable?', '<p>Do not restart it. Move the most important missed session into your next catch-up slot and drop the least important one. Then carry on from today.</p>')],
  'sources': [SPACING, DUNLOSKY],
  'related': ['how-to-study-for-exams', 'spaced-repetition-schedule', 'how-to-study-for-an-exam-in-one-day'],
  'end': ('Or have it made for you', 'Upload your syllabus and set your exam date. Chalkline builds a day-by-day plan and changes it as the exam gets closer. Free to use.')},
]
