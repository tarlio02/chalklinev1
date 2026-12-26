"""Study articles on the blog (/blog/<slug>/), built by build.py. Same shape as the guides.

Every number comes from the study it links to, with its limits stated. Worked examples have been checked. Keep it that way.
"""
from guides_study import TESTING, DUNLOSKY

BASTANI = ('Bastani et al. (2025), Generative AI without guardrails can harm learning, PNAS', 'https://papers.ssrn.com/abstract=4895486')
WHARTON = ('Wharton: the same study in plain English', 'https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education')
FADING = ('Renkl, Atkinson and Maier (2000), From studying examples to solving problems: fading worked-out solution steps helps learning', 'https://escholarship.org/uc/item/81b9j9hs')
FADING2 = ('Renkl and Atkinson (2002), From example study to problem solving: smooth transitions help learning, Journal of Experimental Education', 'https://typeset.io/pdf/from-example-study-to-problem-solving-smooth-transitions-15tfd8h0l4.pdf')
DRAWING = ('Wammes, Meade and Fernandes (2016), The drawing effect, Quarterly Journal of Experimental Psychology', 'https://uwspace.uwaterloo.ca/items/a8b52734-18f3-4527-8be2-008a105c85f2')
DRAWNEWS = ('University of Waterloo: the same study in plain English', 'https://uwaterloo.ca/news/news/need-remember-something-better-draw-it-study-finds')
EDUTOPIA = ('Edutopia: The science of drawing and memory', 'https://www.edutopia.org/article/science-drawing-and-memory')

POSTS = [
 {
  'slug': 'how-to-study-with-ai', 'base': 'blog', 'kind': 'blog', 'nav': 'How to study with AI', 'published': '2026-12-26',
  'seo_title': 'How to Study with AI Without It Thinking for You',
  'title': 'How to study with AI without letting it think for you',
  'desc': 'In one study, students with a chatbot did 48% better in practice, then 17% worse in the exam. How to use an AI study tool so the learning stays in your head.',
  'card': 'Better homework, worse exam: why it happens, and how to avoid it.',
  'lede': 'An AI can finish your homework in seconds. That is the problem. Used one way it leaves you with nothing on exam day. Used another way it is a patient tutor. The difference is who does the thinking.',
  'answer': [
   'Try the question yourself first, even if you only get one line in.',
   'Ask for a hint or the next step, never the whole answer.',
   'Close the chat and do the question again from a blank page.',
   'If you cannot do it without the AI, you have not learned it yet.'],
  'sections': [
   ('What happened when 1,000 students got an AI',
    '<p>Researchers gave almost a thousand high school maths students in Turkey different kinds of help while they practised. One group had a chatbot much like ChatGPT. One had a tutor version, set up with teachers to give hints instead of answers. One had only their textbook and notes. Then everyone sat an exam with no AI.</p>'
    '<div class="scroll"><table><tr><th>Compared with textbook only</th><th>In practice</th><th>In the exam</th></tr>'
    '<tr><td><b>Ordinary chatbot</b></td><td>48% better</td><td>17% worse</td></tr>'
    '<tr><td><b>Tutor that gives hints</b></td><td>127% better</td><td>About the same</td></tr></table></div>'
    '<p>Two things stand out. The chatbot group looked like they were doing well right up to the exam. And even the hint-giving tutor did not raise exam marks by itself; it only avoided the damage. The learning still has to come from you.</p>'
    '<p>Students in the study were also too optimistic about how much they had learned. If a session with an AI felt easy, be suspicious.</p>'),
   ('The try, hint, redo routine',
    '<ol><li><strong>Try.</strong> Give the question three honest minutes. Write down what you know and where you got stuck.</li>'
    '<li><strong>Hint.</strong> Tell the AI your attempt and ask for the next step only.</li>'
    '<li><strong>Redo.</strong> Finish it, then close the chat and solve the same question again on blank paper.</li>'
    '<li><strong>Stretch.</strong> Ask for a similar question with different numbers. Do that one alone.</li></ol>'
    '<p>The third step is the one people skip, and it is the one that tells you the truth.</p>'),
   ('What to ask, word for word',
    '<div class="scroll"><table><tr><th>Instead of</th><th>Ask</th></tr>'
    '<tr><td>"Solve this"</td><td>"Here is my attempt. Which line is the first mistake? Do not fix it for me."</td></tr>'
    '<tr><td>"Explain photosynthesis"</td><td>"Ask me five questions about photosynthesis, one at a time, and correct me."</td></tr>'
    '<tr><td>"Write my essay"</td><td>"Here is my plan. What would an examiner say is missing?"</td></tr>'
    '<tr><td>"Summarise this chapter"</td><td>"I will summarise this chapter. Tell me what I left out."</td></tr></table></div>'
    '<p>The pattern is the same each time: you produce something first, and the AI reacts to it.</p>'),
   ('A quick example',
    '<div class="ex"><b>Question</b>A shop cuts a price by 20%, then raises the new price by 20%. Is it back where it started?</div>'
    '<div class="ex"><b>Letting it think for you</b>You paste it in. It says no, it is 4% lower. You nod and move on.</div>'
    '<div class="ex"><b>Thinking first</b>You guess yes. You ask for a hint: "Try it with a price of 100." 100 becomes 80. Then 20% of 80 is 16, so 96. Now you know <em>why</em> it is 4% lower: the second 20% is taken from a smaller number. You will not fall for that one again.</div>'),
   ('When the AI is wrong',
    '<p>All AI tools make mistakes, ours included, and they sound just as sure when they do. Check anything that matters against your textbook, your teacher or a mark scheme. In maths, put the answer back into the question. If the numbers do not fit, one of you slipped.</p>'
    '<p>Also check your school\'s rules. Getting an idea explained is usually fine. Handing in work an AI wrote usually is not.</p>'),
   ('Choosing an AI study tool',
    '<p>Look for one that makes you do something: asks you questions, waits for your answer, and marks your working. We build <a href="/ai-tutor/">Chalkline</a> that way. Emma explains a step on the whiteboard, then hands you the next one, and in maths she <a href="/ai-math-tutor/">checks your working line by line</a>. For other options, see our <a href="/guides/best-ai-for-studying/">comparison of AI study tools</a>.</p>')],
  'faqs': [
   ('Is it cheating to study with AI?', '<p>Using it to understand something is generally like asking a tutor. Handing in what it wrote as your own work is cheating at most schools. Rules differ, so check yours.</p>'),
   ('Does AI make you worse at learning?', '<p>It can. In a study of nearly 1,000 students, those with an ordinary chatbot scored 17% worse in the exam than those without. A version that gave hints instead of answers did no harm.</p>'),
   ('What is the best way to use AI for homework?', '<p>Try first, ask for one hint, finish it yourself, then redo it without the AI.</p>')],
  'sources': [WHARTON, BASTANI, DUNLOSKY],
  'related': ['worked-examples', 'best-ai-for-studying', 'active-recall'],
  'end': ('An AI that makes you do the next step', 'Emma draws the idea out, asks you a question, and waits for your answer. Free to start.')},
 {
  'slug': 'worked-examples', 'base': 'blog', 'kind': 'blog', 'nav': 'From example to exam', 'published': '2026-12-26',
  'seo_title': 'You Get the Example but Not the Question? Try This',
  'title': 'You follow the example, then freeze on the question. Here is the fix',
  'desc': 'Following a worked example is not the same as solving one. How to fade the steps out, with a full algebra example you can copy, and what the research found.',
  'card': 'Fade the steps out one at a time, with a full algebra example.',
  'lede': 'The teacher does one on the board and it all makes sense. You sit down to do the next one and your mind goes blank. You are not bad at maths. You have skipped the part in the middle.',
  'answer': [
   'Study one full worked example and say why each line follows.',
   'Do a second one with the last line covered.',
   'Do a third with the last two lines covered.',
   'Then do one with nothing given.'],
  'sections': [
   ('Why it happens',
    '<p>Reading a solution means checking that each step is true. Solving means choosing which step comes next. Those are different skills, and a page of finished examples only trains the first one.</p>'
    '<p>Jumping straight to hard questions is not the answer either. With no method in your head you guess, get lost, and practise the wrong thing. You need a ramp between the two.</p>'),
   ('Fade the steps, starting from the end',
    '<p>Cover the last line of the solution first, then the last two, and so on. You always start on ground you know, and each time you carry the method a little further by yourself.</p>'
    '<p>Here it is on a real topic: finding the turning point of a quadratic by completing the square.</p>'
    '<div class="ex"><b>1. Everything shown</b>y = x² − 6x + 5<br>y = (x − 3)² − 9 + 5 &nbsp; <em>halve the 6, then take away 3²</em><br>y = (x − 3)² − 4<br>Turning point: (3, −4)</div>'
    '<div class="ex"><b>2. Last line yours</b>y = x² − 8x + 10<br>y = (x − 4)² − 16 + 10<br>y = (x − 4)² − 6<br>Turning point: ?</div>'
    '<div class="ex"><b>3. Last two lines yours</b>y = x² + 4x − 1<br>y = (x + 2)² − 4 − 1<br>?<br>?</div>'
    '<div class="ex"><b>4. All yours</b>y = x² − 10x + 7</div>'
    '<details><summary><b>Check your answers</b></summary><div><p>2: (4, −6). 3: y = (x + 2)² − 5, so (−2, −5). 4: y = (x − 5)² − 18, so (5, −18).</p></div></details>'),
   ('Say why, not just what',
    '<p>At each line, stop and finish this sentence: "They did this because…". If you cannot, that line is where you would have frozen in the exam. Ask about that one line, not the whole question.</p>'
    '<div class="ex"><b>Weak</b>"Then it becomes (x − 3)²."</div>'
    '<div class="ex"><b>Strong</b>"(x − 3)² gives me the x² and the −6x I need, but it also adds 9 that was not there, so I take 9 away."</div>'),
   ('What the research found',
    '<p>Researchers compared fading with the usual way: one full example, then one full question. They tested everyone on similar new questions.</p>'
    '<div class="scroll"><table><tr><th>Who</th><th>Example, then question</th><th>Steps faded out</th></tr>'
    '<tr><td><b>35 ninth-graders, electricity</b></td><td>62%</td><td>79%</td></tr>'
    '<tr><td><b>54 university students, probability</b></td><td>44%</td><td>54%</td></tr></table></div>'
    '<p>These were small studies, and there was no reliable gain on questions of a very <em>different</em> kind. So fading gets you through the first wall. After that, mix your topics so you also learn to spot which method a question wants. <a href="/guides/how-to-study-maths/">Here is how to mix them</a>.</p>'),
   ('It is not just for maths',
    '<ul><li><strong>Chemistry:</strong> <a href="/learn/the-mole/">moles calculations</a>. Fade the final answer, then the ratio, then the first line.</li>'
    '<li><strong>Physics:</strong> pick the equation, rearrange, put numbers in, units. Fade from the units back.</li>'
    '<li><strong>Essays:</strong> take a strong paragraph. Write the last sentence yourself, then the evidence, then the whole thing.</li></ul>')],
  'faqs': [
   ('How many worked examples should I study?', '<p>One or two full ones per method, then start fading. If you are still reading full solutions after five, you are putting off the hard part.</p>'),
   ('What if I get stuck on a faded step?', '<p>Uncover only that line, explain it to yourself, cover it again and carry on. Then try another question at the same stage.</p>'),
   ('Can an AI tutor do this with me?', '<p>Yes. Ask it to show one full example, then give you similar ones with fewer steps each time. In Chalkline, you write your own lines in a working box and each one is checked.</p>')],
  'sources': [FADING, FADING2, DUNLOSKY],
  'related': ['how-to-study-with-ai', 'how-to-study-maths', 'feynman-technique'],
  'end': ('Do the next line with Emma', 'She works the first one on the board, then hands you the pen and checks each line you write.')},
 {
  'slug': 'draw-to-remember', 'base': 'blog', 'kind': 'blog', 'nav': 'Draw it to remember it', 'published': '2026-12-26',
  'seo_title': 'Draw It to Remember It: Study by Drawing (Badly)',
  'title': 'Draw it to remember it, even if you cannot draw',
  'desc': 'In one experiment, students remembered 45% of the words they drew and 20% of the ones they wrote. How to study by drawing, and what to draw in each subject.',
  'card': 'What to draw in each subject, and why stick figures are fine.',
  'lede': 'Drawing something is one of the simplest ways to make it stick, and you do not need any talent for it. A wobbly circle with labels beats a neat page of copied notes.',
  'answer': [
   'Read a small section, then close the book.',
   'Draw the idea from memory, with labels.',
   'Open the book and fix it in another colour.',
   'Keep it rough. Neatness makes no difference to memory.'],
  'sections': [
   ('What the research found',
    '<p>At the University of Waterloo in Canada, students saw simple words such as "apple". For each one they either drew it or wrote it out over and over. Later they had a minute to recall as many as they could. In an early experiment they remembered about 20% of the words they wrote and 45% of the ones they drew.</p>'
    '<p>The result held up in several ways that matter to you:</p>'
    '<ul><li>How good the drawing was made no difference.</li><li>Even four seconds of drawing helped.</li>'
    '<li>With science ideas such as "isotope" and "spore", drawing led to nearly twice the recall of writing out the definition.</li></ul>'
    '<p>A fair warning: most of this work used single words and short definitions, with university students. It shows drawing helps you <em>remember</em>. It does not show that drawing alone teaches you a hard topic.</p>'),
   ('Why it works',
    '<p>To write a definition you can copy it without thinking. To draw it you have to decide what it looks like, what goes where, and what matters. You handle the meaning, the picture and the movement of your hand together, and that gives your memory more to hold on to.</p>'),
   ('How to do it in ten minutes',
    '<ol><li><strong>Pick one idea.</strong> Not a chapter. "How a vaccine works", not "immunity".</li>'
    '<li><strong>Read it, then close the book.</strong> Copying a diagram that is in front of you is tracing, not studying.</li>'
    '<li><strong>Draw it.</strong> Boxes, arrows and stick figures. Add a label to everything.</li>'
    '<li><strong>Check in another colour.</strong> The second colour is your revision list.</li>'
    '<li><strong>Draw it again in a few days</strong>, from a blank page.</li></ol>'),
   ('What to draw in each subject',
    '<div class="scroll"><table><tr><th>Subject</th><th>Draw</th></tr>'
    '<tr><td><b>Biology</b></td><td>The path of blood through <a href="/learn/the-heart/">the heart</a>, with arrows and valve names</td></tr>'
    '<tr><td><b>Chemistry</b></td><td>Electrons moving from sodium to chlorine in <a href="/learn/ionic-and-covalent-bonding/">ionic bonding</a></td></tr>'
    '<tr><td><b>Physics</b></td><td>Every force on a box being pushed, with arrows of the right length</td></tr>'
    '<tr><td><b>Maths</b></td><td>The graph, before you do any algebra</td></tr>'
    '<tr><td><b>Economics</b></td><td><a href="/learn/supply-and-demand/">Supply and demand</a>, then the shift, then the new price</td></tr>'
    '<tr><td><b>History</b></td><td>A timeline with one tiny picture for each event</td></tr>'
    '<tr><td><b>Languages</b></td><td>The object itself, with only the foreign word beside it</td></tr></table></div>'),
   ('A real example: osmosis',
    '<div class="ex"><b>First go, from memory</b>Two boxes with a dotted line between them. Lots of dots on the right. An arrow going right, labelled "water".</div>'
    '<div class="ex"><b>After checking, in red</b>The dotted line is a <em>partially permeable membrane</em>. The dots are <em>solute</em>. Water moves from <em>higher to lower water potential</em>.</div>'
    '<p>Three red labels, and all three are words an examiner looks for. Read more on <a href="/learn/osmosis-and-diffusion/">osmosis and diffusion</a>.</p>'),
   ('Three ways people waste it',
    '<ul><li><strong>Decorating.</strong> Ten minutes shading a leaf is art class.</li>'
    '<li><strong>Copying.</strong> If the book is open, close it.</li>'
    '<li><strong>Leaving out the words.</strong> A picture with no labels means nothing next week.</li></ul>')],
  'faqs': [
   ('Does drawing help you remember better than writing?', '<p>In the Waterloo experiments, yes. Students recalled more of what they drew than what they wrote, and drawing quality did not matter.</p>'),
   ('Do I have to be good at drawing?', '<p>No. The researchers found the quality of the picture made no difference to how well it was remembered.</p>'),
   ('Can I draw on a tablet?', '<p>Yes. What counts is making the picture yourself, from memory. A stylus and a <a href="/note-taking-app/">handwritten notes app</a> work the same way as a pen.</p>')],
  'sources': [DRAWING, DRAWNEWS, EDUTOPIA, TESTING],
  'related': ['how-to-study-with-ai', 'blurting-method', 'active-recall'],
  'end': ('Watch it drawn, then draw it yourself', 'Emma draws any topic on the whiteboard while she explains it. Then open your notes and draw it from memory.')},
]
