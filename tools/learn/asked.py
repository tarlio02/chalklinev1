"""Answers to the questions students really type into Google and land on our topic pages for (Search Console, 18 to 28 Dec 2026).
Used by build.py. For each topic: 'sections' are (place, heading, html), where place is the number of the page's own section it goes before;
'faqs' join the page's common questions. Start each section with the answer itself. Every fact must be checked and correct."""


def table(head, *rows):
    return '<table><tr>%s</tr>%s</table>' % (''.join('<th>%s</th>' % h for h in head),
                                             ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % c for c in r) for r in rows))


SCRIPT = [   # what Emma says in the Newton's second law film
 "Ooh, good one. Picture this.",
 "You push an empty shopping cart, and it zooms off. Then you fill it up and push just as hard, and it barely moves. Same push, different result. That's Newton's second law.",
 "Here's the rule. Force equals mass times acceleration.",
 "F is the total force, in newtons. m is the mass, in kilograms. And a is the acceleration, which tells you how quickly the speed changes.",
 "Let's draw one. Here's a box sitting on smooth ice.",
 "Its mass is 4 kilograms, and we push it with a force of 12 newtons. So, how quickly does it speed up?",
 "We know F and m, and we want a.",
 "So, divide both sides by m, and a equals F over m. Now put the numbers in. 12 divided by 4, and that's 3. So, the box gets 3 meters per second faster, every single second.",
 "Now watch what the mass does.",
 "We keep the same push, 12 newtons. With 2 kilograms, the acceleration is 6. With 4, it's 3. And with 8, it's only 1.5. Double the mass, and the acceleration halves.",
 "Okay, your turn. A total force of 20 newtons pulls a 5 kilogram bag. What is its acceleration? Tap your answer.",
 "Yes! 20 divided by 5 is 4. You ate that.",
 "One thing that catches people out.",
 "F is the total force, not just your push. Put our box on a rough floor, and friction pulls back with 4 newtons.",
 "So, the total force is 12 take away 4, which is 8 newtons. Divide by the mass, and the acceleration is only 2.",
 "Let's flip it around.",
 "What if we want to find the force? A small car has a mass of 1000 kilograms, and we want it to speed up at 2 meters per second squared. This time we just multiply. 1000 times 2 is 2000. So, the car needs a total force of 2000 newtons.",
 "And it works for slowing down, too.",
 "To stop a heavy truck as quickly as a bicycle, the brakes have to give a much bigger force, because the truck has so much more mass.",
 "So, remember three things.",
 "Force equals mass times acceleration. Always use the total force. And more mass means less acceleration. That's Newton's second law, and you've got it. See you next time!",
]

ASKED = {
 'the-mole': {'sections': [
    (1, 'Moles formulas: every equation you need',
     '<p>To find the number of moles, divide the mass in grams by the relative formula mass: <strong>n = m ÷ Mr</strong>. If you are given particles, a solution or a gas instead, use the matching formula below.</p>'
     + table(('You are given', 'Formula for moles', 'Example'),
             ('Mass (g)', 'n = mass ÷ Mr', '36 g of water: 36 ÷ 18 = 2 mol'),
             ('Number of atoms or molecules', 'n = particles ÷ (6.02 × 10²³)', '3.01 × 10²³ atoms: 0.5 mol'),
             ('Solution (dm³ or litres)', 'n = concentration × volume', '0.5 mol/dm³ × 0.2 dm³ = 0.1 mol'),
             ('Gas at room temperature and pressure', 'n = volume (dm³) ÷ 24', '12 dm³: 12 ÷ 24 = 0.5 mol'))
     + '<p>The unit of moles is <strong>mol</strong>. Some courses use gas at standard temperature and pressure (0 °C) instead, where one mole takes up 22.4 dm³. Check which one your exam gives you.</p>')],
  'faqs': [('How do you calculate moles in chemistry?', '<p>Find the relative formula mass (Mr) by adding up the relative atomic masses, then divide the mass in grams by it. For 10 g of calcium carbonate, Mr = 100, so there are 10 ÷ 100 = 0.1 mol.</p>'),
           ('How do you calculate moles from the number of atoms?', '<p>Divide the number of atoms by 6.02 × 10²³. For example, 1.204 × 10²⁴ atoms ÷ 6.02 × 10²³ = 2 mol.</p>')]},

 'waves': {'sections': [
    (1, 'Are electromagnetic waves transverse or longitudinal?',
     '<p>All electromagnetic waves are <strong>transverse</strong>. That includes light, radio waves, microwaves and X-rays. Sound is the longitudinal wave you meet most often.</p>'
     + table(('Wave', 'Type', 'Needs a medium?'),
             ('Light, radio and all electromagnetic waves', 'Transverse', 'No: they travel through a vacuum'),
             ('Sound', 'Longitudinal', 'Yes'),
             ('Ripples on water', 'Transverse', 'Yes'),
             ('Earthquake P-waves', 'Longitudinal', 'Yes'),
             ('Earthquake S-waves', 'Transverse', 'Yes: solids only'))
     + '<p>Ocean waves are taught as transverse at school. Look closely and the water near the surface moves in circles, so they are really a mix of both.</p>'),
    (2, 'What do waves transfer?',
     '<p>Waves transfer <strong>energy</strong> (and information) from one place to another <strong>without transferring matter</strong>. A duck on a pond bobs up and down as a ripple passes, but the ripple does not carry it along.</p>')],
  'faqs': [('Do longitudinal waves need a medium?', '<p>Yes. Longitudinal waves such as sound are made of particles squashing together and spreading out, so they need a solid, liquid or gas to travel through. Sound cannot travel through a vacuum.</p>'),
           ('What is transmission of a wave?', '<p>Transmission is when a wave passes through a material and comes out of the other side, like light through a window. At a boundary a wave can be transmitted, reflected or absorbed.</p>')]},

 'ionic-and-covalent-bonding': {'sections': [
    (0, 'What is the difference between ionic, covalent and metallic bonds?',
     '<p>The difference is what happens to the outer electrons. In an <strong>ionic bond</strong> they are transferred from a metal to a non-metal. In a <strong>covalent bond</strong> two non-metals share them. In a <strong>metallic bond</strong> they are free to move between all the metal ions.</p>'
     '<p><strong>What they have in common:</strong> all three are strong, and all three are attractions between positive and negative charges. Ions attract ions, nuclei attract the electrons they share, and metal ions attract the free electrons.</p>')],
  'faqs': [('What is a simple definition of ionic and covalent bonds?', '<p>An ionic bond is the attraction between ions of opposite charge, made when electrons are transferred. A covalent bond is a pair of electrons shared between two atoms.</p>'),
           ('How can you tell if a bond is ionic or covalent?', '<p>Look at the elements. A metal with a non-metal is usually ionic, such as NaCl. Two non-metals are covalent, such as CO₂.</p>')]},

 'acids-bases-and-ph': {'sections': [
    (2, 'Acidic vs alkaline: what is the difference?',
     '<p>Acidic solutions have a pH <strong>below 7</strong> and alkaline solutions have a pH <strong>above 7</strong>. A pH of exactly 7 is neutral. The further from 7, the more acidic or alkaline the solution is.</p>'
     + table(('', 'Acidic', 'Alkaline'),
             ('pH', 'Below 7', 'Above 7'),
             ('Has more of', 'H⁺ ions', 'OH⁻ ions'),
             ('Litmus turns', 'Red', 'Blue'),
             ('Examples', 'Lemon juice, vinegar, stomach acid', 'Soap, baking soda, bleach'))
     + '<p><strong>Alkaline and basic</strong> mean nearly the same thing. A base is anything that neutralises an acid. An alkali is a base that dissolves in water, so every alkali is a base, but not every base is an alkali.</p>')],
  'faqs': [('Where are acids on the pH scale?', '<p>Below 7. Strongly acidic solutions are about 0 to 3 and weakly acidic ones about 4 to 6. The lower the number, the more acidic the solution.</p>'),
           ('Is alkaline an acid or a base?', '<p>A base. An alkali is a base that dissolves in water, and its pH is above 7.</p>'),
           ('Is the human body acidic or basic?', '<p>It depends on the part. Blood is slightly alkaline, at about pH 7.4. The stomach is strongly acidic, at about pH 1 to 2.</p>')]},

 'osmosis-and-diffusion': {'sections': [
    (4, 'Osmosis vs diffusion vs active transport',
     '<p>Diffusion can move any particles. Osmosis is the movement of <strong>water only</strong>, and only through a partially permeable membrane. Both are passive. Active transport goes the other way, from low to high concentration, so it needs energy.</p>'
     + table(('', 'Diffusion', 'Osmosis', 'Active transport'),
             ('What moves', 'Any particles', 'Water', 'Ions, glucose'),
             ('Direction', 'High to low concentration', 'Dilute to concentrated solution', 'Low to high concentration'),
             ('Needs a membrane?', 'No', 'Yes', 'Yes'),
             ('Needs energy?', 'No', 'No', 'Yes')))],
  'faqs': [('Is osmosis active or passive transport?', '<p>Passive. Water moves by itself down its water potential gradient, so the cell does not use energy from respiration.</p>'),
           ('Does diffusion go from high to low concentration?', '<p>Yes. Particles spread out from where there are more of them to where there are fewer, until they are even.</p>'),
           ('What is the opposite of osmosis?', '<p>Reverse osmosis. Pressure pushes water the other way, from a concentrated solution to a dilute one. It is used to make drinking water from sea water.</p>')]},

 'cellular-respiration': {'sections': [
    (0, 'What is cellular respiration in simple terms?',
     '<p>Cellular respiration is how cells <strong>release energy from glucose</strong>. It happens all the time in every living cell. The cell uses the energy to make ATP, which powers movement, growth and keeping warm.</p>'
     '<p><strong>Where it happens:</strong> it starts in the cytoplasm and, when there is oxygen, finishes in the mitochondria.</p>'
     '<p><strong>What it releases:</strong> with oxygen, energy, carbon dioxide and water.</p>')],
  'faqs': [('Where does cellular respiration take place?', '<p>The first stage, glycolysis, is in the cytoplasm. The later stages of aerobic respiration are in the mitochondria. Anaerobic respiration happens only in the cytoplasm.</p>'),
           ('What does cellular respiration release?', '<p>Energy, which is used to make ATP, along with carbon dioxide and water when oxygen is present.</p>')]},

 'protein-synthesis': {'sections': [
    (3, 'Transcription vs translation',
     '<p>Protein synthesis has two stages. <strong>Transcription</strong> copies a gene from DNA into mRNA. <strong>Translation</strong> reads that mRNA and joins amino acids in the right order to build the protein.</p>'
     + table(('', 'Transcription', 'Translation'),
             ('Order', 'First', 'Second'),
             ('Where', 'Nucleus', 'Ribosome'),
             ('Reads', 'DNA', 'mRNA'),
             ('Makes', 'mRNA', 'A chain of amino acids'),
             ('Main helper', 'RNA polymerase', 'tRNA')))],
  'faqs': [('What are the steps of protein synthesis in order?', '<ol><li>DNA unzips at the gene.</li> <li>RNA polymerase makes a matching strand of mRNA.</li> <li>The mRNA leaves the nucleus and attaches to a ribosome.</li> <li>tRNA brings the amino acid for each codon.</li> <li>The ribosome joins the amino acids into a chain.</li> <li>The chain folds into a protein.</li></ol>'),
           ('What is translation in protein synthesis?', '<p>Translation is the second stage. A ribosome reads the mRNA three bases at a time, and tRNA brings the matching amino acids, which are joined into a chain. Without it, the code in the gene would never become a protein.</p>')]},

 'series-and-parallel-circuits': {'sections': [
    (2, 'Current, voltage and resistance in series and parallel',
     '<p>In series, the <strong>current is the same everywhere</strong> and the voltage is shared. In parallel, the <strong>voltage is the same across each branch</strong> and the current is shared.</p>'
     + table(('', 'Series', 'Parallel'),
             ('Current', 'Same at every point', 'Splits between the branches, then adds up again'),
             ('Voltage (p.d.)', 'Shared between components', 'Same across every branch'),
             ('Total resistance', 'Add them: R₁ + R₂', 'Less than the smallest branch'),
             ('If one bulb breaks', 'All go out', 'The others stay on')))],
  'faqs': [('Is current the same in a series circuit?', '<p>Yes. There is only one path, so the same current flows through every component. It is not added up or used up along the way.</p>'),
           ('Is current shared in a parallel circuit?', '<p>Yes. The current splits between the branches, and the branch with the lowest resistance gets the most. The branch currents add up to the total current.</p>')]},

 'mitosis-and-meiosis': {'sections': [],
  'faqs': [('What is a simple definition of mitosis and meiosis?', '<p>Mitosis is cell division that makes two identical cells, for growth and repair. Meiosis is cell division that makes four different cells with half the chromosomes, for sexual reproduction.</p>'),
           ('How does meiosis create genetic variation when mitosis does not?', '<p>In meiosis, matching chromosomes swap sections (crossing over) and are then shared out at random (independent assortment), so every gamete is different. Mitosis simply copies the DNA and splits the copies equally, so the cells are identical.</p>'),
           ('What do mitosis and meiosis have in common?', '<p>Both start with one diploid cell, both copy the DNA once before dividing, and both go through prophase, metaphase, anaphase and telophase (meiosis does it twice).</p>')]},

 'specific-heat-capacity': {'sections': [
    (1, 'How to rearrange the specific heat capacity formula',
     '<p>To find specific heat capacity, divide the energy by the mass times the temperature change: <strong>c = ΔE ÷ (m × Δθ)</strong>.</p>'
     + table(('To find', 'Formula', 'Unit'),
             ('Energy', 'ΔE = m × c × Δθ', 'J'),
             ('Specific heat capacity', 'c = ΔE ÷ (m × Δθ)', 'J/kg °C'),
             ('Mass', 'm = ΔE ÷ (c × Δθ)', 'kg'),
             ('Temperature change', 'Δθ = ΔE ÷ (m × c)', '°C'))
     + '<p>Some courses write the same formula as <strong>Q = mcΔT</strong>. Typical values are 4200 J/kg °C for water, 900 for aluminium, 450 for iron and 385 for copper.</p>')],
  'faqs': [('How do you calculate specific heat capacity?', '<p>Find the temperature change, multiply it by the mass in kilograms, then divide the energy in joules by the answer. If 4500 J warms 0.5 kg by 10 °C, c = 4500 ÷ (0.5 × 10) = 900 J/kg °C.</p>')]},

 'energy-changes': {'sections': [
    (1, 'Exothermic vs endothermic: 5 differences',
     '<p><strong>Exothermic</strong> means heat is given out, so the surroundings get hotter. <strong>Endothermic</strong> means heat is taken in, so the surroundings get colder.</p>'
     + table(('', 'Exothermic', 'Endothermic'),
             ('Energy', 'Given out', 'Taken in'),
             ('Surroundings', 'Get hotter', 'Get colder'),
             ('ΔH', 'Negative', 'Positive'),
             ('Bonds', 'Making them gives out more than breaking them takes in', 'Breaking them takes in more than making them gives out'),
             ('Examples', 'Burning, neutralisation, respiration', 'Photosynthesis, thermal decomposition'))
     + '<p>Remember it by the words: <strong>ex</strong>othermic, heat <strong>ex</strong>its.</p>')],
  'faqs': [('What does endothermic mean in chemistry?', '<p>A reaction that takes in energy from its surroundings, so the temperature around it falls. The reaction in a sports cold pack feels cold for this reason.</p>'),
           ('Is making bonds exothermic?', '<p>Yes. Making bonds always gives out energy, and breaking bonds always takes it in. The overall reaction depends on which is bigger.</p>')]},

 'supply-and-demand': {'sections': [
    (2, 'Demand curve vs supply curve',
     '<p>The demand curve shows what <strong>buyers</strong> want at each price and slopes down. The supply curve shows what <strong>sellers</strong> offer at each price and slopes up. The market price is where they cross.</p>'
     + table(('', 'Demand curve', 'Supply curve'),
             ('Shows', 'Buyers', 'Sellers'),
             ('Slopes', 'Down', 'Up'),
             ('When the price rises', 'Quantity demanded falls', 'Quantity supplied rises'),
             ('Shifts because of', 'Income, tastes, other prices', 'Costs, technology, taxes')))],
  'faqs': [('What is supply and demand in simple terms?', '<p>Demand is how much people want to buy at each price. Supply is how much firms want to sell. Together they set the price: too much demand pushes it up, and too much supply pushes it down.</p>')]},

 'price-elasticity-of-demand': {'sections': [
    (1, 'Is PED positive or negative?',
     '<p>PED is almost always <strong>negative</strong>, because price and quantity demanded move in opposite directions. When people say demand is elastic or inelastic, they ignore the minus sign and look only at the size of the number.</p>'
     '<p>Some courses, mostly in the US, use the <strong>midpoint formula</strong>, which divides by the average of the old and new values. It gives the same answer whether the price goes up or down.</p>'
     '<div class="ex"><b>Same sandwich, midpoint formula</b>Quantity: −20 ÷ 190 = −10.5%. Price: 1 ÷ 4.50 = 22.2%. PED = −10.5 ÷ 22.2 = <strong>−0.47</strong>, still inelastic.</div>')],
  'faqs': [('What does PED stand for in economics?', '<p>Price elasticity of demand. It measures how much the quantity demanded changes when the price changes.</p>')]},

 'the-heart': {'sections': [
    (3, 'Which parts of the heart have oxygenated blood?',
     '<p>The <strong>left side</strong> of the heart has oxygenated blood and the <strong>right side</strong> has deoxygenated blood. So the left ventricle is oxygenated and the right ventricle is deoxygenated.</p>'
     + table(('Part', 'Blood', 'Going to'),
             ('Right atrium', 'Deoxygenated', 'Right ventricle'),
             ('Right ventricle', 'Deoxygenated', 'Lungs'),
             ('Left atrium', 'Oxygenated', 'Left ventricle'),
             ('Left ventricle', 'Oxygenated', 'The rest of the body')))],
  'faqs': [('Is the left ventricle oxygenated or deoxygenated?', '<p>Oxygenated. It fills with blood that has just come back from the lungs, then pumps it through the aorta to the body.</p>')]},

 'natural-selection': {'sections': [
    (1, 'Is natural selection the same as evolution?',
     '<p>No. <strong>Evolution</strong> is the change in the inherited characteristics of a population over many generations. <strong>Natural selection</strong> is one way it happens, and the main one that makes living things fit their environment.</p>'
     '<p>Chance can also change a population, which is called genetic drift. So evolution is the change, and natural selection is one cause of it.</p>')],
  'faqs': [('Why is variation important in natural selection?', '<p>If every individual were the same, none would have an advantage to pass on. Variation, which first comes from mutations, gives natural selection something to act on.</p>')]},

 'genetics-and-inheritance': {'sections': [
    (2, 'Punnett square results for every cross',
     '<p>With one gene and two alleles there are only a few crosses to know. Here B is dominant and b is recessive.</p>'
     + table(('Parents', 'Offspring genotypes', 'Show the dominant trait'),
             ('BB × bb', 'All Bb', '100%'),
             ('BB × Bb', '1 BB : 1 Bb', '100%'),
             ('Bb × Bb', '1 BB : 2 Bb : 1 bb', '75% (3 : 1)'),
             ('Bb × bb', '1 Bb : 1 bb', '50% (1 : 1)'),
             ('bb × bb', 'All bb', '0%')))],
  'faqs': [('What is a Punnett square used for?', '<p>It shows every combination of alleles the parents could pass on, so you can work out the chance of each genotype and characteristic in their offspring.</p>')]},

 'newtons-laws-of-motion': {'sections': [
    (0, 'What are Newton\'s 1st, 2nd and 3rd laws?',
     '<ol><li><strong>First law:</strong> an object stays still, or keeps moving at a steady speed in a straight line, unless a resultant force acts on it.</li>'
     '<li><strong>Second law:</strong> resultant force = mass × acceleration (F = ma).</li>'
     '<li><strong>Third law:</strong> when one object pushes another, the other pushes back with an equal force in the opposite direction.</li></ol>')],
  'faqs': []},
}

# The lesson on the homepage, as a video on the page about the same thing. Shown before the section with this heading.
FILM = {'newtons-laws-of-motion': {
    'before': "Newton's second law", 'heading': "Watch Emma teach Newton's second law", 'name': "Newton's second law explained on a whiteboard (F = ma)",
    'desc': "Emma, Chalkline's AI tutor, teaches Newton's second law on a whiteboard: what F = ma means, two worked examples with a box on ice and on a rough floor, and a quick check.",
    'wide': '/sample/newton-wide', 'phone': '/sample/newton-phone', 'date': '2026-12-29T18:20:00+02:00', 'length': 'PT2M34S',
    'script': SCRIPT}}
