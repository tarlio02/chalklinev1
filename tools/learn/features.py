"""Feature pages at chalklinestudy.com/<slug>/ (built by build.py).

Each page targets what people actually type into Google ("AI tutor", "handwritten note taking app", "AI flashcard maker"...)
and describes ONLY what Chalkline really does. Keep them true when the app changes, and keep PRICING in step with
PAYWALL_TIERS and PLAN_LIMITS in index.html.
"""

FEATURES = [
{
 'slug': 'ai-tutor', 'nav': 'AI tutor',
 'seo_title': 'Free AI Tutor for Students: Learn Any Topic | Chalkline',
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
{
 'slug': 'ai-whiteboard', 'nav': 'AI whiteboard',
 'seo_title': 'AI Whiteboard Tutor: Watch Any Topic Drawn Out Live | Chalkline',
 'title': 'An AI whiteboard tutor that draws while it explains',
 'desc': 'An AI whiteboard tutor: diagrams, graphs, equations and worked solutions are drawn live on the board in sync with the explanation. Free to start.',
 'lede': 'Chalkline\'s whiteboard is where the teaching happens. Ask about any topic and Emma, the AI tutor, writes and draws it out stroke by stroke while she explains it out loud, just like a tutor with a pen.',
 'board': ['Diagrams drawn as she talks', 'Graphs that plot themselves', 'Working written line by line', 'She points at each part'],
 'sections': [
  ('Drawn live, in sync with the explanation', '<p>Nothing appears all at once. Each line of working, label and arrow is written onto the board <strong>as Emma says it</strong>, so your eyes and ears follow the same step. When she refers back to something, she points at it on the board.</p>'),
  ('What she can draw', '<ul><li><strong>Labelled diagrams</strong>: cells, the heart, circuits, apparatus</li><li><strong>Graphs</strong> that plot themselves, from y = mx + c to supply and demand curves</li><li><strong>Equations and worked solutions</strong>, one line at a time</li><li><strong>Chemical equations</strong>, force diagrams, number lines, tables and flow charts</li></ul>'),
  ('A whiteboard you can talk to', '<p>Tap to talk or type at any moment and Emma stops, answers, and carries on from where she was. Ask for another example, a simpler explanation or more depth, and the board updates to match. Earlier parts of the board stay on screen, so she can build on them.</p>'),
  ('Keep what you learned', '<p>After a lesson, turn it into flashcards or a quiz, and keep your own handwritten notes next to it. Everything is organised by course.</p>'),
 ],
 'faqs': [
  ('Is the AI whiteboard free?', '<p>Yes. The free plan includes 20 minutes of whiteboard lessons a day. Pro and Max give you more. See <a href="/pricing/">pricing</a>.</p>'),
  ('Can I draw on the whiteboard myself?', '<p>For maths questions you get a working box to write your own working, which is marked line by line. For freehand notes, use Chalkline\'s <a href="/note-taking-app/">handwritten notes</a>.</p>'),
  ('Does it work on an iPad?', '<p>Yes. Chalkline runs in the browser on iPad, Windows, Mac, Chromebook and Android.</p>'),
 ],
},
{
 'slug': 'ai-tutor-that-talks', 'nav': 'Talking AI tutor',
 'seo_title': 'AI Tutor That Talks to You, Out Loud | Chalkline',
 'title': 'An AI tutor that talks to you, and listens',
 'desc': 'Emma, Chalkline\'s AI tutor, explains out loud while she draws on a whiteboard. Tap to talk to interrupt with a question at any time. Free to start.',
 'lede': 'Reading walls of text is tiring. Emma speaks her explanations out loud while she draws them on the whiteboard, and you can talk back with your own voice whenever you have a question.',
 'board': ['Explains out loud', 'Draws in sync with her voice', 'Tap to talk, any time', 'Captions if you need them'],
 'sections': [
  ('Listen, watch, understand', '<p>Every lesson is spoken. Emma explains each idea in a natural voice while the matching diagram or working appears on the board, so you hear and see the same step together. It feels much more like a real tutoring session than reading a chat.</p>'),
  ('Talk back with your voice', '<p>Confused? Tap the microphone and just ask. Emma stops mid-sentence, answers your question out loud, then picks up where she left off. Prefer typing? You can do that too.</p>'),
  ('Your choice of sound', '<p>Turn the voice off when you are somewhere quiet and read along instead, or keep it on and follow with captions. Lessons work either way.</p>'),
 ],
 'faqs': [
  ('Is the talking AI tutor free?', '<p>Yes. The free plan includes 20 minutes of spoken whiteboard lessons a day. See <a href="/pricing/">pricing</a>.</p>'),
  ('Can I ask questions by voice?', '<p>Yes. Tap to talk, ask your question, and Emma answers out loud. Your browser will ask for microphone permission the first time.</p>'),
  ('Can I use it without sound?', '<p>Yes. Switch the voice off and follow the board and text instead.</p>'),
 ],
},
{
 'slug': 'ai-notes-summarizer', 'nav': 'AI notes summarizer',
 'seo_title': 'AI Notes Summarizer for Students: PDF, Photo or Topic | Chalkline',
 'title': 'An AI notes summarizer for students',
 'desc': 'Turn a PDF, photos of your notes or textbook, or just a topic into clear revision notes: brief, standard or detailed. Copy them or download a PDF.',
 'lede': 'Got a 40-page PDF or a stack of slides? Chalkline\'s AI Notes turns them into clear, organised revision notes in about a minute, at the length you choose.',
 'board': ['Upload a PDF or up to 6 photos', 'Or just type a topic', 'Brief, standard or detailed', 'Copy or download as a PDF'],
 'sections': [
  ('Three ways in', '<ul><li><strong>PDF</strong>: lecture slides, handouts or a textbook chapter.</li><li><strong>Photos</strong>: snap up to 6 pages of your notes, slides or a textbook.</li><li><strong>Topic</strong>: type what you need, such as "Photosynthesis: the light-dependent reactions".</li></ul><p>Add your level, exam board or what to focus on, and the notes are pitched to match.</p>'),
  ('Pick the length', '<p>Choose <strong>Brief</strong> for a quick overview, <strong>Standard</strong> for everyday revision, or <strong>Detailed</strong> when you need the full picture. Detailed notes can take up to a minute.</p>'),
  ('Then actually learn it', '<p>Notes are filed under your course, so you can find them again. Copy them, download them as a PDF, or open the topic in a whiteboard lesson and have Emma teach it to you, then test yourself with a quiz or flashcards.</p>'),
 ],
 'faqs': [
  ('Is the AI notes summarizer free?', '<p>Yes, AI Notes is included on the free plan. Sign in to save your notes and come back to them.</p>'),
  ('Can it summarise a PDF?', '<p>Yes. Drop in a PDF and choose brief, standard or detailed notes.</p>'),
  ('Can I summarise photos of my handwritten notes?', '<p>Yes. Take or choose up to 6 photos of your notes, slides or textbook pages.</p>'),
 ],
},
{
 'slug': 'ai-tutor-gcse', 'nav': 'GCSE AI tutor', 'topics': 'GCSE',
 'seo_title': 'AI Tutor for GCSE: Free Revision Help on a Whiteboard | Chalkline',
 'title': 'An AI tutor for GCSE revision',
 'desc': 'A free AI tutor for GCSE maths, biology, chemistry, physics and more. Emma teaches each topic on a live whiteboard, then tests you with exam-style quizzes.',
 'lede': 'Revising for your GCSEs? Tell Emma your subject, tier and exam board, and she teaches each topic on a live whiteboard using the words examiners look for, then checks you have got it.',
 'board': ['Your subject, tier and exam board', 'Taught step by step on the board', 'Exam-style quizzes and papers', 'A plan that counts down to the exam'],
 'sections': [
  ('Pitched at GCSE', '<p>Emma pitches every lesson at your level. Tell her you are on Higher or Foundation maths, Triple or Combined Science, and which exam board, and she keeps to what you need, with the key terms examiners want to see.</p>'),
  ('Learn it, then prove it', '<ul><li><strong>Lessons</strong> drawn out on the whiteboard, with diagrams, graphs and worked examples.</li><li><strong>Exam-style quizzes and papers</strong>, marked with explanations.</li><li><strong>Flashcards</strong> with spaced repetition for definitions and equations.</li><li><strong>Maths working</strong> marked line by line, so you see exactly where you slipped.</li></ul>'),
  ('Revise to a plan', '<p>Upload your specification or list your topics, set your exam date, and Chalkline builds a revision plan that moves from learning to practice to final review as the exam gets closer.</p>'),
  ('Use your own past papers', '<p>Snap a photo of a past-paper question you are stuck on and Emma works through it with you on the board, then gives you a similar one to try.</p>'),
 ],
 'faqs': [
  ('Is the GCSE AI tutor free?', '<p>Yes. The free plan includes 20 minutes of whiteboard lessons a day, plus 3 quizzes and 3 flashcard sets a day. See <a href="/pricing/">pricing</a>.</p>'),
  ('Which GCSE subjects does it cover?', '<p>Maths, biology, chemistry, physics, combined science and many more, including economics, computer science, history and English.</p>'),
  ('Does it follow my exam board?', '<p>Tell Emma your exam board and tier and she pitches the lesson to that course. You can also upload your specification so your plan covers exactly what you will be examined on.</p>'),
 ],
},
{
 'slug': 'ai-tutor-a-level', 'nav': 'A level AI tutor', 'topics': 'A level',
 'seo_title': 'AI Tutor for A Levels: Maths, Sciences & Economics | Chalkline',
 'title': 'An AI tutor for A level',
 'desc': 'An AI tutor for A level maths, biology, chemistry, physics and economics. Emma works through each topic on a live whiteboard and marks your working.',
 'lede': 'A levels move fast. Emma teaches each topic on a live whiteboard, from calculus and organic mechanisms to the AD–AS model, at A level depth, and keeps going until it makes sense.',
 'board': ['A level depth, your exam board', 'Derivations and graphs drawn live', 'Your maths working marked', 'Exam papers on demand'],
 'sections': [
  ('Depth when you need it', '<p>Ask Emma to go further and she will: derivations, multi-step calculations, mechanisms and evaluation points, drawn out on the board one step at a time. Ask her to go back a step and she will do that too.</p>'),
  ('Practise like the real thing', '<p>Generate exam-style papers on any topic, marked with explanations. In maths, write your working in the working box and every line is checked, so you find the exact step where it went wrong.</p>'),
  ('Built around your course', '<p>Upload your specification, lecture slides or textbook chapters and Emma teaches from them. Set your exam dates and Chalkline spreads the work into a day-by-day plan.</p>'),
 ],
 'faqs': [
  ('Is the A level AI tutor free?', '<p>Yes. The free plan includes 20 minutes of whiteboard lessons a day. Pro gives you 3 hours a day. See <a href="/pricing/">pricing</a>.</p>'),
  ('Which A level subjects does it cover?', '<p>Maths and further maths, biology, chemistry, physics, economics and many more. Tell Emma your subject and exam board.</p>'),
  ('Can it help with essay subjects?', '<p>Yes. Emma can explain theories, plan essays and give evaluation points for subjects like economics, history and psychology.</p>'),
 ],
},
{
 'slug': 'ai-maths-tutor', 'nav': 'AI maths tutor', 'topics': 'Maths',
 'seo_title': 'AI Maths Tutor: Step-by-Step on a Whiteboard, Free | Chalkline',
 'title': 'An AI maths tutor that marks your working',
 'desc': 'A free AI maths tutor: every method worked step by step on a live whiteboard, graphs drawn as she explains, and your own working marked line by line.',
 'lede': 'Maths is learned by doing. Emma shows you the method on the whiteboard one line at a time, then gives you a working box and marks every line you write, so you know exactly where it went wrong.',
 'board': ['Methods written line by line', 'Graphs plotted live', 'You write your working', 'Every line marked'],
 'sections': [
  ('See every step', '<p>Algebra, quadratics, trigonometry, calculus, statistics: each method is written on the board one line at a time while Emma explains why each step works. Graphs plot themselves as she talks.</p>'),
  ('Your working, marked line by line', '<p>Most apps only check the final answer. Chalkline gives you a working box: write your solution line by line and each line is checked, so you see the exact step where a mistake crept in, and how to fix it.</p>'),
  ('Stuck on a question?', '<p>Snap a photo of a homework or past-paper question and Emma works through it with you, then gives you a similar one to try on your own.</p>'),
 ],
 'faqs': [
  ('Is the AI maths tutor free?', '<p>Yes, with 20 minutes of whiteboard lessons a day on the free plan. See <a href="/pricing/">pricing</a>.</p>'),
  ('What levels of maths does it cover?', '<p>From early secondary and GCSE to A level, further maths and university maths and statistics.</p>'),
  ('Can I photograph a maths question?', '<p>Yes. Attach a photo or PDF and Emma reads the question and works through it with you.</p>'),
 ],
},
{
 'slug': 'ai-chemistry-tutor', 'nav': 'AI chemistry tutor', 'topics': 'Chemistry',
 'seo_title': 'AI Chemistry Tutor: Equations, Moles & More, Free | Chalkline',
 'title': 'An AI chemistry tutor on a live whiteboard',
 'desc': 'A free AI chemistry tutor that draws equations, diagrams and calculations on a live whiteboard as it explains: moles, bonding, electrolysis, organic and more.',
 'lede': 'Chemistry is full of things you cannot see. Emma draws them for you: atoms and bonds, balanced equations, electrode reactions and every step of a moles calculation, while she explains out loud.',
 'board': ['Balanced equations, step by step', 'Moles calculations worked through', 'Bonding and structure diagrams', 'Exam-style practice'],
 'sections': [
  ('Calculations, one step at a time', '<p>Moles, concentrations, reacting masses, titrations and percentage yield are written out line by line, with the units, so you can follow and repeat the method.</p>'),
  ('See the invisible', '<p>Dot-and-cross diagrams, lattices, electrode half equations and organic structures are drawn on the board as Emma explains what is happening to the particles.</p>'),
  ('Practise and remember', '<p>Generate exam-style quizzes on any topic, make flashcards for tests and definitions, and snap a photo of a question you are stuck on.</p>'),
 ],
 'faqs': [
  ('Is the AI chemistry tutor free?', '<p>Yes, with 20 minutes of whiteboard lessons a day on the free plan. See <a href="/pricing/">pricing</a>.</p>'),
  ('Does it cover organic chemistry?', '<p>Yes, from alkanes and alkenes at GCSE to reaction mechanisms at A level and beyond.</p>'),
 ],
},
{
 'slug': 'ai-biology-tutor', 'nav': 'AI biology tutor', 'topics': 'Biology',
 'seo_title': 'AI Biology Tutor: Labelled Diagrams, Explained Live | Chalkline',
 'title': 'An AI biology tutor that draws the diagrams',
 'desc': 'A free AI biology tutor that draws labelled diagrams and processes on a live whiteboard as it explains: cells, the heart, genetics, the immune system and more.',
 'lede': 'Biology is about processes and structures. Emma draws them as she explains: labelled cells, the heart, Punnett squares and step-by-step processes like protein synthesis, using the key words examiners want.',
 'board': ['Labelled diagrams drawn live', 'Processes step by step', 'Key terms examiners want', 'Flashcards for definitions'],
 'sections': [
  ('Diagrams you can follow', '<p>Cells, organs, the heart and circulation, the nervous system and more are drawn and labelled on the board one part at a time while Emma explains what each part does.</p>'),
  ('Processes in order', '<p>Long processes like respiration, photosynthesis, protein synthesis and the immune response are broken into clear steps, so you can explain them in the right order in the exam.</p>'),
  ('Remember the words', '<p>Biology marks depend on precise terms. Make flashcards from any lesson and review them with spaced repetition, then test yourself with exam-style questions.</p>'),
 ],
 'faqs': [
  ('Is the AI biology tutor free?', '<p>Yes, with 20 minutes of whiteboard lessons a day on the free plan. See <a href="/pricing/">pricing</a>.</p>'),
  ('Which levels does it cover?', '<p>GCSE, A level, IB and university biology. Tell Emma your course and she pitches the lesson to match.</p>'),
 ],
},
{
 'slug': 'ai-physics-tutor', 'nav': 'AI physics tutor', 'topics': 'Physics',
 'seo_title': 'AI Physics Tutor: Equations & Diagrams Explained Live | Chalkline',
 'title': 'An AI physics tutor on a live whiteboard',
 'desc': 'A free AI physics tutor that draws force diagrams, circuits and graphs on a live whiteboard and works through every calculation with units, step by step.',
 'lede': 'Physics clicks when you can see it. Emma draws the force diagram, the circuit or the graph, then works through the calculation line by line, with the right equation and units.',
 'board': ['Force diagrams and circuits', 'Choose the right equation', 'Calculations with units', 'Graphs plotted live'],
 'sections': [
  ('From picture to equation', '<p>Every problem starts with a clear diagram on the board: forces, circuits, waves or energy transfers. Then Emma shows which equation to use and why, and substitutes the numbers one step at a time.</p>'),
  ('Graphs that make sense', '<p>Distance–time, velocity–time and current–voltage graphs are plotted live, and Emma shows you how to read gradients and areas from them.</p>'),
  ('Practise the maths', '<p>Generate exam-style calculation questions, write your working, and snap a photo of any question you are stuck on.</p>'),
 ],
 'faqs': [
  ('Is the AI physics tutor free?', '<p>Yes, with 20 minutes of whiteboard lessons a day on the free plan. See <a href="/pricing/">pricing</a>.</p>'),
  ('Which levels does it cover?', '<p>GCSE, A level, IB and university physics.</p>'),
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
