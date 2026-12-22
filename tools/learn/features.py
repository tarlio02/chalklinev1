"""Feature pages at chalklinestudy.com/<slug>/ (built by build.py).

Each page targets what people actually type into Google ("AI tutor", "handwritten note taking app", "AI flashcard maker"...)
and describes ONLY what Chalkline really does. Keep them true when the app changes, and keep PRICING in step with
PAYWALL_TIERS and PLAN_LIMITS in index.html.
"""

FEATURES = [
{
 'slug': 'ai-tutor', 'nav': 'AI tutor',
 'seo_title': 'AI Tutor on a Live Whiteboard — Learn Any Topic | Chalkline',
 'title': 'An AI tutor that teaches on a live whiteboard',
 'desc': 'An AI tutor that teaches any topic one-on-one on a live whiteboard, drawing diagrams, graphs and working step by step as it explains. Start free.',
 'lede': 'Type a topic, upload your notes or snap a photo of a question. Emma, your AI tutor, teaches it to you one-on-one, drawing it out on a whiteboard while she explains, and keeps going until it clicks.',
 'board': ['Ask anything, or upload your notes', 'Emma draws it out as she explains', 'Interrupt any time to ask why', 'Check questions so it really sticks'],
 'sections': [
  ('Why a whiteboard beats a wall of text', '<p>Most AI chat apps answer with paragraphs. Real tutors pick up a pen. Chalkline teaches the way a good tutor does: every idea is <strong>drawn out live</strong> on a whiteboard while Emma explains it out loud, so you see the diagram, the graph or the working build up one step at a time, in sync with her voice.</p><p>Labelled diagrams, force diagrams, graphs that plot themselves, chemical equations, economics curves, number lines, tables and flow charts all appear on the board as she talks, and she points at each part as she explains it.</p>'),
  ('Any subject, at your level', '<p>From GCSE and high school to A-level, IB and university courses, Emma meets you where you are: biology, chemistry, physics, maths and statistics, economics, accounting, computer science, history, literature and more. Tell her your course or exam and she pitches the lesson at the right level, using the proper exam words.</p>'),
  ('Built around your own material', '<ul><li><strong>Upload your notes, slides or a textbook chapter</strong> (PDF or photos) and Emma teaches to your syllabus.</li><li><strong>Snap a photo of a question</strong> and she works through it with you on the board.</li><li><strong>Turn a syllabus into a study plan</strong>: Chalkline splits it into lessons with clear objectives and spreads them out before your exam.</li></ul>'),
  ('A tutor you can interrupt', '<p>Lost halfway through? Tap the microphone or type, and Emma stops mid-sentence, answers you, then carries on. Ask her to slow down, explain it more simply, give another example or go deeper. She checks your understanding with quick questions and quizzes, and in maths she gives you a working box and marks your working line by line, not just the final answer.</p>'),
  ('How it works', '<ol><li><strong>Share what you are working on</strong>: a topic, your notes, or a photo of a question.</li><li><strong>Get a lesson built for it</strong>, taught step by step on the whiteboard.</li><li><strong>Ask, and keep asking</strong>: Emma adapts until the idea actually clicks, then helps you lock it in with flashcards and quizzes.</li></ol>'),
 ],
 'faqs': [
  ('Is Chalkline free?', '<p>Yes. The free plan includes 20 minutes of whiteboard lessons a day, plus 3 AI quizzes and 3 flashcard sets a day. Pro and Max give you more lesson time and unlimited quizzes and flashcards. See <a href="/pricing/">pricing</a>.</p>'),
  ('Does the AI tutor do my homework for me?', '<p>Emma explains and works through problems with you so you understand them, and asks you to try the next step yourself. The goal is that you can do the next one on your own.</p>'),
  ('Which devices does it work on?', '<p>Chalkline runs in your web browser on iPad, Windows and Mac computers, Chromebooks and Android tablets and phones. You can also install it to your home screen like an app.</p>'),
  ('Can it explain my own notes?', '<p>Yes. Upload a PDF, slides or photos of your notes and Emma builds a lesson from them, teaching to your syllabus.</p>'),
 ],
},
{
 'slug': 'note-taking-app', 'nav': 'Note-taking app',
 'seo_title': 'Handwritten Note-Taking App for iPad & Stylus | Chalkline',
 'title': 'A handwritten note-taking app, with an AI tutor built in',
 'desc': 'Take handwritten notes with your Apple Pencil or stylus: pens, highlighter, lasso, PDF import and auto-tidied handwriting, next to your AI lessons.',
 'lede': 'Write with your Apple Pencil or stylus as if on paper, or type. Chalkline keeps every note next to your lessons, quizzes and flashcards, so all your studying lives in one place.',
 'board': ['Pens, highlighter, eraser, lasso', 'Lined, grid or dotted paper', 'Auto Refine tidies your handwriting', 'Import PDFs and write on top'],
 'sections': [
  ('Feels like paper', '<p>Chalkline\'s notes are built for handwriting. Write with an <strong>Apple Pencil on iPad</strong>, or any pen on a Windows touchscreen laptop, Surface or Android tablet. Choose pens and colours, a highlighter, an eraser and a lasso to move things around, on lined, grid, dotted or blank paper.</p>'),
  ('Neater than paper', '<ul><li><strong>Auto Refine</strong> tidies your handwriting as you write and snaps rough shapes into clean lines, circles and arrows.</li><li><strong>Typed text and equations</strong> sit on the same page as your ink.</li><li><strong>Import PDFs and photos</strong> of slides, worksheets or past papers and write straight on top of them.</li></ul>'),
  ('Notes that work with your lessons', '<p>Your notes are not stuck in a separate app. They live next to your whiteboard lessons, AI summaries, quizzes and flashcards, organised by course. Stuck on something you wrote? Ask Emma to teach it to you on the whiteboard.</p>'),
  ('Works where you study', '<p>Chalkline runs in the browser on iPad, Windows, Mac, Chromebook and Android, and can be installed to your home screen. Your notes sync to your account, so you can pick up on another device.</p>'),
 ],
 'faqs': [
  ('Does it work with Apple Pencil?', '<p>Yes. Chalkline\'s notes are designed for Apple Pencil on iPad, with pens, a highlighter, an eraser and a lasso.</p>'),
  ('Can I use it on a Windows laptop?', '<p>Yes. Open Chalkline in your browser, or install it as an app, and write with your laptop\'s pen or type with the keyboard.</p>'),
  ('Can I write on PDFs?', '<p>Yes. Import a PDF or photo and annotate it with your pen, highlighter and typed notes. See <a href="/pdf-annotator/">PDF annotation</a>.</p>'),
  ('Is the note-taking app free?', '<p>Yes, notes are included on the free plan.</p>'),
 ],
},
{
 'slug': 'pdf-annotator', 'nav': 'PDF annotator',
 'seo_title': 'Annotate PDFs Online with a Pen or Stylus | Chalkline',
 'title': 'Annotate PDFs with your pen, then have them explained',
 'desc': 'Write and highlight on lecture slides, worksheets and past papers with your stylus, then ask an AI tutor to explain the parts you are stuck on.',
 'lede': 'Bring in your lecture slides, worksheets or past papers as PDFs and write straight on top of them. When a page stops making sense, Emma can teach it to you on the whiteboard.',
 'board': ['Import a PDF or a photo', 'Write and highlight with your pen', 'Add typed notes and equations', 'Stuck? Ask Emma to explain it'],
 'sections': [
  ('Write on your slides and past papers', '<p>Import a PDF and every page opens in your notes, ready to mark up with a pen or Apple Pencil: underline, circle, highlight and scribble in the margins exactly as you would on paper. Add typed text and equations alongside your ink.</p>'),
  ('From annotation to understanding', '<p>Annotating is only half the job. Upload the same document to a lesson and Emma reads it, finds the learning objectives and teaches them to you step by step on a live whiteboard, at your level. Turn it into flashcards and a quiz to check it has stuck.</p>'),
  ('Good for', '<ul><li>Lecture slides you need to make sense of before an exam</li><li>Worksheets and problem sets</li><li>Past papers, with your working written on top</li><li>Reading lists and articles you want to highlight</li></ul>'),
 ],
 'faqs': [
  ('Do I need to install anything?', '<p>No. Chalkline runs in your web browser on iPad, Windows, Mac, Chromebook and Android. You can install it to your home screen if you like.</p>'),
  ('Can I annotate photos too?', '<p>Yes. Import a photo of a page or a whiteboard and write on it the same way.</p>'),
  ('Can the AI explain my PDF?', '<p>Yes. Upload the PDF to a lesson and Emma teaches from it on the whiteboard, or builds a study plan from a syllabus.</p>'),
 ],
},
{
 'slug': 'ai-flashcard-maker', 'nav': 'Flashcard maker',
 'seo_title': 'AI Flashcard Maker with Spaced Repetition | Chalkline',
 'title': 'An AI flashcard maker with spaced repetition',
 'desc': 'Make flashcards in seconds from any topic or your notes, then review with spaced repetition so each card returns just before you would forget it.',
 'lede': 'Chalkline turns what you are studying into flashcards and schedules each card just before you would forget it, so revision takes minutes a day instead of hours before the exam.',
 'board': ['Cards from any topic or your notes', 'Again, Hard, Good or Easy', 'Each card comes back on time', 'Streaks keep you going'],
 'sections': [
  ('Flashcards in seconds', '<p>Give Chalkline a topic, your notes or a finished lesson and it writes a set of clear question-and-answer cards for you, at the level of your course. No more hours spent typing cards before you can start revising.</p>'),
  ('Spaced repetition that adapts to you', '<p>After each card, rate it <strong>Again, Hard, Good or Easy</strong>. Cards you find hard come back soon; cards you know well wait longer. Spaced repetition and active recall are two of the best-supported study techniques there are, and Chalkline does the scheduling for you, showing what is due today.</p>'),
  ('Part of your whole study routine', '<p>Flashcards sit next to your lessons, notes and quizzes. Reviews count toward your daily streak, and as your exam gets close, your study plan shifts toward card review. If a card keeps tripping you up, ask Emma to teach that idea again on the whiteboard.</p>'),
 ],
 'faqs': [
  ('Is the flashcard maker free?', '<p>Yes. The free plan includes 3 AI flashcard sets a day. Pro and Max make unlimited sets. See <a href="/pricing/">pricing</a>.</p>'),
  ('What is spaced repetition?', '<p>A way of reviewing where each card is shown again just before you are likely to forget it. The gaps grow as you learn the card, which makes memories last with less total study time.</p>'),
  ('Can I make flashcards from my own notes?', '<p>Yes. Make a set from your notes or uploaded material, or from a lesson you just had.</p>'),
 ],
},
{
 'slug': 'ai-quiz-generator', 'nav': 'Quiz generator',
 'seo_title': 'AI Quiz Generator: Practice Quizzes & Exam Papers | Chalkline',
 'title': 'An AI quiz generator for practice quizzes and exam papers',
 'desc': 'Generate practice quizzes and exam-style papers on any topic or your own notes, with instant marking, explanations and progress tracking.',
 'lede': 'Testing yourself is one of the best ways to learn. Chalkline writes practice quizzes and exam-style papers on any topic or your own material, marks them, and explains what you got wrong.',
 'board': ['Any topic, or your own notes', 'Timed quiz or exam paper', 'Marked, with explanations', 'See what still needs work'],
 'sections': [
  ('Practice on anything', '<p>Pick a topic, a course or upload your notes and choose how long you have. Chalkline writes a quiz at the level of your course: multiple choice, short answers and calculations, or a formal <strong>exam-style paper</strong> that tests real understanding.</p>'),
  ('Feedback that teaches', '<p>Every answer is marked straight away with a clear explanation of why it is right or wrong. Get stuck on a question type? Open it in a lesson and Emma teaches it on the whiteboard, then try again.</p>'),
  ('Know what to revise next', '<p>Your results feed your progress page, which shows the topics you have mastered and the ones that still need work, so your next study session goes where it counts. In exam mode, your plan moves from lessons to quizzes to final review as the date gets closer.</p>'),
 ],
 'faqs': [
  ('Is the quiz generator free?', '<p>Yes. The free plan includes 3 AI quizzes or exam papers a day, and Pro and Max are unlimited. See <a href="/pricing/">pricing</a>.</p>'),
  ('Can it make a quiz from my lecture notes?', '<p>Yes. Upload your notes or slides and the questions are written from that material.</p>'),
  ('What levels does it cover?', '<p>From high school and GCSE up to A-level, IB and university courses. Tell it your course and it pitches the questions to match.</p>'),
 ],
},
{
 'slug': 'study-planner', 'nav': 'Study planner',
 'seo_title': 'AI Study Planner & Exam Countdown | Chalkline',
 'title': 'An AI study planner that turns your syllabus into lessons',
 'desc': 'Upload your syllabus and get a day-by-day plan of lessons, quizzes and flashcard reviews that counts down to your exam date.',
 'lede': 'Tell Chalkline when your exam is and what it covers. It builds a day-by-day plan of lessons, quizzes and flashcard reviews, and adjusts as the date gets closer.',
 'board': ['Upload your syllabus', 'Lessons with clear objectives', 'Exam countdown', 'Learn → practise → final review'],
 'sections': [
  ('From syllabus to schedule', '<p>Upload a syllabus, a course outline or your notes. Chalkline reads it, breaks it into lessons with clear learning objectives, and spreads them across the days before your exam. Open any lesson and Emma teaches it on the whiteboard.</p>'),
  ('An exam countdown that changes the plan', '<p>Set your exam date and the plan shifts with it: <strong>learn</strong> with lessons and summaries first, then <strong>practise</strong> with quizzes, then a <strong>final review</strong> of flashcards in the last days.</p>'),
  ('See your progress', '<p>Every lesson, quiz, note and card review counts toward your streak and your progress page, which shows the topics you have nailed and the ones that need another look.</p>'),
 ],
 'faqs': [
  ('Is the study planner free?', '<p>Yes, you can build a study plan on the free plan. Lesson time is limited to 20 minutes a day on Free, and longer on Pro and Max. See <a href="/pricing/">pricing</a>.</p>'),
  ('Can I change the plan?', '<p>Yes. Move your exam date or add material and the plan adjusts.</p>'),
 ],
},
{
 'slug': 'ai-homework-helper', 'nav': 'Homework helper',
 'seo_title': 'AI Homework Helper: Snap a Photo, Learn the Method | Chalkline',
 'title': 'An AI homework helper that teaches you the method',
 'desc': 'Snap a photo of a homework question and an AI tutor works through it step by step on a whiteboard, then marks your own working line by line.',
 'lede': 'Stuck on a question? Snap a photo or type it in. Emma works through it with you on the whiteboard, step by step, and then hands you a similar one to try yourself.',
 'board': ['Snap a photo or type the question', 'Worked step by step, out loud', 'You try the next step', 'Your working marked line by line'],
 'sections': [
  ('Help that teaches, not just answers', '<p>Copying an answer does not help in the exam. Chalkline explains the <strong>method</strong>: Emma sets the question out on the whiteboard, works through it step by step while she explains, and points at every line as she goes. Then she asks you to try the next step yourself.</p>'),
  ('Maths, with your working marked', '<p>For maths questions you get a working box. Write your working line by line and Chalkline checks each line, so you find out exactly where a mistake crept in, not just that the final answer was wrong.</p>'),
  ('Every subject', '<p>Maths and statistics, physics and chemistry calculations, biology diagrams, economics graphs, essay plans and more. Snap a worksheet, a textbook page or a past paper question.</p>'),
 ],
 'faqs': [
  ('Can I upload a photo of my homework?', '<p>Yes. Use the attach button to add a photo or PDF, and Emma reads the question and works through it with you.</p>'),
  ('Is it free?', '<p>Yes, with 20 minutes of whiteboard lessons a day on the free plan. See <a href="/pricing/">pricing</a>.</p>'),
 ],
},
]

# The pricing page. Keep in step with PAYWALL_TIERS and PLAN_LIMITS in index.html.
PRICING = {
 'slug': 'pricing', 'nav': 'Pricing',
 'seo_title': 'Pricing: Free, Pro and Max Plans | Chalkline',
 'title': 'Simple pricing. Start free.',
 'desc': 'Chalkline is free to start: 20 minutes of AI whiteboard lessons a day, 3 quizzes and 3 flashcard sets. Pro from $12.99 a month, or Max with no usage limits.',
 'lede': 'Start learning free, no credit card needed. Upgrade when you want more time with Emma.',
 'plans': [
  ('Free', '$0', 'forever', ['20 minutes of whiteboard lessons a day', '3 AI quizzes or exam papers a day', '3 AI flashcard sets a day', 'Handwritten notes and PDF annotation', 'Up to 3 courses']),
  ('Pro', '$12.99', 'a month, or $59.99 a year', ['3 hours of whiteboard lessons a day', 'Unlimited quizzes and exam papers', 'Unlimited flashcard sets', 'Unlimited courses', 'Weekly plan also available']),
  ('Max', '$19.99', 'a month, or $89.99 a year', ['No usage limits', 'Unlimited lessons, quizzes and flashcards', 'Everything in Pro', 'Weekly plan also available']),
 ],
 'faqs': [
  ('Do I need a credit card to start?', '<p>No. The free plan needs no card.</p>'),
  ('Can I cancel any time?', '<p>Yes. Paid plans can be cancelled at any time from your account.</p>'),
  ('What currency are the prices in?', '<p>US dollars. Your bank converts them at its usual rate.</p>'),
 ],
}
