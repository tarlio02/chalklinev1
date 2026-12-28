"""Guides for South African matric (NSC) students (/guides/<slug>/), built by build.py.

Marks per topic come from the DBE's 2021 Examination Guidelines (still the ones in use). "Class of 2025" averages come from the DBE's
2025 NSC Diagnostic Report, Book 1, which samples scripts: say so on the page. Dates are for the results of the 2026 exams and the 2027
school year: check them every December. Pass rules come from the DBE's own pages.
"""

DIAG = ('Department of Basic Education: 2025 NSC Diagnostic Report, Book 1 (Mathematics is chapter 10, Physical Sciences is chapter 11)', 'https://www.education.gov.za/Portals/0/Documents/Reports/Diagnostic%20Reports%202026/2025%20Diagnostic%20Report%20-%20Book%201.pdf')
MATHS_EG = ('Department of Basic Education: Mathematics Examination Guidelines, Grade 12', 'https://www.education.gov.za/Portals/0/CD/2021%20Exam%20Guidelines/Mathematics%20GR%2012%20Exam%20Guidelines%202021%20Eng.pdf')
SCI_EG = ('Department of Basic Education: Physical Sciences Examination Guidelines, Grade 12', 'https://www.education.gov.za/Portals/0/CD/2021%20Exam%20Guidelines/Physical%20Sciences%20GR%2012%20Exam%20Guidelines%202021%20Eng.pdf')
PAPERS = ('Department of Basic Education: past NSC exam papers and memos', 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate(NSC)Examinations/NSCPastExaminationpapers.aspx')
FAQS_DBE = ('Department of Basic Education: questions about the NSC exams', 'https://www.education.gov.za/Curriculum/NationalSeniorCertificate%28NSC%29Examinations/FAQsonExams.aspx')
REPORT = ('Department of Basic Education: 2025 NSC Examination Report', 'https://www.education.gov.za/Portals/0/Documents/Reports/2025%20NSC%20Examination%20Report.pdf')
WCED = ('Western Cape Education Department: NSC exams, dates, fees and pass requirements', 'https://www.westerncape.gov.za/education/national-senior-certificate-nsc-exams')
GPREG = ('The Citizen: Gauteng opens registration for the June 2027 exams', 'https://www.citizen.co.za/news/south-africa/education/matric/another-shot-at-matric-gde-opens-june-2027-exam-registration/')
IMPROVE = ('South African Government: improving your matric results', 'https://www.gov.za/faq/education/where-can-i-find-out-more-about-improving-my-matric-results')
UCT = ('University of Cape Town: 2027 admission guidelines for NSC applicants', 'https://uct.ac.za/sites/default/files/media/documents/2027-national-senior-certificate-nsc-guidelines-for-admissions.pdf')
WITS = ('University of the Witwatersrand: entry requirements and points', 'https://www.wits.ac.za/undergraduate/entry-requirements')
UJ = ('University of Johannesburg: Admission Point Score', 'https://uj.ac.za/?p=2970')
CAL = ('Western Cape Education Department: 2027 school planning calendar', 'https://www.westerncape.gov.za/education/files/wcg-blob-files?file=2026-09%2F2027+School+Planning+Calendar.pdf')
TESTING = ('Roediger and Karpicke (2006), Test-enhanced learning, Psychological Science', 'https://pubmed.ncbi.nlm.nih.gov/16507066/')
SLEEP = ('Gillen-O\'Neel et al. (2013), To study or to sleep?, Child Development', 'https://pubmed.ncbi.nlm.nih.gov/22906052/')

GUIDES = [
 {
  'slug': 'how-to-study-for-matric', 'kind': 'matric', 'nav': 'How to study for matric', 'published': '2026-12-29',
  'seo_title': 'How to Study for Matric in 2027: A Term-by-Term Plan',
  'title': 'How to study for matric: a plan for each term',
  'desc': 'A matric study plan for the class of 2027: what to do each term, how your year mark and finals add up, a weekly timetable for seven subjects, and past papers.',
  'card': 'What to do each term, and a week that fits seven subjects.',
  'lede': 'Matric is long, and most of it does not feel urgent until September. This plan spreads the work out, so that by the time you write prelims you are practising instead of learning things for the first time.',
  'answer': [
   'In most subjects your finals count 75% and your year mark counts 25%.',
   'Terms 1 and 2: keep up, and close one Grade 11 gap a week.',
   'Term 3: finish the content, then treat prelims as a full rehearsal.',
   'After prelims: past papers, marked with the memo, and a list of every mark you lost.',
   'Start with the topics that carry the most marks, not the ones you like.'],
  'sections': [
   ('How your matric mark is made up',
    '<p>For most subjects, 25% of your final mark is school-based assessment (your SBA: tests, assignments, the June exam and prelims). The other 75% is the exam you write at the end of the year. Two things differ: Life Orientation is marked entirely at school, and subjects with a practical task or an oral have their own split.</p>'
    '<div class="ex"><b>Example</b>Your year mark for Maths is 60%. You get 48% in the finals.<br>0.25 × 60 + 0.75 × 48 = 15 + 36 = <b>51%</b></div>'
    '<p>So a good year mark is a cushion, and a poor one is not the end. With 40% for the year, you would still finish on 55% if you wrote 60% in the finals.</p>'),
   ('The year, term by term',
    '<p>These are the 2027 dates for public schools. The final exams fall in Term 4. The class of 2026 started writing on 13 October, and the Department publishes each year\'s timetable closer to the time.</p>'
    '<div class="scroll"><table><tr><th>When</th><th>Main job</th><th>Each week</th></tr>'
    '<tr><td><b>Term 1</b><br>13 Jan to 19 Mar</td><td>Keep up with class and find your gaps</td><td>Redo one Grade 11 topic you never understood. It will come up again in Grade 12</td></tr>'
    '<tr><td><b>Term 2</b><br>6 Apr to 25 Jun</td><td>June exams</td><td>Past questions by topic, closed book</td></tr>'
    '<tr><td><b>June holiday</b><br>26 Jun to 19 Jul</td><td>Rest for a week, then fix June</td><td>Go through every June paper and relearn what cost you marks</td></tr>'
    '<tr><td><b>Term 3</b><br>20 Jul to 22 Sep</td><td>Finish the content, then prelims</td><td>One full timed paper a week in your two weakest subjects</td></tr>'
    '<tr><td><b>September holiday</b><br>23 Sep to 4 Oct</td><td>Your best study time all year</td><td>Fix prelims. Two papers a day at most, both marked</td></tr>'
    '<tr><td><b>Term 4</b><br>from 5 Oct</td><td>Finals</td><td>Follow the exam timetable. The next paper comes first</td></tr></table></div>'),
   ('A week that fits seven subjects',
    '<p>You cannot do every subject every day, so don\'t try. Two sessions of 45 minutes on a school night is enough in Terms 1 and 2, if your phone is in another room.</p>'
    '<div class="scroll"><table><tr><th>Day</th><th>Session 1</th><th>Session 2</th></tr>'
    '<tr><td><b>Mon</b></td><td>Maths</td><td>Home Language</td></tr>'
    '<tr><td><b>Tue</b></td><td>Physical Sciences</td><td>Life Sciences</td></tr>'
    '<tr><td><b>Wed</b></td><td>Maths</td><td>Additional Language</td></tr>'
    '<tr><td><b>Thu</b></td><td>Physical Sciences</td><td>Geography</td></tr>'
    '<tr><td><b>Fri</b></td><td colspan="2">Off</td></tr>'
    '<tr><td><b>Sat</b></td><td>One past paper, or half of one</td><td>Mark it</td></tr>'
    '<tr><td><b>Sun</b></td><td>The two topics that went worst</td><td>Plan the week</td></tr></table></div>'
    '<p>Swap in your own subjects, and give the weakest one the most slots. Life Orientation needs its tasks handed in on time more than it needs study time. There is more on this in <a href="/guides/revision-timetable/">how to make a revision timetable</a>.</p>'),
   ('How to use past papers properly',
    '<p>The Department puts old papers and memos on its website for free, going back to 2008. The papers are only useful if you do the boring part.</p>'
    '<ol><li><strong>Write it like the real thing.</strong> Timed, no notes, no memo on the desk.</li>'
    '<li><strong>Mark it with the memo the same day.</strong> Be strict. If the memo wants a unit or a reason and you left it out, you lose the mark.</li>'
    '<li><strong>Write one line for each lost mark.</strong> The topic, what you wrote, what the memo wanted.</li>'
    '<li><strong>Redo those questions a week later</strong> without looking.</li></ol>'
    '<p>Do not live on past papers alone. After the 2025 exams, the maths markers reported that questions were asked in less familiar ways, and that learners who had practised steps without understanding them struggled. Learn the topic first, then use papers to test it.</p>'),
   ('Know where the marks are',
    '<p>Every subject has a free Examination Guidelines document from the Department that says what can be asked and how many marks each section carries. Print yours and tick topics off as you can do them.</p>'
    '<p>We have done this for two of the hardest subjects: <a href="/guides/matric-maths-paper-1-and-2/">Maths Paper 1 and 2</a> and <a href="/guides/matric-physical-sciences/">Physical Sciences Paper 1 and 2</a>, with how the class of 2025 did on each question.</p>'),
   ('When it gets too much',
    '<p>Sleep before you cut anything else. In one study of 535 high school students, those who gave up sleep to study more had more trouble in class and on tests the next day. If the pressure is more than tiredness, tell someone at home or at school. The South African Depression and Anxiety Group lists free helplines, some open 24 hours, at <a href="https://www.sadag.org" rel="noopener">sadag.org</a>.</p>')],
  'faqs': [
   ('How many hours a day should a matric student study?', '<p>About an hour and a half on school nights in the first half of the year is realistic. In the holidays before finals, five or six focused hours with breaks is plenty. What you do in the hour matters more than how many there are.</p>'),
   ('When should I start studying for matric finals?', '<p>Start small in January by keeping up and fixing Grade 11 gaps. Full past papers make sense from Term 3, once most of the content has been taught.</p>'),
   ('Can I still pass if my year mark is bad?', '<p>Yes. In most subjects the finals count three times as much as the year mark. With 30% for the year, you need about 44% in the finals to finish on 40%.</p>'),
   ('Do prelims count?', '<p>Yes, as part of your year mark. Some universities also use prelim marks when they decide on applications, so check with yours.</p>')],
  'sources': [REPORT, CAL, PAPERS, DIAG, SLEEP],
  'related': ['matric-maths-paper-1-and-2', 'matric-physical-sciences', 'matric-pass-requirements'],
  'end': ('Stuck on a Grade 12 topic?', 'Type the topic, or take a photo of a past paper question. Emma draws it out and explains it step by step, then checks you can do the next one.')},

 {
  'slug': 'matric-maths-paper-1-and-2', 'kind': 'matric', 'nav': 'Matric Maths Paper 1 and 2', 'published': '2026-12-29',
  'seo_title': 'Matric Maths Paper 1 and 2: Topics and Marks per Topic',
  'title': 'Matric Maths Paper 1 and Paper 2: topics, marks and where to start',
  'desc': 'Every topic in Grade 12 Maths Paper 1 and Paper 2 with its marks, how the class of 2025 did on each question, common mistakes, and which topics to study first.',
  'card': 'Every topic, its marks, and how the class of 2025 did.',
  'lede': 'Each paper is three hours and 150 marks. The curriculum fixes how many marks each topic gets, so you can plan where yours will come from. This is for CAPS Mathematics, not Maths Literacy.',
  'answer': [
   'Paper 1 is mostly functions (35 marks) and calculus (35 marks), then algebra and number patterns (25 each).',
   'Paper 2 is mostly trigonometry (50 marks), then analytical geometry and Euclidean geometry (40 each).',
   'More than half of each paper tests facts and routine methods.',
   'Aiming to pass? Start with algebra, patterns, the basic calculus rules and statistics.',
   'You have 72 seconds per mark.'],
  'sections': [
   ('Paper 1: topics and marks',
    '<p>The marks can move by about 3 either way. The last column is the average for that question in the 2025 finals. It comes from a sample of scripts, so read it as a guide to what people found hard.</p>'
    '<div class="scroll"><table><tr><th>Topic</th><th>Marks</th><th>Class of 2025 average</th></tr>'
    '<tr><td><b>Algebra, equations and inequalities</b></td><td>25</td><td>67%</td></tr>'
    '<tr><td><b>Number patterns</b></td><td>25</td><td>53% and 69%</td></tr>'
    '<tr><td><b>Functions and graphs</b></td><td>35</td><td>58%, 53% and 14%</td></tr>'
    '<tr><td><b>Finance, growth and decay</b></td><td>15</td><td>39%</td></tr>'
    '<tr><td><b>Differential calculus</b></td><td>35</td><td>81%, 40% and 25%</td></tr>'
    '<tr><td><b>Counting and probability</b></td><td>15</td><td>25%</td></tr></table></div>'
    '<p>Look at calculus. The first question, which asks you to differentiate using the rules and first principles, averaged 81%. The cubic graph averaged 40%, and the optimisation problem 25%. Do the first kind until it is automatic, then move on.</p>'),
   ('Paper 2: topics and marks',
    '<div class="scroll"><table><tr><th>Topic</th><th>Marks</th><th>Class of 2025 average</th></tr>'
    '<tr><td><b>Statistics and regression</b></td><td>20</td><td>74% and 40%</td></tr>'
    '<tr><td><b>Analytical geometry</b></td><td>40</td><td>70% and 53%</td></tr>'
    '<tr><td><b>Trigonometry</b></td><td>50</td><td>58%, 33%, 36% and 41%</td></tr>'
    '<tr><td><b>Euclidean geometry</b></td><td>40</td><td>70%, 52% and 29%</td></tr></table></div>'
    '<p>Euclidean geometry frightens people, but its first question averaged 70%. In 2025 it started with a proof you can learn in advance, then asked you to use the theorem.</p>'),
   ('Which topics to study first',
    '<p>This is an example of a Paper 1 that ends on 55%, built mostly from the easier questions:</p>'
    '<div class="scroll"><table><tr><th>Topic</th><th>Marks you aim for</th></tr>'
    '<tr><td>Algebra</td><td>18 out of 25</td></tr><tr><td>Number patterns</td><td>16 out of 25</td></tr><tr><td>Functions</td><td>18 out of 35</td></tr>'
    '<tr><td>Finance</td><td>7 out of 15</td></tr><tr><td>Calculus</td><td>18 out of 35</td></tr><tr><td>Probability</td><td>5 out of 15</td></tr>'
    '<tr><td><b>Total</b></td><td><b>82 out of 150</b></td></tr></table></div>'
    '<ul><li><strong>On 30% to 40% now:</strong> algebra, patterns, calculus rules, statistics and the first parts of analytical geometry. Leave the last question of each section.</li>'
    '<li><strong>On 50% to 60%:</strong> functions, finance, cubic graphs and trig equations. These are the middle of both papers.</li>'
    '<li><strong>Going for 80%:</strong> probability, optimisation, 3D trig and geometry riders. Most people lose these marks, so practise them mixed up and timed.</li></ul>'),
   ('The theorems you must be able to prove',
    '<p>The Examination Guidelines list seven proofs that can be asked. Learn them like a poem, then write them from memory with different letters on the diagram.</p>'
    '<ol><li>A line from the centre of a circle, perpendicular to a chord, bisects the chord.</li>'
    '<li>A line from the centre to the midpoint of a chord is perpendicular to the chord.</li>'
    '<li>The angle at the centre is twice the angle at the circumference.</li>'
    '<li>Opposite angles of a cyclic quadrilateral add up to 180°.</li>'
    '<li>The angle between a tangent and a chord equals the angle in the alternate segment.</li>'
    '<li>A line parallel to one side of a triangle divides the other two sides in proportion.</li>'
    '<li>Equiangular triangles are similar.</li></ol>'
    '<p>The same document has a list of accepted reasons, such as "tan chord theorem". Use those exact words.</p>'),
   ('Mistakes that cost marks in 2025',
    '<p>These come from the markers\' own report on the 2025 papers.</p>'
    '<ul><li><strong>Rounding.</strong> Answers not correct to two decimal places when the question asked for it.</li>'
    '<li><strong>"And" instead of "or" in inequalities.</strong> See the example below.</li>'
    '<li><strong>Not writing f′(x) = 0</strong> before finding a turning point. That line carries a mark.</li>'
    '<li><strong>Mixing up the finance formulas.</strong> Savings that build up use future value. Loans use present value. Draw a timeline first.</li>'
    '<li><strong>Trusting the diagram.</strong> An angle that looks like 90° is not 90° until you are told so or prove it.</li>'
    '<li><strong>Using what you were asked to prove.</strong> If it says "show that", you may not start with the answer.</li></ul>'
    '<div class="ex"><b>Example</b>Solve x² − 5x &gt; 0.<br>x(x − 5) &gt; 0, so the critical values are 0 and 5.<br>The graph is above the x-axis on the outside: <b>x &lt; 0 or x &gt; 5</b>.<br>Writing "0 &gt; x &gt; 5" loses the mark, because no number is both.</div>'),
   ('Learn the topics',
    '<p>Short explanations with worked examples: <a href="/learn/quadratic-equations/">quadratic equations</a>, <a href="/learn/sequences-and-series/">sequences and series</a>, <a href="/learn/logarithms/">logarithms</a>, <a href="/learn/differentiation/">differentiation</a>, <a href="/learn/probability-basics/">probability</a>, <a href="/learn/straight-line-graphs/">straight-line graphs</a>, <a href="/learn/trigonometry-sohcahtoa/">trigonometry basics</a> and <a href="/learn/standard-deviation/">standard deviation</a>. For how to practise, read <a href="/guides/how-to-study-maths/">how to study maths</a>.</p>')],
  'faqs': [
   ('Is matric Maths Paper 1 or Paper 2 harder?', '<p>In 2025 they came out the same: the sampled scripts averaged 49% on both. Paper 1 suits people who like algebra. Paper 2 needs you to read diagrams and give reasons.</p>'),
   ('How many marks is matric Maths out of?', '<p>Two papers of 150 marks each, so 300 in total. That counts 75% of your final mark. Your year mark counts the other 25%.</p>'),
   ('Do you get a formula sheet in matric Maths?', '<p>Yes, the same information sheet comes with both papers. Practise with it, so you know what is on it and what you must remember yourself.</p>'),
   ('How do I pass matric Maths if I am failing?', '<p>Work on the first question of each topic. More than half of the marks are for facts and routine methods, and those questions had the best averages in 2025. One topic at a time, closed book, with the memo.</p>')],
  'sources': [MATHS_EG, DIAG, PAPERS],
  'related': ['how-to-study-for-matric', 'matric-physical-sciences', 'how-to-study-maths'],
  'end': ('Do the next one with Emma', 'Take a photo of a past paper question. Emma works through the method on the whiteboard, one line at a time, then gives you one to try.')},

 {
  'slug': 'matric-physical-sciences', 'kind': 'matric', 'nav': 'Matric Physical Sciences', 'published': '2026-12-29',
  'seo_title': 'Matric Physical Sciences Paper 1 and 2: Topics and Marks',
  'title': 'Matric Physical Sciences: Paper 1 and Paper 2 topics and marks',
  'desc': 'What is in Grade 12 Physical Sciences Paper 1 (physics) and Paper 2 (chemistry), the marks per section, the questions people do worst in, and how to fix them.',
  'card': 'Marks per section, and the questions people do worst in.',
  'lede': 'Paper 1 is physics and Paper 2 is chemistry. Each is three hours and 150 marks, and the marks for each section are published in advance. So even if it is not an easy subject, it is an easy one to plan for.',
  'answer': [
   'Paper 1: mechanics 65 marks, electricity and magnetism 55, waves 15, matter and materials 15.',
   'Paper 2: chemical change 92 marks, matter and materials (mostly organic) 58.',
   'Both start with 10 multiple-choice questions worth 20 marks.',
   'In 2025 the lowest chemistry averages were for acids and bases, and for galvanic and electrolytic cells.',
   'Learn definitions word for word from the Examination Guidelines.'],
  'sections': [
   ('Paper 1: Physics',
    '<div class="scroll"><table><tr><th>Section</th><th>Marks</th><th>What is in it</th></tr>'
    '<tr><td><b>Mechanics</b></td><td>65</td><td>Newton\'s laws, momentum and impulse, vertical projectile motion, work, energy and power</td></tr>'
    '<tr><td><b>Electricity and magnetism</b></td><td>55</td><td>Electrostatics, electric circuits, motors and generators, alternating current</td></tr>'
    '<tr><td><b>Waves, sound and light</b></td><td>15</td><td>The Doppler effect</td></tr>'
    '<tr><td><b>Matter and materials</b></td><td>15</td><td>The photoelectric effect and spectra</td></tr></table></div>'
    '<p>Here is how the class of 2025 did, lowest first. The figures come from a sample of scripts.</p>'
    '<div class="scroll"><table><tr><th>Question</th><th>Average</th></tr>'
    '<tr><td>Momentum and impulse</td><td>38%</td></tr><tr><td>Motors, generators and AC</td><td>40%</td></tr><tr><td>Multiple choice</td><td>42%</td></tr>'
    '<tr><td>Photoelectric effect</td><td>46%</td></tr><tr><td>Electric circuits</td><td>48%</td></tr><tr><td>Doppler effect</td><td>54%</td></tr>'
    '<tr><td>Work, energy and power</td><td>55%</td></tr><tr><td>Electrostatics</td><td>60%</td></tr><tr><td>Newton\'s laws</td><td>61%</td></tr><tr><td>Vertical projectile motion</td><td>64%</td></tr></table></div>'
    '<p>Momentum came last, and the markers put it down to the graph: many people could not read results from an experiment. Practise reading gradients and intercepts, not only the formula.</p>'),
   ('Paper 2: Chemistry',
    '<div class="scroll"><table><tr><th>Section</th><th>Marks</th><th>What is in it</th></tr>'
    '<tr><td><b>Chemical change</b></td><td>92</td><td>Rates, equilibrium, acids and bases, galvanic and electrolytic cells, with mole calculations throughout</td></tr>'
    '<tr><td><b>Matter and materials</b></td><td>58</td><td>Organic chemistry: naming, physical properties, reactions</td></tr></table></div>'
    '<div class="scroll"><table><tr><th>Question</th><th>Class of 2025 average</th></tr>'
    '<tr><td>Electrolytic cells</td><td>28%</td></tr><tr><td>Acids and bases</td><td>35%</td></tr><tr><td>Galvanic cells</td><td>39%</td></tr><tr><td>Chemical equilibrium</td><td>42%</td></tr>'
    '<tr><td>Multiple choice</td><td>43%</td></tr><tr><td>Organic reactions</td><td>43%</td></tr><tr><td>Reaction rates</td><td>47%</td></tr><tr><td>Organic naming and structures</td><td>49%</td></tr><tr><td>Boiling points and vapour pressure</td><td>55%</td></tr></table></div>'
    '<p>Chemistry was the weaker paper: 43% on average, against 51% for physics. Moles run through almost every calculation, so fix <a href="/learn/the-mole/">the mole</a> first if you are shaky on it.</p>'),
   ('How the marks work in calculations',
    '<p>A calculation is marked in pieces, so you can score even with a wrong answer.</p>'
    '<ol><li><strong>Formula.</strong> Copy it from the data sheet, with its subscripts.</li><li><strong>Substitution.</strong> Show the numbers going in.</li><li><strong>Answer with its unit.</strong> Round only at the end, to at least two decimal places.</li></ol>'
    '<div class="ex"><b>Example</b>A 0.15 kg ball reaches the bat at 20 m·s⁻¹ and leaves at 25 m·s⁻¹ in the opposite direction. Contact lasts 0.05 s. Find the average net force. Take the direction of the incoming ball as positive.<br>'
    'F<sub>net</sub>Δt = m(v<sub>f</sub> − v<sub>i</sub>)<br>F<sub>net</sub>(0.05) = 0.15(−25 − 20)<br>F<sub>net</sub> = −135 N, so <b>135 N away from the bat</b>.<br>The common slip is 25 − 20. The ball turned around, so one velocity must be negative.</div>'),
   ('Two answers you can learn as steps',
    '<p>An explanation loses marks when a step is missing. The markers suggest set steps for two common ones.</p>'
    '<p><strong>Le Chatelier\'s principle</strong></p>'
    '<ol><li>Say what was changed.</li><li>Say that the system opposes that change.</li><li>Say which reaction is favoured, forward or reverse.</li><li>Say what happens to the amounts.</li></ol>'
    '<p><strong>Comparing boiling points</strong></p>'
    '<ol><li>Say what is different: chain length, branching or functional group.</li><li>Name the intermolecular forces in each.</li><li>Say which are stronger.</li><li>Link it to the energy needed to overcome them.</li></ol>'
    '<p>Write "overcome intermolecular forces". Nothing is "breaking bonds" when a liquid boils, and that phrase costs you the mark.</p>'),
   ('Mistakes that cost marks in 2025',
    '<ul><li><strong>One missing word in a definition.</strong> For free fall, the gravitational force must be the <em>only</em> force.</li>'
    '<li><strong>Solids in the K<sub>c</sub> expression.</strong> Solids and pure liquids stay out.</li>'
    '<li><strong>Moles instead of concentration</strong> in K<sub>c</sub>. Divide by the volume first.</li>'
    '<li><strong>Thinking a strong acid has a high pH.</strong> It is the other way round.</li>'
    '<li><strong>22.4 dm³ used when it is not STP.</strong></li>'
    '<li><strong>Grams left as grams.</strong> Mass goes into physics formulas in kilograms.</li>'
    '<li><strong>Stopping at the calculation.</strong> If the question asks whether something will happen, calculate, compare, then answer it in words.</li></ul>'),
   ('Learn the topics',
    '<p>Physics: <a href="/learn/newtons-laws-of-motion/">Newton\'s laws</a>, <a href="/learn/momentum/">momentum</a>, <a href="/learn/conservation-of-energy/">conservation of energy</a>, <a href="/learn/ohms-law/">Ohm\'s law</a>, <a href="/learn/series-and-parallel-circuits/">series and parallel circuits</a>. '
    'Chemistry: <a href="/learn/rates-of-reaction/">rates of reaction</a>, <a href="/learn/acids-bases-and-ph/">acids, bases and pH</a>, <a href="/learn/redox-reactions/">redox</a>, <a href="/learn/electrolysis/">electrolysis</a>, <a href="/learn/alkanes-and-alkenes/">alkanes and alkenes</a>.</p>')],
  'faqs': [
   ('Is Physical Sciences Paper 1 or Paper 2 harder?', '<p>Paper 2, going by the 2025 finals. There the sampled scripts averaged 43% for chemistry and 51% for physics.</p>'),
   ('What should I study first for Physical Sciences?', '<p>Mechanics for Paper 1, because it is 65 of the 150 marks. For Paper 2, moles, then organic chemistry, then acids and bases.</p>'),
   ('Is there Grade 11 work in the matric Physical Sciences exam?', '<p>Yes. Newton\'s laws, electric circuits, moles, intermolecular forces and acid-base basics all build on earlier work, and the markers said gaps from Grades 10 and 11 cost people marks.</p>'),
   ('Do you get a data sheet?', '<p>Yes, for both papers. It has the formulas and constants, plus the periodic table and the reduction potentials for chemistry. It does not have definitions.</p>')],
  'sources': [SCI_EG, DIAG, PAPERS],
  'related': ['how-to-study-for-matric', 'matric-maths-paper-1-and-2', 'matric-pass-requirements'],
  'end': ('See it drawn, not just written', 'Ask Emma about any topic on this page. She draws the forces, circuits or cells on a whiteboard while she explains them, and you can stop her to ask why.')},

 {
  'slug': 'matric-pass-requirements', 'kind': 'matric', 'nav': 'Matric pass requirements and APS', 'published': '2026-12-29',
  'seo_title': 'Matric Pass Requirements and APS Explained (2026 Results)',
  'title': 'Matric pass requirements: bachelor, diploma and higher certificate',
  'desc': 'What you need for a bachelor, diploma or higher certificate pass, how APS works at UCT, Wits and UJ, and the 2027 dates for remarks and rewriting matric.',
  'card': 'What each pass needs, how APS works, and dates for rewriting.',
  'lede': 'There is no single "30% pass". What you get depends on which subjects you did well in, and how far each mark is above a line. Here are the rules, one set of marks worked out in full, and what to do if you missed.',
  'answer': [
   'Every pass: 40% in your Home Language, 40% in two more subjects, and 30% in three others.',
   'Diploma pass: at least 40% in four subjects, not counting Life Orientation.',
   'Bachelor\'s pass: at least 50% in four subjects, not counting Life Orientation.',
   'You may fail one subject out of seven.',
   'A bachelor\'s pass lets you apply for a degree. The university\'s own points decide if you get in.'],
  'sections': [
   ('The three passes side by side',
    '<div class="scroll"><table><tr><th>Pass</th><th>Home Language</th><th>Other subjects</th><th>You can apply for</th></tr>'
    '<tr><td><b>Higher certificate</b></td><td>40%</td><td>40% in two more, 30% in three more</td><td>Higher certificate</td></tr>'
    '<tr><td><b>Diploma</b></td><td>40%</td><td>As above, and 40% or more in four subjects</td><td>Diploma, higher certificate</td></tr>'
    '<tr><td><b>Bachelor\'s</b></td><td>40%</td><td>As above, and 50% or more in four subjects</td><td>Degree, diploma, higher certificate</td></tr></table></div>'
    '<p>Three details people miss:</p>'
    '<ul><li>For the "four subjects" rule, Life Orientation does not count. Your Home Language can be one of the four.</li>'
    '<li>You need at least 30% in the language your university or college teaches in.</li>'
    '<li>Your year mark has to be there. A subject with no school-based assessment is incomplete.</li></ul>'),
   ('One set of marks, worked out',
    '<div class="scroll"><table><tr><th>Subject</th><th>Mark</th></tr>'
    '<tr><td>isiXhosa Home Language</td><td>62%</td></tr><tr><td>English First Additional Language</td><td>55%</td></tr><tr><td>Mathematics</td><td>38%</td></tr>'
    '<tr><td>Physical Sciences</td><td>44%</td></tr><tr><td>Life Sciences</td><td>52%</td></tr><tr><td>Geography</td><td>51%</td></tr><tr><td>Life Orientation</td><td>70%</td></tr></table></div>'
    '<p>Four subjects are on 50% or more: isiXhosa, English, Life Sciences and Geography. That is a <strong>bachelor\'s pass</strong>, even with 38% for Maths.</p>'
    '<p>Now take 3 marks off Geography. At 48%, only three subjects reach 50%, and it becomes a <strong>diploma pass</strong>. When you are near a line like this, a remark or one rewrite can change what you may apply for.</p>'),
   ('How APS works',
    '<p>The pass type opens the door. Your Admission Point Score (APS) decides whether you get the place, and each university works it out differently. Many use this scale and leave Life Orientation out:</p>'
    '<div class="scroll"><table><tr><th>Mark</th><th>Points</th></tr><tr><td>80 to 100%</td><td>7</td></tr><tr><td>70 to 79%</td><td>6</td></tr><tr><td>60 to 69%</td><td>5</td></tr><tr><td>50 to 59%</td><td>4</td></tr><tr><td>40 to 49%</td><td>3</td></tr><tr><td>30 to 39%</td><td>2</td></tr><tr><td>0 to 29%</td><td>1</td></tr></table></div>'
    '<p>The same student from above, at three universities:</p>'
    '<ul><li><strong>On the 7-point scale, as at UJ:</strong> 5 + 4 + 2 + 3 + 4 + 4 = <b>22</b>.</li>'
    '<li><strong>UCT</strong> adds the percentages of six subjects instead, out of 600. English must be one of them, and a mark below 40% scores nothing. 62 + 55 + 0 + 44 + 52 + 51 = <b>264</b>.</li>'
    '<li><strong>Wits</strong> has its own table. It gives 2 extra points for English and for Maths from 60% up, a few points for Life Orientation, and nothing below 40%. 5 + 4 + 0 + 3 + 4 + 4 + 2 = <b>22</b>.</li></ul>'
    '<p>Two of these came out the same by chance. You cannot compare a score from one university with another\'s. Look up your own course as well: many need a minimum in one subject, such as Maths, whatever your total is.</p>'),
   ('Dates for the 2026 results',
    '<div class="scroll"><table><tr><th>What</th><th>When</th></tr>'
    '<tr><td><b>Results released</b></td><td>Tuesday 12 January 2027</td></tr>'
    '<tr><td><b>Apply for a remark or recheck</b></td><td>Usually within 14 days of the results. In the Western Cape, by 25 January 2027</td></tr>'
    '<tr><td><b>Register to rewrite in May/June 2027</b></td><td>Western Cape by 5 February 2027. Gauteng by 6 February 2027</td></tr></table></div>'
    '<p>Other provinces set their own closing dates, so ask your school or district office. The closing date for a remark is on the back of your statement of results.</p>'
    '<ul><li>A <strong>recheck</strong> makes sure every answer was marked and the marks were added up correctly. In the Western Cape it costs R40 a subject.</li>'
    '<li>A <strong>remark</strong> means someone marks your script again. It costs R130 a subject there, and it is free for full-time learners from no-fee schools.</li></ul>'
    '<p>Register to rewrite even if you are waiting for a remark. The registration may close before your remark comes back.</p>'),
   ('If you did not get what you needed',
    '<p>You have more options than it feels like on the day.</p>'
    '<ul><li><strong>Rewrite in May/June.</strong> The government\'s Second Chance Matric Programme has free lessons and study guides. The call centre is 0800 202 933.</li>'
    '<li><strong>Start one step lower.</strong> A higher certificate or diploma can lead to a degree later. Ask the college or university how its route works before you sign up.</li>'
    '<li><strong>Look at TVET colleges</strong> for a trade or an occupational course.</li></ul>'
    '<p>Rewriting? Pick the one or two subjects closest to a line and study by marks: <a href="/guides/matric-maths-paper-1-and-2/">Maths</a> and <a href="/guides/matric-physical-sciences/">Physical Sciences</a> show you where they are. And if results day has hit you hard, tell someone today. <a href="https://www.sadag.org" rel="noopener">SADAG</a> has free helplines, some open 24 hours.</p>')],
  'faqs': [
   ('Is the matric pass mark 30%?', '<p>No. Someone with 30% in every subject fails matric. You need at least 40% in three subjects, including your Home Language, and 30% in three others.</p>'),
   ('Can I go to university with a diploma pass?', '<p>Yes, for a diploma or higher certificate. For a degree you need a bachelor\'s pass, and the points your course asks for.</p>'),
   ('Does Life Orientation count for APS?', '<p>It depends on the university. UCT and UJ leave it out. Wits gives it up to 4 points.</p>'),
   ('How many subjects can you fail in matric?', '<p>One. You must pass at least six of your seven subjects, and your Home Language cannot be the one you fail.</p>'),
   ('Can I rewrite just one subject?', '<p>Yes. You can register for the May/June exams to improve your results without repeating the whole year.</p>')],
  'sources': [FAQS_DBE, WCED, GPREG, IMPROVE, UCT, WITS, UJ],
  'related': ['how-to-study-for-matric', 'matric-maths-paper-1-and-2', 'matric-physical-sciences'],
  'end': ('Rewriting a subject?', 'Emma can teach you the topics that cost you marks, one at a time, at your pace. You can start free, with no card.')},
]
