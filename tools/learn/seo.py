"""Search titles and exam-style questions for the topic pages (used by build.py).

TITLES: the <title> for each topic. Google autocomplete shows students add "gcse", "a level", "aqa", "questions"
to almost every topic search, so each title names the level. The level shown on the page comes from the title.
EXAM: two exam-style questions per topic, with mark-scheme style answers. Every answer must be checked and correct.
"""

TITLES = {
 # Biology
 'photosynthesis': 'Photosynthesis GCSE & A Level: Equation and Stages Explained',
 'cellular-respiration': 'Respiration GCSE & A Level: Aerobic vs Anaerobic Explained',
 'mitosis-and-meiosis': 'Mitosis vs Meiosis GCSE & A Level: Differences Explained',
 'dna-replication': 'DNA Structure and Replication GCSE & A Level Explained',
 'the-heart': 'The Heart GCSE Biology: Structure, Diagram and Blood Flow',
 'enzymes': 'Enzymes GCSE & A Level: Lock and Key Model Explained',
 'osmosis-and-diffusion': 'Osmosis vs Diffusion vs Active Transport: GCSE Biology',
 'natural-selection': 'Natural Selection & Evolution GCSE Biology Explained',
 'cell-structure': 'Animal and Plant Cells GCSE: Structure and Diagram',
 'protein-synthesis': 'Protein Synthesis GCSE & A Level: Transcription, Translation',
 'the-immune-system': 'The Immune System GCSE & A Level Biology Explained',
 'homeostasis': 'Homeostasis GCSE Biology: Blood Glucose & Temperature',
 'genetics-and-inheritance': 'Genetics & Inheritance GCSE: Punnett Squares Explained',
 # Chemistry
 'atomic-structure': 'Atomic Structure GCSE Chemistry: Isotopes & Electron Shells',
 'ionic-and-covalent-bonding': 'Ionic vs Covalent vs Metallic Bonds: GCSE Chemistry',
 'the-mole': 'Moles Formula & Calculations: GCSE & A Level Chemistry',
 'balancing-chemical-equations': 'How to Balance Chemical Equations: GCSE Step by Step',
 'acids-bases-and-ph': 'Acids, Bases, Alkalis and the pH Scale: GCSE Chemistry',
 'rates-of-reaction': 'Rates of Reaction GCSE Chemistry: Collision Theory',
 'the-periodic-table': 'The Periodic Table GCSE Chemistry: Groups and Trends',
 'electrolysis': 'Electrolysis GCSE Chemistry: Electrode Products & Half Equations',
 'redox-reactions': 'Redox Reactions GCSE & A Level: Oxidation and Reduction',
 'energy-changes': 'Exothermic & Endothermic Reactions GCSE Chemistry',
 'alkanes-and-alkenes': 'Alkanes and Alkenes GCSE Chemistry Explained',
 # Physics
 'newtons-laws-of-motion': "Newton's Laws of Motion GCSE Physics, with Examples",
 'speed-velocity-and-acceleration': 'Speed, Velocity & Acceleration GCSE Physics Equations',
 'ohms-law': "Ohm's Law GCSE Physics: V = IR with Examples",
 'waves': 'Waves GCSE Physics: Transverse, Longitudinal & Wave Equation',
 'conservation-of-energy': 'Energy Stores & Conservation of Energy GCSE Physics',
 'series-and-parallel-circuits': 'Series and Parallel Circuits GCSE Physics Explained',
 'momentum': 'Momentum GCSE & A Level Physics: Collisions and Impulse',
 'electromagnetic-spectrum': 'Electromagnetic Spectrum GCSE Physics: Order, Uses, Dangers',
 'specific-heat-capacity': 'Specific Heat Capacity GCSE Physics: Equation & Examples',
 'radioactivity': 'Radioactivity GCSE Physics: Alpha, Beta, Gamma & Half-Life',
 # Maths
 'quadratic-equations': 'Solving Quadratic Equations GCSE Maths: 3 Methods',
 'pythagoras-theorem': "Pythagoras' Theorem GCSE Maths, with Worked Examples",
 'trigonometry-sohcahtoa': 'SOH CAH TOA: GCSE Trigonometry with Examples',
 'simultaneous-equations': 'Simultaneous Equations GCSE Maths: Elimination & Substitution',
 'differentiation': 'Differentiation A Level Maths: Rules and Worked Examples',
 'integration': 'Integration A Level Maths: Rules and Worked Examples',
 'probability-basics': 'Probability GCSE Maths: Rules and Tree Diagrams',
 'straight-line-graphs': 'Straight Line Graphs GCSE Maths: y = mx + c Explained',
 'mean-median-mode': 'Mean, Median, Mode and Range GCSE Maths, with Examples',
 'standard-deviation': 'Standard Deviation A Level Maths, with a Worked Example',
 'logarithms': 'Logarithms A Level Maths: Laws of Logs and Examples',
 'sequences-and-series': 'Arithmetic & Geometric Sequences GCSE & A Level Maths',
 # Economics
 'supply-and-demand': 'Supply and Demand A Level Economics: Diagrams Explained',
 'price-elasticity-of-demand': 'Price Elasticity of Demand (PED) Formula: A Level Economics',
 'opportunity-cost': 'Opportunity Cost and Scarcity A Level Economics',
 'gdp': 'GDP A Level Economics: What It Measures and How',
 'inflation': 'Inflation A Level Economics: Causes, Effects, Measurement',
 'aggregate-demand-and-supply': 'AD–AS Model A Level Economics: Aggregate Demand & Supply',
 'is-lm-model': 'The IS–LM Model Explained: University Macroeconomics',
 'phillips-curve': 'The Phillips Curve A Level Economics: Short & Long Run',
 'market-failure-and-externalities': 'Market Failure & Externalities A Level Economics',
 'monetary-and-fiscal-policy': 'Monetary vs Fiscal Policy A Level Economics Explained',
 'perfect-competition-and-monopoly': 'Perfect Competition vs Monopoly A Level Economics',
}


def level(slug):
    """(short label for the description and badge, schema educationalLevel) from the title."""
    t = TITLES.get(slug, '')
    if 'University' in t:
        return 'University', 'University'
    if 'GCSE & A Level' in t:
        return 'GCSE and A level', 'GCSE and A level'
    if 'GCSE' in t:
        return 'GCSE', 'GCSE'
    if 'A Level' in t:
        return 'A level', 'A level'
    return '', 'Secondary school and university'


# (question, marks, answer). Answers may hold simple HTML.
EXAM = {
 'photosynthesis': [
  ('Write the word equation for photosynthesis.', 2, 'carbon dioxide + water → glucose + oxygen (1 mark for the reactants, 1 for the products). Light energy is absorbed by chlorophyll.'),
  ('Explain why the rate of photosynthesis stops increasing at high light intensity.', 2, 'Another factor, such as carbon dioxide concentration or temperature, becomes the limiting factor (1), so giving more light no longer raises the rate (1).'),
 ],
 'cellular-respiration': [
  ('Give two differences between aerobic and anaerobic respiration in humans.', 2, 'Any two: aerobic uses oxygen, anaerobic does not; aerobic produces carbon dioxide and water, anaerobic produces lactic acid; aerobic releases much more energy per glucose.'),
  ('Explain why a sprinter keeps breathing heavily after a race.', 3, 'During the race, muscles respired anaerobically and made lactic acid (1). This creates an oxygen debt (1). Extra oxygen is needed to break down the lactic acid, which the blood carries to the liver (1).'),
 ],
 'mitosis-and-meiosis': [
  ('A human body cell has 46 chromosomes. How many does a sperm cell have, and why?', 2, '23 (1). Sperm are made by meiosis, which halves the chromosome number, so fertilisation restores 46 (1).'),
  ('Give two differences between mitosis and meiosis.', 2, 'Any two: mitosis makes 2 cells, meiosis makes 4; mitosis cells are genetically identical, meiosis cells are genetically different; mitosis cells are diploid, meiosis cells are haploid; mitosis is for growth and repair, meiosis makes gametes.'),
 ],
 'dna-replication': [
  ('Which bases pair together in DNA?', 2, 'Adenine with thymine (1); cytosine with guanine (1).'),
  ('Explain why DNA replication is called semi-conservative.', 2, 'Each original strand acts as a template (1), so each new DNA molecule contains one original strand and one newly made strand (1).'),
 ],
 'the-heart': [
  ('Describe the path of blood from the body, through the heart, to the lungs.', 3, 'Vena cava → right atrium (1) → right ventricle (1) → pulmonary artery → lungs (1), passing through valves that stop backflow.'),
  ('Explain why the wall of the left ventricle is thicker than the wall of the right ventricle.', 2, 'The left ventricle pumps blood all around the body, so it needs more muscle to produce a higher pressure (1). The right ventricle only pumps blood to the nearby lungs (1).'),
 ],
 'enzymes': [
  ('Explain why enzyme activity falls above the optimum temperature.', 3, 'The enzyme is denatured: the shape of its active site changes (1), so the substrate no longer fits (1) and fewer enzyme–substrate complexes form (1).'),
  ('What is meant by "enzymes are specific"?', 2, 'Each enzyme catalyses only one reaction (1), because only one substrate has a shape complementary to its active site (1).'),
 ],
 'osmosis-and-diffusion': [
  ('Define osmosis.', 2, 'The net movement of water molecules from a dilute solution to a more concentrated solution (1) across a partially permeable membrane (1).'),
  ('A potato cylinder is put in concentrated salt solution. Predict and explain what happens to its mass.', 3, 'The mass decreases (1). The solution is more concentrated than the potato cells (1), so water leaves the cells by osmosis (1).'),
 ],
 'natural-selection': [
  ('Explain how a population of bacteria becomes resistant to an antibiotic.', 4, 'A random mutation makes some bacteria resistant (1). The antibiotic kills the non-resistant bacteria (1). Resistant bacteria survive and reproduce (1), passing on the resistance gene, so the resistant strain spreads (1).'),
  ('Why are fossils evidence for evolution?', 2, 'They show how organisms have changed over long periods of time (1); fossils in deeper, older rock layers show earlier, simpler forms and possible ancestors (1).'),
 ],
 'cell-structure': [
  ('Name three structures found in plant cells but not in animal cells.', 3, 'Cell wall (1), chloroplasts (1), permanent vacuole (1).'),
  ('State the function of mitochondria and of ribosomes.', 2, 'Mitochondria: site of aerobic respiration, releasing energy (1). Ribosomes: where proteins are made (1).'),
 ],
 'protein-synthesis': [
  ('Where in a cell do transcription and translation happen?', 2, 'Transcription: in the nucleus (1). Translation: at ribosomes in the cytoplasm (1).'),
  ('Describe the role of tRNA in translation.', 3, 'Each tRNA carries a specific amino acid (1). Its anticodon pairs with the complementary codon on the mRNA (1), so amino acids are brought in the right order and joined by peptide bonds (1).'),
 ],
 'the-immune-system': [
  ('Describe two ways white blood cells defend the body against pathogens.', 2, 'Any two: phagocytosis (engulfing and digesting pathogens); producing antibodies; producing antitoxins.'),
  ('Explain how a vaccine protects you from a disease.', 3, 'It contains a dead or inactive form of the pathogen, or its antigens (1). Lymphocytes make antibodies and memory cells (1). If the real pathogen enters later, memory cells make antibodies faster and in larger amounts, so it is destroyed before you become ill (1).'),
 ],
 'homeostasis': [
  ('Blood glucose rises after a meal. Describe how the body brings it back to normal.', 3, 'The pancreas detects the rise (1) and releases insulin (1). Insulin makes cells take up glucose, and the liver and muscles convert glucose into glycogen (1).'),
  ('Explain how vasoconstriction helps when the body is too cold.', 2, 'Blood vessels supplying the skin capillaries narrow (1), so less blood flows near the skin surface and less heat is lost (1).'),
 ],
 'genetics-and-inheritance': [
  ('Two parents are both heterozygous (Bb) for eye colour. Brown (B) is dominant to blue (b). What is the probability that their child has blue eyes?', 3, 'Punnett square gives BB, Bb, Bb, bb (1). Only bb has blue eyes (1). Probability = 1 in 4, or 25% (1).'),
  ('Define genotype and phenotype.', 2, 'Genotype: the alleles an organism has, e.g. Bb (1). Phenotype: the characteristic that is expressed, e.g. brown eyes (1).'),
 ],
 'atomic-structure': [
  ('An atom of potassium has atomic number 19 and mass number 39. How many protons, neutrons and electrons does it have?', 3, '19 protons (1), 20 neutrons (1), 19 electrons (1).'),
  ('Chlorine is 75% chlorine-35 and 25% chlorine-37. Calculate its relative atomic mass.', 2, '(35 × 75 + 37 × 25) ÷ 100 (1) = 35.5 (1).'),
 ],
 'ionic-and-covalent-bonding': [
  ('Explain why sodium chloride has a high melting point.', 2, 'It has a giant ionic lattice (1) with strong electrostatic forces between oppositely charged ions, which need a lot of energy to overcome (1).'),
  ('Explain why graphite conducts electricity but diamond does not.', 2, 'In graphite each carbon is bonded to three others, leaving one delocalised electron per atom that can move (1). In diamond all four outer electrons are in covalent bonds, so none are free to move (1).'),
 ],
 'the-mole': [
  ('Calculate the number of moles in 10 g of calcium carbonate, CaCO₃. (Aᵣ: Ca = 40, C = 12, O = 16)', 2, 'Mᵣ = 40 + 12 + 3 × 16 = 100 (1). Moles = 10 ÷ 100 = 0.1 mol (1).'),
  ('What mass of magnesium oxide forms when 4.8 g of magnesium burns? 2Mg + O₂ → 2MgO (Aᵣ: Mg = 24, O = 16)', 3, 'Moles of Mg = 4.8 ÷ 24 = 0.2 (1). The ratio Mg : MgO is 1 : 1, so 0.2 mol MgO forms (1). Mass = 0.2 × 40 = 8.0 g (1).'),
 ],
 'balancing-chemical-equations': [
  ('Balance: __Al + __O₂ → __Al₂O₃', 1, '4Al + 3O₂ → 2Al₂O₃'),
  ('Balance: __CH₄ + __O₂ → __CO₂ + __H₂O', 1, 'CH₄ + 2O₂ → CO₂ + 2H₂O'),
 ],
 'acids-bases-and-ph': [
  ('Write the general word equation for an acid reacting with a metal carbonate.', 1, 'acid + metal carbonate → salt + water + carbon dioxide'),
  ('Hydrochloric acid has pH 1 and ethanoic acid of the same concentration has pH 3. Explain why.', 2, 'Hydrochloric acid is a strong acid that fully ionises in water (1). Ethanoic acid is weak and only partially ionises, so it has a lower concentration of H⁺ ions and a higher pH (1).'),
 ],
 'rates-of-reaction': [
  ('Use collision theory to explain why raising the temperature increases the rate of reaction.', 3, 'Particles move faster (1), so they collide more often (1), and a greater proportion of collisions have at least the activation energy, giving more successful collisions per second (1).'),
  ('Explain why powdered marble reacts faster with acid than marble chips of the same mass.', 2, 'The powder has a larger surface area (1), so more particles are exposed and collisions happen more often (1).'),
 ],
 'the-periodic-table': [
  ('Explain why group 1 metals become more reactive down the group.', 3, 'The outer electron is further from the nucleus (1) and more shielded by inner shells, so it is less strongly attracted (1) and is lost more easily (1).'),
  ('Why are the noble gases unreactive?', 1, 'They have a full outer shell of electrons, a stable arrangement, so they do not need to gain, lose or share electrons.'),
 ],
 'electrolysis': [
  ('Predict the product at each electrode when molten lead bromide is electrolysed.', 2, 'Lead at the cathode (negative electrode) (1); bromine at the anode (positive electrode) (1).'),
  ('Aqueous sodium chloride is electrolysed. Name the product at the cathode and explain why.', 2, 'Hydrogen (1). Sodium is more reactive than hydrogen, so H⁺ ions from the water are discharged instead of Na⁺ (1).'),
 ],
 'redox-reactions': [
  ('In Mg + CuSO₄ → MgSO₄ + Cu, which substance is oxidised? Explain in terms of electrons.', 2, 'Magnesium (1), because it loses electrons: Mg → Mg²⁺ + 2e⁻ (1).'),
  ('Write the half equation for chloride ions forming chlorine at the anode.', 1, '2Cl⁻ → Cl₂ + 2e⁻'),
 ],
 'energy-changes': [
  ('The temperature of a reaction mixture rises from 20 °C to 32 °C. Is the reaction exothermic or endothermic? Explain.', 2, 'Exothermic (1), because energy is transferred from the reaction to the surroundings (1).'),
  ('Explain, in terms of bonds, why a reaction is endothermic.', 2, 'More energy is needed to break the bonds in the reactants (1) than is released when the bonds in the products form (1).'),
 ],
 'alkanes-and-alkenes': [
  ('Describe a test to tell an alkane from an alkene.', 3, 'Add bromine water (1). The alkene turns it from orange to colourless (1); with the alkane it stays orange (1).'),
  ('Give the general formula of the alkanes and the formula of the alkane with 5 carbon atoms.', 2, 'CₙH₂ₙ₊₂ (1); C₅H₁₂ (1).'),
 ],
 'newtons-laws-of-motion': [
  ('A 1200 kg car accelerates at 2.5 m/s². Calculate the resultant force on it.', 2, 'F = ma = 1200 × 2.5 (1) = 3000 N (1).'),
  ('A book rests on a table. Describe the Newton\'s third law force pair between the book and the table.', 2, 'The book pushes down on the table and the table pushes up on the book with an equal and opposite force (1). Both are contact forces acting on different objects (1). (The book\'s weight and the table\'s push are not a third-law pair.)'),
 ],
 'speed-velocity-and-acceleration': [
  ('A cyclist speeds up from 4 m/s to 10 m/s in 3 s. Calculate the acceleration.', 2, 'a = (10 − 4) ÷ 3 (1) = 2 m/s² (1).'),
  ('Explain why a car going round a roundabout at a constant speed is accelerating.', 2, 'Its direction is changing, so its velocity is changing (1). Acceleration is the rate of change of velocity (1).'),
 ],
 'ohms-law': [
  ('A current of 0.5 A flows through a 12 Ω resistor. Calculate the potential difference across it.', 2, 'V = IR = 0.5 × 12 (1) = 6 V (1).'),
  ('Describe how the resistance of a filament lamp changes as the current increases, and explain why.', 2, 'The resistance increases (1). The filament gets hotter, so its ions vibrate more and electrons collide with them more often (1).'),
 ],
 'waves': [
  ('A wave has a frequency of 50 Hz and a wavelength of 4 m. Calculate its speed.', 2, 'v = fλ = 50 × 4 (1) = 200 m/s (1).'),
  ('Give one difference between transverse and longitudinal waves, with an example of each.', 3, 'Transverse waves oscillate at right angles to the direction of energy transfer; longitudinal waves oscillate parallel to it (1). Transverse example: light or ripples on water (1). Longitudinal example: sound (1).'),
 ],
 'conservation-of-energy': [
  ('A 2 kg ball is lifted 5 m. Calculate the gain in gravitational potential energy. (g = 9.8 N/kg)', 2, 'Eₚ = mgh = 2 × 9.8 × 5 (1) = 98 J (1).'),
  ('The ball is dropped. Ignoring air resistance, calculate its speed just before it hits the ground.', 3, 'All 98 J becomes kinetic energy (1). ½ × 2 × v² = 98, so v² = 98 (1). v ≈ 9.9 m/s (1).'),
 ],
 'series-and-parallel-circuits': [
  ('Two 6 Ω resistors are connected in series to a 12 V battery. Calculate the current.', 2, 'Total resistance = 6 + 6 = 12 Ω (1). I = V ÷ R = 12 ÷ 12 = 1 A (1).'),
  ('Give one advantage of wiring the lights in a house in parallel.', 1, 'Any one: each light gets the full supply voltage; each can be switched on and off separately; if one bulb breaks, the others stay on.'),
 ],
 'momentum': [
  ('Calculate the momentum of a 60 kg runner moving at 5 m/s.', 2, 'p = mv = 60 × 5 (1) = 300 kg m/s (1).'),
  ('A 2 kg trolley moving at 3 m/s hits a stationary 1 kg trolley and they stick together. Calculate their speed afterwards.', 3, 'Momentum before = 2 × 3 = 6 kg m/s (1). After: (2 + 1) × v = 6 (1), so v = 2 m/s (1).'),
 ],
 'electromagnetic-spectrum': [
  ('List the parts of the electromagnetic spectrum in order of increasing frequency.', 2, 'Radio waves, microwaves, infrared, visible light, ultraviolet, X-rays, gamma rays (2 marks for the correct order; 1 mark with one pair swapped).'),
  ('Give one use and one danger of ultraviolet radiation.', 2, 'Use (1): fluorescent lamps, security marking or sterilising water. Danger (1): skin cancer, sunburn or eye damage.'),
 ],
 'specific-heat-capacity': [
  ('Calculate the energy needed to heat 2 kg of water from 20 °C to 70 °C. (c = 4200 J/kg °C)', 2, 'ΔE = mcΔθ = 2 × 4200 × 50 (1) = 420 000 J (1).'),
  ('Suggest why the specific heat capacity measured in a school experiment is often higher than the true value.', 2, 'Energy is lost to the surroundings (1), so more energy is supplied than actually heats the block, making the calculated value too big (1).'),
 ],
 'radioactivity': [
  ('A radioactive sample has a half-life of 6 hours. What fraction of it remains after 18 hours?', 2, '18 hours is 3 half-lives (1), so ½ × ½ × ½ = ⅛ remains (1).'),
  ('Which type of nuclear radiation is the most ionising, and what stops it?', 2, 'Alpha (1); it is stopped by a sheet of paper or a few centimetres of air (1).'),
 ],
 'quadratic-equations': [
  ('Solve x² + 5x + 6 = 0.', 3, '(x + 2)(x + 3) = 0 (2), so x = −2 or x = −3 (1).'),
  ('Solve 2x² − 3x − 4 = 0, giving your answers to 2 decimal places.', 3, 'x = (3 ± √(9 + 32)) ÷ 4 = (3 ± √41) ÷ 4 (2), so x = 2.35 or x = −0.85 (1).'),
 ],
 'pythagoras-theorem': [
  ('A right-angled triangle has shorter sides of 6 cm and 8 cm. Find the length of the hypotenuse.', 2, '6² + 8² = 100 (1), so the hypotenuse = √100 = 10 cm (1).'),
  ('A 5 m ladder leans against a wall with its foot 1.4 m from the wall. How high up the wall does it reach?', 3, 'h² = 5² − 1.4² (1) = 25 − 1.96 = 23.04 (1), so h = 4.8 m (1).'),
 ],
 'trigonometry-sohcahtoa': [
  ('In a right-angled triangle the hypotenuse is 10 cm and the side opposite angle x is 6 cm. Find x to 1 decimal place.', 2, 'sin x = 6 ÷ 10 = 0.6 (1), so x = sin⁻¹(0.6) = 36.9° (1).'),
  ('The hypotenuse of a right-angled triangle is 12 cm. Find the side adjacent to a 40° angle, to 1 decimal place.', 2, 'adjacent = 12 × cos 40° (1) = 9.2 cm (1).'),
 ],
 'simultaneous-equations': [
  ('Solve 2x + y = 7 and x − y = 2.', 3, 'Add the equations: 3x = 9 (1), so x = 3 (1). Then y = 7 − 6 = 1 (1).'),
  ('Solve 3x + 2y = 12 and x + 2y = 8.', 3, 'Subtract the equations: 2x = 4 (1), so x = 2 (1). Then 2y = 6, so y = 3 (1).'),
 ],
 'differentiation': [
  ('Differentiate y = 4x³ − 5x² + 7x − 2.', 2, 'dy/dx = 12x² − 10x + 7 (2; 1 mark for two terms correct).'),
  ('Find the coordinates of the stationary point on y = x² − 6x + 1.', 3, 'dy/dx = 2x − 6 (1). Setting 2x − 6 = 0 gives x = 3 (1). y = 9 − 18 + 1 = −8, so the point is (3, −8) (1).'),
 ],
 'integration': [
  ('Find ∫(6x² + 4x) dx.', 2, '2x³ + 2x² + c (1 for each term; remember the + c).'),
  ('Evaluate the definite integral of 2x from x = 1 to x = 3.', 2, '[x²] from 1 to 3 (1) = 9 − 1 = 8 (1).'),
 ],
 'probability-basics': [
  ('A bag holds 3 red and 5 blue counters. Two are taken without replacement. Find the probability that both are red.', 3, '3/8 (1) × 2/7 (1) = 6/56 = 3/28 (1).'),
  ('The probability that it rains tomorrow is 0.3. What is the probability that it does not rain?', 1, '1 − 0.3 = 0.7'),
 ],
 'straight-line-graphs': [
  ('Find the gradient and the y-intercept of the line 2y = 6x − 4.', 2, 'Divide by 2: y = 3x − 2. Gradient = 3 (1); y-intercept = −2 (1).'),
  ('Find the equation of the line through (1, 5) and (3, 9).', 3, 'Gradient = (9 − 5) ÷ (3 − 1) = 2 (1). 5 = 2 × 1 + c, so c = 3 (1). y = 2x + 3 (1).'),
 ],
 'mean-median-mode': [
  ('Find the mean, median, mode and range of 4, 7, 2, 7, 10.', 4, 'Mean = 30 ÷ 5 = 6 (1). In order: 2, 4, 7, 7, 10, so median = 7 (1). Mode = 7 (1). Range = 10 − 2 = 8 (1).'),
  ('The mean of 5 numbers is 8. Four of them are 6, 9, 10 and 5. Find the fifth number.', 2, 'Total = 5 × 8 = 40 (1). Fifth number = 40 − 30 = 10 (1).'),
 ],
 'standard-deviation': [
  ('Find the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9, treating them as a whole population.', 3, 'Mean = 40 ÷ 8 = 5 (1). Squared deviations: 9, 1, 1, 1, 0, 0, 4, 16, which sum to 32, so the variance = 32 ÷ 8 = 4 (1). Standard deviation = √4 = 2 (1).'),
  ('Two classes have the same mean test score, but class A has a larger standard deviation. What does this tell you?', 1, 'Class A\'s scores are more spread out from the mean (less consistent) than class B\'s.'),
 ],
 'logarithms': [
  ('Work out log₂ 8 + log₂ 4.', 2, 'log₂ 8 + log₂ 4 = log₂ 32 (1) = 5 (1). (Or 3 + 2 = 5.)'),
  ('Solve 3ˣ = 20, giving x to 3 significant figures.', 2, 'x = log 20 ÷ log 3 (1) = 2.73 (1).'),
 ],
 'sequences-and-series': [
  ('Find the nth term of 5, 8, 11, 14, …', 2, 'The common difference is 3, so 3n (1); 3n + 2 (1).'),
  ('A geometric sequence has first term 3 and common ratio 2. Find the sum of the first 6 terms.', 2, 'S₆ = 3(2⁶ − 1) ÷ (2 − 1) (1) = 3 × 63 = 189 (1).'),
 ],
 'supply-and-demand': [
  ('Using a supply and demand diagram, explain the effect on a market of a rise in the cost of raw materials.', 4, 'Costs rise, so the supply curve shifts left (1). At the old price there is now excess demand (1), so the price rises (1) and the equilibrium quantity falls (1).'),
  ('State two factors that would shift the demand curve for a normal good to the right.', 2, 'Any two: a rise in incomes; a rise in the price of a substitute; a fall in the price of a complement; a favourable change in tastes or advertising; population growth.'),
 ],
 'price-elasticity-of-demand': [
  ('The price of a good rises from £10 to £12 and quantity demanded falls from 100 to 90 units. Calculate the PED.', 2, '%Δ quantity = −10%, %Δ price = +20% (1). PED = −10 ÷ 20 = −0.5, which is price inelastic (1).'),
  ('Explain why a firm whose product has price-inelastic demand might raise its price.', 2, 'Quantity demanded falls by a smaller percentage than the price rises (1), so total revenue increases (1).'),
 ],
 'opportunity-cost': [
  ('Define opportunity cost.', 1, 'The value of the next best alternative forgone when a choice is made.'),
  ('A council spends £2 million on a new library instead of a new park, its next best option. What is the opportunity cost?', 2, 'The park (1), and the benefits it would have given residents (1).'),
 ],
 'gdp': [
  ('Name the four components of expenditure used to measure GDP.', 2, 'Consumption (C), investment (I), government spending (G) and net exports (X − M) (2 for all four, 1 for two or three).'),
  ('Why is real GDP a better measure of economic growth than nominal GDP?', 2, 'Real GDP is adjusted for inflation (1), so it shows the change in actual output rather than just rising prices (1).'),
 ],
 'inflation': [
  ('Distinguish between demand-pull and cost-push inflation.', 2, 'Demand-pull: aggregate demand grows faster than the economy\'s ability to supply (1). Cost-push: rising production costs, such as wages or raw materials, push prices up (1).'),
  ('Give two costs of high inflation.', 2, 'Any two: people on fixed incomes lose purchasing power; savers lose out if interest rates are below inflation; exports become less competitive; uncertainty discourages investment; menu and shoe-leather costs.'),
 ],
 'aggregate-demand-and-supply': [
  ('List the components of aggregate demand.', 1, 'AD = C + I + G + (X − M)'),
  ('Using AD–AS analysis, explain the likely effect of a cut in interest rates on real output and the price level.', 3, 'Borrowing becomes cheaper, so consumption and investment rise (1). AD shifts to the right (1). Real output and the price level both rise, by amounts that depend on how much spare capacity there is (1).'),
 ],
 'is-lm-model': [
  ('What does a point on the LM curve represent?', 2, 'A combination of income and the interest rate (1) at which the money market is in equilibrium: money demand equals money supply (1).'),
  ('Using IS–LM, explain the effect of an increase in government spending.', 3, 'The IS curve shifts right (1). Income and the interest rate both rise (1). The higher interest rate crowds out some private investment, so income rises by less than the full multiplier effect (1).'),
 ],
 'phillips-curve': [
  ('What relationship does the short-run Phillips curve show?', 1, 'An inverse (trade-off) relationship between unemployment and inflation.'),
  ('Why is the long-run Phillips curve vertical?', 2, 'Workers adjust their inflation expectations (1), so in the long run unemployment returns to its natural rate whatever the rate of inflation (1).'),
 ],
 'market-failure-and-externalities': [
  ('Define a negative externality and give an example.', 2, 'A cost to a third party that is not reflected in the market price (1). Example: pollution from a factory (1).'),
  ('Explain why a government might tax a good that creates negative externalities.', 3, 'The market overproduces because private cost is below social cost (1). A tax raises costs and shifts supply left (1), reducing output towards the socially optimal level and internalising the externality (1).'),
 ],
 'monetary-and-fiscal-policy': [
  ('Distinguish between monetary policy and fiscal policy.', 2, 'Monetary policy: the central bank changes interest rates or the money supply (1). Fiscal policy: the government changes its spending and taxation (1).'),
  ('Explain how raising interest rates can reduce inflation.', 3, 'Borrowing becomes more expensive and saving more attractive (1), so consumption and investment fall (1). Aggregate demand falls, easing demand-pull inflation (1).'),
 ],
 'perfect-competition-and-monopoly': [
  ('State three characteristics of perfect competition.', 3, 'Any three: many buyers and sellers; identical (homogeneous) products; perfect information; no barriers to entry or exit; firms are price takers.'),
  ('Why can a monopoly earn supernormal profit in the long run when a perfectly competitive firm cannot?', 2, 'Barriers to entry stop new firms entering the monopoly\'s market (1). In perfect competition, supernormal profit attracts new firms, which pushes the price down until only normal profit is made (1).'),
 ],
}
