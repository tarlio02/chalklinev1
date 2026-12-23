"""Whiteboard boards for the topic and feature pages, written in the app's own board commands.

tools/learn/render_boards.js plays each one on the real Chalkline whiteboard (app/whiteboard.html) and saves a
screenshot to learn/boards/<slug>.webp (laptop shape) and learn/boards/<slug>-m.webp (phone), so every page shows
exactly what Emma draws in a lesson. Keep each board to about one screen: a title, one figure, and a row of cards
or a callout. Every fact must be correct.
"""


def T(text):
    return {'op': 'add_title', 'id': 't', 'text': text}


def card(i, title, *pts):
    return {'op': 'add_note', 'id': 'n%d' % i, 'lines': ['%d. %s' % (i, title)] + ['- ' + p for p in pts]}


def cards(*cs):
    return [card(i + 1, c[0], *c[1:]) for i, c in enumerate(cs)]


def tpl(name, title, **o):
    return {'op': 'add_drawing', 'id': 'd', 'title': title, 'items': [dict({'t': 'template', 'name': name}, **o)]}


def eq(i, latex, tag=None, note=None, why=None):
    c = {'op': 'add_equation', 'id': 'e%d' % i, 'latex': latex}
    if tag: c['tag'] = tag
    if note: c['note'] = note
    if why: c['why'] = why
    return c


def flow(nodes, dir='right', labels=None, loop=False):
    c = {'op': 'add_flow', 'id': 'f', 'nodes': nodes, 'dir': dir}
    if labels: c['labels'] = labels
    if loop: c['loop'] = True
    return c


def call(kind, *lines, title=None):
    c = {'op': 'add_callout', 'id': 'c' + kind, 'kind': kind, 'lines': list(lines)}
    if title: c['title'] = title
    return c


def table(rows):
    return {'op': 'add_table', 'id': 'tb', 'rows': rows}


def plot(**o):
    o.setdefault('w', 760); o['h'] = o.pop('fixed_h', None) or max(o.get('h', 0), 360)
    return dict({'op': 'add_plot', 'id': 'p'}, **o)


def dia(kind, **o):
    return dict({'op': 'add_diagram', 'id': 'g', 'kind': kind}, **o)


def chart(type_, **o):
    o.setdefault('w', 720); o['h'] = max(o.get('h', 0), 320)
    return dict({'op': 'add_chart', 'id': 'ch', 'type': type_}, **o)


def text(s):
    return {'op': 'add_text', 'id': 'x', 'text': s}


B = {
 # ---------------- Biology ----------------
 'photosynthesis': [T('Photosynthesis'),
  eq(1, r'6CO_2 + 6H_2O \xrightarrow{\text{light, chlorophyll}} C_6H_{12}O_6 + 6O_2', tag='Balanced equation'),
  plot(title='Rate and light intensity', fns=[{'f': '10(1-e^(-0.5x))', 'domain': [0, 10]}], xmin=0, xmax=10, ymin=0, ymax=12,
       xLabel='Light intensity', yLabel='Rate of photosynthesis', hlines=[{'y': 10, 'label': 'CO₂ or temperature now limits'}], h=300),
  *cards(('Where it happens', 'Chloroplasts in leaf cells', 'Chlorophyll absorbs light'), ('Limiting factors', 'Light intensity', 'CO₂ concentration', 'Temperature'),
         ('Uses of glucose', 'Respiration', 'Stored as starch', 'Cellulose for cell walls')),
  call('example', 'Test a leaf for starch: boil in ethanol to remove chlorophyll, then add iodine. Blue-black means starch is present.')],
 'cellular-respiration': [T('Cellular respiration'),
  eq(1, r'C_6H_{12}O_6 + 6O_2 \rightarrow 6CO_2 + 6H_2O \;(+\text{ energy})', tag='Aerobic respiration'),
  table([['', 'Aerobic', 'Anaerobic (muscles)'], ['Oxygen?', 'Yes', 'No'], ['Products', 'CO₂ + water', 'Lactic acid'], ['Energy released', 'A lot', 'Much less'],
         ['Where', 'Mitochondria', 'Cytoplasm']]),
  eq(2, r'\text{glucose} \rightarrow \text{lactic acid}', tag='Anaerobic in muscles'),
  *cards(('Oxygen debt', 'Extra oxygen after exercise', 'Breaks down lactic acid'), ('In yeast', 'Anaerobic: ethanol + CO₂', 'Used in bread and brewing'), ('Uses of energy', 'Muscle contraction', 'Keeping warm', 'Building molecules')),
  call('warning', 'Respiration RELEASES energy from glucose. It is not breathing.')],
 'mitosis-and-meiosis': [T('Mitosis vs meiosis'),
  dia('compare', title='Two kinds of cell division', columns=[
      {'title': 'Mitosis', 'points': ['One division', '2 daughter cells', 'Diploid (46 in humans)', 'Genetically identical', 'Growth, repair, asexual reproduction']},
      {'title': 'Meiosis', 'points': ['Two divisions', '4 daughter cells', 'Haploid (23 in humans)', 'Genetically different', 'Makes gametes (sperm and eggs)']}],
      both=['DNA copied first', 'Happen in the nucleus']),
  dia('cycle', id='g2', title='The cell cycle', stages=[{'title': 'Growth', 'text': 'cell grows, organelles copied'}, {'title': 'DNA replication', 'text': 'chromosomes copied'},
      {'title': 'Mitosis', 'text': 'chromosomes pulled apart'}, {'title': 'Cytokinesis', 'text': 'cytoplasm divides'}])],
 'dna-replication': [T('DNA structure and replication'),
  *cards(('Structure', 'Double helix of two strands', 'Sugar–phosphate backbone', 'Bases joined by hydrogen bonds'), ('Base pairs', 'A pairs with T', 'C pairs with G', 'Complementary pairing'),
         ('Nucleotide', 'Phosphate', 'Deoxyribose sugar', 'One base')),
  flow(['Helicase unzips the helix', 'Each strand is a template', 'Free nucleotides pair up', 'DNA polymerase joins them', 'Two identical molecules'], labels=['', '', '', '']),
  table([['Strand', 'Bases'], ['Template', 'A T G C C A'], ['New strand', 'T A C G G T']]),
  call('definition', 'Semi-conservative: each new DNA molecule keeps one original strand.')],
 'the-heart': [T('The human heart'), tpl('heart', 'Blood flow through the heart'),
  *cards(('Right side', 'Deoxygenated blood in', 'Pumped to the lungs'), ('Left side', 'Oxygenated blood in', 'Pumped round the body'), ('Valves', 'Stop blood flowing back', 'Make the lub-dub sound')),
  call('warning', 'The left ventricle has the thickest wall because it pumps blood all round the body, not just to the lungs.')],
 'enzymes': [T('Enzymes'),
  plot(title='Enzyme activity and temperature', fns=[{'f': '10e^(-((x-37)/12)^2)', 'label': 'activity', 'domain': [0, 65]}], xmin=0, xmax=65, ymin=0, ymax=12,
       xLabel='Temperature (°C)', yLabel='Rate of reaction', vlines=[{'x': 37, 'label': 'optimum'}], h=300),
  *cards(('Lock and key', 'Substrate fits the active site', 'Enzyme–substrate complex forms'), ('Too hot', 'Active site changes shape', 'Enzyme is denatured'), ('Wrong pH', 'Bonds holding the shape break', 'Each enzyme has an optimum pH')),
  call('definition', 'Enzyme: a biological catalyst (a protein) that speeds up a reaction without being used up.')],
 'osmosis-and-diffusion': [T('Diffusion, osmosis and active transport'),
  table([['', 'Diffusion', 'Osmosis', 'Active transport'], ['What moves', 'Any particles', 'Water only', 'Particles (e.g. ions)'], ['Direction', 'High → low concentration', 'Dilute → concentrated solution', 'Low → high concentration'],
         ['Energy needed?', 'No', 'No', 'Yes, from respiration'], ['Membrane', 'Not needed', 'Partially permeable', 'Carrier proteins'], ['Example', 'O₂ into blood', 'Water into root hairs', 'Mineral ions into roots']]),
  *cards(('Faster diffusion', 'Bigger concentration gradient', 'Higher temperature', 'Larger surface area'), ('Plant cell in water', 'Water moves in', 'Cell becomes turgid'), ('In salty solution', 'Water moves out', 'Cell becomes plasmolysed')),
  call('example', 'Potato cylinders in strong sugar solution lose mass: water leaves the cells by osmosis.')],
 'natural-selection': [T('Natural selection and evolution'),
  flow(['Variation from mutations', 'Competition for resources', 'Best adapted survive', 'They reproduce', 'Alleles passed on', 'Population changes over time'], labels=['', '', '', '', '']),
  *cards(('Evidence', 'Fossils', 'Antibiotic resistance', 'DNA comparisons'), ('Example: bacteria', 'A mutation gives resistance', 'Antibiotic kills the rest', 'Resistant strain spreads'), ('Darwin', 'On the Origin of Species, 1859', 'Survival of the fittest')),
  table([['', 'Natural selection', 'Selective breeding'], ['Who selects?', 'The environment', 'Humans'], ['Speed', 'Very slow', 'Faster'], ['Example', 'Peppered moths', 'High-yield wheat']]),
  call('warning', 'Organisms do not change "in order to" survive. Variation already exists; the environment selects.')],
 'cell-structure': [T('Animal and plant cells'), tpl('plant_cell', 'A plant cell'),
  *cards(('In both', 'Nucleus, cytoplasm', 'Cell membrane', 'Mitochondria, ribosomes'), ('Plant cells only', 'Cell wall (cellulose)', 'Chloroplasts', 'Permanent vacuole'), ('Bacteria', 'No nucleus: DNA loop', 'Plasmids', 'Cell wall')),
  call('formula', 'Magnification = image size ÷ real size')],
 'protein-synthesis': [T('Protein synthesis'),
  flow(['DNA in nucleus', 'mRNA copy made', 'mRNA leaves nucleus', 'Ribosome reads codons', 'tRNA brings amino acids', 'Protein chain folds'], labels=['transcription', '', '', '', 'translation']),
  *cards(('Transcription', 'In the nucleus', 'RNA polymerase copies one gene', 'Makes mRNA'), ('Translation', 'At a ribosome', 'Each codon = 3 bases', 'Codes for one amino acid'), ('tRNA', 'Carries one amino acid', 'Anticodon pairs with codon', 'Peptide bonds join them')),
  table([['DNA', 'mRNA codon', 'tRNA anticodon', 'Amino acid'], ['TAC', 'AUG', 'UAC', 'Methionine (start)'], ['AAA', 'UUU', 'AAA', 'Phenylalanine'], ['ACT', 'UGA', '—', 'Stop']]),
  call('definition', 'mRNA uses U (uracil) instead of T. Each codon of 3 bases codes for one amino acid.')],
 'the-immune-system': [T('The immune system'),
  flow(['Pathogen enters', 'Phagocytes engulf it', 'Lymphocytes detect antigens', 'Antibodies made', 'Memory cells stay'], labels=['', '', '', '']),
  chart('line', title='Primary vs secondary response', cats=['0', '1', '2', '3', '4', '5', '6', '7', '8'], series=[{'name': 'First infection', 'values': [0, 1, 3, 2, 1, 0, 0, 0, 0]}, {'name': 'Second infection', 'values': [0, 0, 0, 0, 0, 2, 9, 7, 5]}], xLabel='Time (weeks)', yLabel='Antibody level', h=280),
  *cards(('First line', 'Skin', 'Mucus and cilia', 'Stomach acid'), ('White blood cells', 'Phagocytosis', 'Antibodies', 'Antitoxins'), ('Vaccines', 'Dead or weakened pathogen', 'Memory cells form', 'Faster response later'))],
 'homeostasis': [T('Homeostasis'),
  flow(['Blood glucose rises', 'Pancreas detects it', 'Insulin released', 'Glucose → glycogen in liver', 'Glucose back to normal'], labels=['', '', '', '']),
  flow(['Blood glucose falls', 'Pancreas detects it', 'Glucagon released', 'Glycogen → glucose', 'Glucose back to normal'], labels=['', '', '', '']) | {'id': 'f2'},
  *cards(('Too hot', 'Sweating', 'Vasodilation', 'Hairs lie flat'), ('Too cold', 'Shivering', 'Vasoconstriction', 'Hairs stand up'), ('Control system', 'Receptor', 'Coordination centre', 'Effector'))],
 'genetics-and-inheritance': [T('Genetics and inheritance'),
  table([['', 'B', 'b'], ['B', 'BB', 'Bb'], ['b', 'Bb', 'bb']]),
  call('example', 'Bb × Bb: 3 brown (BB, Bb, Bb) : 1 blue (bb). Probability of blue eyes = 1/4 = 25%.', title='Punnett square'),
  *cards(('Words to know', 'Gene: a section of DNA', 'Allele: a version of a gene', 'Genotype vs phenotype'), ('Dominant / recessive', 'Dominant shows with one copy', 'Recessive needs two copies'), ('Sex inheritance', 'XX = female', 'XY = male', '50% chance of each')),
  call('warning', 'A 3 : 1 ratio is a probability. A family with 4 children will not always have exactly 1 with blue eyes.')],
 # ---------------- Chemistry ----------------
 'atomic-structure': [T('Atomic structure'),
  {'op': 'add_drawing', 'id': 'd', 'title': 'A sodium atom (2,8,1)', 'w': 560, 'h': 330, 'items': [
      {'t': 'circle', 'x': 280, 'y': 165, 'r': 26, 'fill': 'orange', 'label': '11p 12n'},
      {'t': 'orbit', 'x': 280, 'y': 165, 'r': 60, 'n': 2}, {'t': 'orbit', 'x': 280, 'y': 165, 'r': 100, 'n': 8}, {'t': 'orbit', 'x': 280, 'y': 165, 'r': 140, 'n': 1},
      {'t': 'label', 'text': 'Nucleus', 'to': [300, 160]}, {'t': 'label', 'text': 'Electron shell', 'to': [420, 165]}]},
  table([['Particle', 'Relative mass', 'Charge', 'Where'], ['Proton', '1', '+1', 'Nucleus'], ['Neutron', '1', '0', 'Nucleus'], ['Electron', 'Very small', '−1', 'Shells']]),
  *cards(('Electron shells', 'First holds 2', 'Next hold 8', 'Na: 2, 8, 1'), ('Isotopes', 'Same protons', 'Different neutrons', 'Neutrons = mass no. − atomic no.'), ('Atom size', 'Radius about 0.1 nm', 'Nucleus 1/10 000 of that'))],
 'ionic-and-covalent-bonding': [T('Chemical bonding'),
  table([['', 'Ionic', 'Covalent', 'Metallic'], ['Between', 'Metal + non-metal', 'Non-metals', 'Metals'], ['Electrons', 'Transferred', 'Shared in pairs', 'Delocalised sea'],
         ['Structure', 'Giant ionic lattice', 'Simple molecules or giant', 'Giant metallic lattice'], ['Melting point', 'High', 'Low (simple)', 'Usually high'], ['Conducts?', 'When molten or dissolved', 'No (graphite yes)', 'Yes']]),
  *cards(('NaCl', 'Na gives 1 electron to Cl', 'Na⁺ and Cl⁻ ions', 'Strong electrostatic forces'), ('H₂O', 'O shares electrons with 2 H', 'Weak forces between molecules', 'Low boiling point'), ('Diamond vs graphite', 'Diamond: 4 bonds, very hard', 'Graphite: layers, conducts')),
  call('example', 'Magnesium oxide (Mg²⁺ O²⁻) melts at a higher temperature than sodium chloride (Na⁺ Cl⁻) because its ions have double the charge.'),
  call('warning', 'Simple covalent substances have low boiling points because the forces BETWEEN molecules are weak, not the covalent bonds.')],
 'the-mole': [T('The mole'),
  eq(1, r'n = \frac{m}{M_r}', tag='Formula', note='moles = mass ÷ Mr'),
  call('given', 'What mass of water forms when 4 g of hydrogen burns? 2H₂ + O₂ → 2H₂O'),
  eq(2, r'n(H_2) = \frac{4}{2} = 2\text{ mol} \\ n(H_2O) = 2\text{ mol} \\ m = 2 \times 18 = 36\text{ g}', tag='Worked example', why=['moles of hydrogen', 'ratio 2 : 2', 'mass = n × Mr']),
  *cards(('Avogadro constant', '6.02 × 10²³ particles', 'in one mole'), ('Concentration', 'mol/dm³ = mol ÷ dm³', '1 dm³ = 1000 cm³'), ('Steps', 'Mass → moles', 'Use the ratio', 'Moles → mass'))],
 'balancing-chemical-equations': [T('Balancing equations'),
  eq(1, r'CH_4 + O_2 \rightarrow CO_2 + H_2O \\ CH_4 + O_2 \rightarrow CO_2 + 2H_2O \\ CH_4 + 2O_2 \rightarrow CO_2 + 2H_2O', tag='Worked example', why=['unbalanced', 'balance H: 2 on the right', 'balance O: 4 on each side']),
  table([['Atom', 'Left', 'Right'], ['C', '1', '1'], ['H', '4', '4'], ['O', '4', '2 + 2 = 4']]),
  *cards(('Rules', 'Only change the big numbers', 'Never change formulas'), ('Order', 'Metals first', 'Then non-metals', 'H and O last'), ('Check', 'Count every atom', 'Both sides equal')),
  eq(2, r'2Na + Cl_2 \rightarrow 2NaCl', tag='Another example', note='2 Na and 2 Cl on each side'),
  call('warning', 'Never change a subscript: H₂O → H₂O₂ makes a different substance.')],
 'acids-bases-and-ph': [T('Acids, bases and pH'),
  {'op': 'add_numberline', 'id': 'nl', 'min': 0, 'max': 14, 'step': 1, 'points': [{'v': 1, 'label': 'stomach acid'}, {'v': 7, 'label': 'neutral water'}, {'v': 13, 'label': 'bleach'}],
   'ranges': [{'from': 0, 'to': 7, 'toOpen': True, 'label': 'acidic'}, {'from': 7, 'to': 14, 'fromOpen': True, 'label': 'alkaline'}]},
  *cards(('Acid + metal', 'Salt + hydrogen', 'Squeaky pop test'), ('Acid + base', 'Salt + water', 'Neutralisation'), ('Acid + carbonate', 'Salt + water + CO₂', 'Fizzing')),
  eq(1, r'H^+_{(aq)} + OH^-_{(aq)} \rightarrow H_2O_{(l)}', tag='Neutralisation'),
  call('definition', 'Strong acids ionise completely in water; weak acids only partially. Each pH step is 10× the H⁺ concentration.'),
  table([['Acid', 'Salt made'], ['Hydrochloric', 'Chlorides'], ['Sulfuric', 'Sulfates'], ['Nitric', 'Nitrates']])],
 'rates-of-reaction': [T('Rates of reaction'),
  plot(title='Gas produced over time', fns=[{'f': '50(1-e^(-0.6x))', 'label': 'hot / powder', 'domain': [0, 10]}, {'f': '50(1-e^(-0.25x))', 'label': 'cold / lumps', 'domain': [0, 10], 'dash': True}],
       xmin=0, xmax=10, ymin=0, ymax=60, xLabel='Time (s)', yLabel='Volume of gas (cm³)', h=300),
  *cards(('Collision theory', 'Particles must collide', 'With enough energy', '(the activation energy)'), ('Faster when', 'Higher temperature', 'Higher concentration', 'Larger surface area'), ('Catalyst', 'Lower activation energy', 'Not used up')),
  eq(1, r'\text{rate} = \frac{\text{amount of product formed}}{\text{time}}', tag='Mean rate'),
  call('example', 'The gradient of the tangent to the curve gives the rate at that moment. The curve flattens when a reactant runs out.')],
 'the-periodic-table': [T('The periodic table'),
  *cards(('Groups (columns)', 'Same number of outer electrons', 'Similar reactions'), ('Periods (rows)', 'Same number of shells', 'Metals on the left'), ('Metals', 'Left and centre', 'Form positive ions')),
  table([['Group', 'Name', 'Trend down the group'], ['1', 'Alkali metals', 'More reactive'], ['7', 'Halogens', 'Less reactive, higher boiling point'], ['0', 'Noble gases', 'Unreactive: full outer shell']]),
  call('example', 'Potassium reacts more violently with water than sodium: its outer electron is further from the nucleus, so it is lost more easily.'),
  call('check', 'Why does chlorine displace iodine from potassium iodide?')],
 'electrolysis': [T('Electrolysis'),
  {'op': 'add_drawing', 'id': 'd', 'title': 'Electrolysis of copper chloride', 'w': 560, 'h': 340, 'items': [
      {'t': 'rect', 'x': 120, 'y': 130, 'w': 320, 'h': 180, 'fill': 'blue', 'name': 'beaker'},
      {'t': 'rect', 'x': 180, 'y': 80, 'w': 22, 'h': 190, 'fill': 'gray', 'name': 'cath'}, {'t': 'rect', 'x': 358, 'y': 80, 'w': 22, 'h': 190, 'fill': 'gray', 'name': 'anod'},
      {'t': 'line', 'pts': [[191, 80], [191, 40], [250, 40]]}, {'t': 'cell', 'from': [250, 40], 'to': [310, 40]}, {'t': 'line', 'pts': [[310, 40], [369, 40], [369, 80]]},
      {'t': 'text', 'x': 191, 'y': 290, 'text': '−'}, {'t': 'text', 'x': 369, 'y': 290, 'text': '+'},
      {'t': 'label', 'text': 'Cathode: copper forms', 'to': [191, 200]}, {'t': 'label', 'text': 'Anode: chlorine gas', 'to': [369, 200]}, {'t': 'label', 'text': 'CuCl₂ solution', 'to': [280, 270]}]},
  eq(1, r'Cu^{2+} + 2e^- \rightarrow Cu \qquad 2Cl^- \rightarrow Cl_2 + 2e^-', tag='Half equations'),
  *cards(('Cathode (−)', 'Positive ions gain electrons', 'Reduction'), ('Anode (+)', 'Negative ions lose electrons', 'Oxidation'), ('In water', 'H₂ forms unless metal is less reactive', 'O₂ forms unless halide present'))],
 'redox-reactions': [T('Oxidation and reduction'),
  call('definition', 'OIL RIG: Oxidation Is Loss, Reduction Is Gain (of electrons)', title='Remember'),
  eq(1, r'Mg + Cu^{2+} \rightarrow Mg^{2+} + Cu', tag='Displacement'),
  eq(2, r'Mg \rightarrow Mg^{2+} + 2e^- \\ Cu^{2+} + 2e^- \rightarrow Cu', tag='Half equations', why=['oxidation: electrons lost', 'reduction: electrons gained']),
  *cards(('Oxidation', 'Loss of electrons', 'Gain of oxygen'), ('Reduction', 'Gain of electrons', 'Loss of oxygen'), ('Agents', 'Oxidising agent is reduced', 'Reducing agent is oxidised')),
  table([['Reaction', 'Oxidised', 'Reduced'], ['Mg + Cu²⁺', 'Mg', 'Cu²⁺'], ['Fe₂O₃ + 3CO', 'CO', 'Fe₂O₃'], ['Cl₂ + 2Br⁻', 'Br⁻', 'Cl₂']]),
  call('example', 'In a blast furnace, carbon monoxide reduces iron(III) oxide to iron.')],
 'energy-changes': [T('Energy changes'),
  plot(title='Exothermic reaction profile', fns=[{'f': '3+5e^(-((x-5)/1.4)^2)-2/(1+e^(-3(x-5)))', 'label': 'energy', 'domain': [0, 10]}], xmin=0, xmax=10, ymin=0, ymax=10,
       xLabel='Progress of reaction', yLabel='Energy', hlines=[{'y': 3, 'label': 'reactants'}, {'y': 1, 'label': 'products'}], fixed_h=280),
  table([['', 'Exothermic', 'Endothermic'], ['Energy', 'Given out', 'Taken in'], ['Temperature', 'Rises', 'Falls'], ['ΔH', 'Negative', 'Positive'], ['Example', 'Combustion', 'Thermal decomposition']]),
  call('formula', 'Energy change = energy to break bonds − energy released making bonds'),
  *cards(('Breaking bonds', 'Takes energy in', 'Endothermic'), ('Making bonds', 'Gives energy out', 'Exothermic'), ('Uses', 'Hand warmers: exothermic', 'Cold packs: endothermic'))],
 'alkanes-and-alkenes': [T('Alkanes and alkenes'),
  table([['', 'Alkanes', 'Alkenes'], ['General formula', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ'], ['Bonds', 'C–C single only', 'One C=C double bond'], ['Saturated?', 'Saturated', 'Unsaturated'],
         ['Bromine water', 'Stays orange', 'Turns colourless'], ['Examples', 'Methane CH₄, ethane C₂H₆', 'Ethene C₂H₄, propene C₃H₆']]),
  eq(1, r'C_{10}H_{22} \rightarrow C_8H_{18} + C_2H_4', tag='Cracking', note='makes smaller, more useful molecules'),
  *cards(('Complete combustion', 'Plenty of oxygen', 'CO₂ + water'), ('Incomplete', 'CO or soot', 'CO is toxic'), ('Alkenes make', 'Polymers', 'e.g. poly(ethene)')),
  call('definition', 'Fractional distillation separates crude oil by boiling point; cracking turns long chains into shorter, more useful ones.')],
 # ---------------- Physics ----------------
 'newtons-laws-of-motion': [T("Newton's laws of motion"),
  tpl('free_body', 'Forces on an accelerating car', forces=[{'name': 'Driving force', 'dir': 'right', 'value': '3000 N', 'size': 3}, {'name': 'Air resistance', 'dir': 'left', 'value': '1000 N', 'size': 1},
      {'name': 'Weight', 'dir': 'down', 'value': '12 000 N', 'size': 2}, {'name': 'Reaction', 'dir': 'up', 'value': '12 000 N', 'size': 2}], mass='1200 kg'),
  *cards(('First law', 'Balanced forces: no change', 'in speed or direction'), ('Second law', 'F = ma', 'Resultant force causes acceleration'), ('Third law', 'Equal and opposite forces', 'On different objects')),
  eq(1, r'a = \frac{F}{m} = \frac{3000 - 1000}{1200} \approx 1.7\text{ m/s}^2', tag='Worked example'),
  call('warning', 'Third-law pairs act on DIFFERENT objects, so they never cancel. Weight and reaction on the car are not a third-law pair.')],
 'speed-velocity-and-acceleration': [T('Speed, velocity, acceleration'),
  plot(title='Velocity–time graph', fns=[{'f': '2x', 'domain': [0, 5], 'label': 'accelerating'}, {'f': '10', 'domain': [5, 10], 'label': 'constant speed'}, {'f': '10-2.5(x-10)', 'domain': [10, 14], 'label': 'slowing down'}],
       xmin=0, xmax=14, ymin=0, ymax=12, xLabel='Time (s)', yLabel='Velocity (m/s)', h=300),
  *cards(('Speed', 'distance ÷ time', 'A scalar'), ('Velocity', 'Speed in a direction', 'A vector'), ('Graphs', 'Gradient = acceleration', 'Area = distance')),
  eq(1, r'a = \frac{v - u}{t}', tag='Acceleration', note='in m/s²'),
  eq(2, r'a = \frac{10 - 0}{5} = 2\text{ m/s}^2 \\ s = \tfrac12 \times 5 \times 10 = 25\text{ m}', tag='From the graph', why=['gradient of the first part', 'area of the first triangle'])],
 'ohms-law': [T("Ohm's law"),
  eq(1, r'V = I \times R', tag='Formula', note='6 V and 0.5 A give R = 6 ÷ 0.5 = 12 Ω'),
  tpl('circuit', 'Measuring resistance', kind='series', components=['cell', 'resistor', 'ammeter', 'voltmeter'], values=['6 V', 'R', 'A', 'V'], closed=True),
  plot(title='I–V graphs', fns=[{'f': '0.5x', 'label': 'resistor', 'domain': [-6, 6]}, {'f': '0.9tanh(0.4x)', 'label': 'filament lamp', 'domain': [-6, 6]}], xmin=-6, xmax=6, ymin=-3, ymax=3, xLabel='Potential difference (V)', yLabel='Current (A)', fixed_h=270)],
 'waves': [T('Waves'),
  {'op': 'add_drawing', 'id': 'd', 'title': 'Parts of a transverse wave', 'w': 600, 'h': 260, 'items': [
      {'t': 'line', 'pts': [[30, 130], [570, 130]], 'color': 'gray', 'dash': True}, {'t': 'wave', 'from': [30, 130], 'to': [570, 130], 'amp': 70, 'cycles': 2, 'color': 'blue'},
      {'t': 'dim', 'from': [97, 60], 'to': [367, 60], 'off': -20, 'label': 'wavelength λ'}, {'t': 'dim', 'from': [232, 130], 'to': [232, 200], 'off': 20, 'label': 'amplitude'},
      {'t': 'label', 'text': 'crest', 'to': [97, 60]}, {'t': 'label', 'text': 'trough', 'to': [232, 200]}]},
  eq(1, r'v = f\lambda', tag='Wave equation', note='speed = frequency × wavelength'),
  *cards(('Transverse', 'Vibrations at 90° to travel', 'Light, water ripples'), ('Longitudinal', 'Vibrations parallel to travel', 'Sound'), ('Period', 'Time for one wave', 'T = 1 / f')),
  eq(2, r'v = 50 \times 4 = 200\text{ m/s}', tag='Example', note='f = 50 Hz, λ = 4 m')],
 'conservation-of-energy': [T('Conservation of energy'),
  *cards(('Stores', 'Kinetic, gravitational', 'Elastic, thermal', 'Chemical, nuclear'), ('Transfers', 'Mechanically', 'Electrically', 'By heating, by radiation'), ('Conservation', 'Never created or destroyed', 'Only transferred')),
  eq(1, r'E_k = \tfrac{1}{2}mv^2 \qquad E_p = mgh', tag='Formulas'),
  chart('bar', title='A falling 2 kg ball', cats=['Top (5 m)', 'Halfway', 'Bottom'], series=[{'name': 'Gravitational store (J)', 'values': [98, 49, 0]}, {'name': 'Kinetic store (J)', 'values': [0, 49, 98]}], h=260),
  eq(2, r'\text{efficiency} = \frac{\text{useful output}}{\text{total input}}', tag='Efficiency')],
 'series-and-parallel-circuits': [T('Series and parallel circuits'),
  tpl('circuit', 'A parallel circuit', kind='parallel', components=['battery', 'lamp', 'lamp', 'ammeter'], values=['12 V', 'L1', 'L2', 'A'], closed=True),
  table([['', 'Series', 'Parallel'], ['Current', 'Same everywhere', 'Splits between branches'], ['Voltage', 'Shared between components', 'Same across each branch'],
         ['Total resistance', 'R = R₁ + R₂', 'Less than the smallest'], ['One bulb breaks', 'All go off', 'Others stay on']]),
  call('example', 'Series: 4 Ω + 2 Ω = 6 Ω. With 12 V, the current is 12 ÷ 6 = 2 A everywhere in the loop.')],
 'momentum': [T('Momentum'),
  eq(1, r'p = mv', tag='Formula', note='kg m/s'),
  call('given', 'A 2 kg trolley at 3 m/s hits a stationary 1 kg trolley. They stick together.'),
  eq(2, r'2 \times 3 + 1 \times 0 = 6 \\ (2 + 1)v = 6 \\ v = 2\text{ m/s}', tag='Worked example', why=['momentum before', 'momentum after is the same', 'solve for v']),
  *cards(('Conservation', 'Total momentum before', '= total after (closed system)'), ('Impulse', 'Force × time', '= change in momentum'), ('Safety', 'Crumple zones, airbags', 'Longer time → smaller force'))],
 'electromagnetic-spectrum': [T('The electromagnetic spectrum'),
  table([['Wave', 'Use', 'Danger'], ['Radio', 'TV and radio', 'Low'], ['Microwaves', 'Cooking, satellites', 'Heating of tissue'], ['Infrared', 'Thermal cameras, remotes', 'Skin burns'],
         ['Visible', 'Seeing, fibre optics', 'Very bright light'], ['Ultraviolet', 'Security marks, tanning', 'Skin cancer, eye damage'], ['X-rays', 'Medical images', 'Cancer (ionising)'], ['Gamma', 'Sterilising, cancer treatment', 'Cancer (ionising)']]),
  call('definition', 'Down the table: wavelength decreases, frequency and energy increase. All travel at 3 × 10⁸ m/s in a vacuum.'),
  *cards(('Transverse waves', 'All EM waves', 'No medium needed'), ('Ionising', 'UV, X-rays, gamma', 'Can damage DNA'), ('Visible light', 'Red: longest λ', 'Violet: shortest λ'))],
 'specific-heat-capacity': [T('Specific heat capacity'),
  eq(1, r'\Delta E = m\,c\,\Delta\theta', tag='Formula', note='J = kg × J/kg°C × °C'),
  call('given', 'Heat 2 kg of water from 20 °C to 70 °C. c = 4200 J/kg°C'),
  eq(2, r'\Delta\theta = 70 - 20 = 50 \\ \Delta E = 2 \times 4200 \times 50 \\ \Delta E = 420\,000\text{ J}', tag='Worked example', why=['temperature change', 'substitute', 'calculate']),
  *cards(('Meaning', 'Energy to raise 1 kg', 'by 1 °C'), ('Water', 'Very high c', 'Heats and cools slowly'), ('Experiment', 'Heater, joulemeter, thermometer', 'Insulate the block')),
  table([['Material', 'c (J/kg°C)'], ['Water', '4200'], ['Aluminium', '900'], ['Copper', '385']])],
 'radioactivity': [T('Radioactivity'),
  table([['', 'Alpha α', 'Beta β', 'Gamma γ'], ['What it is', '2 protons + 2 neutrons', 'Fast electron', 'EM wave'], ['Ionising', 'Strongly', 'Moderately', 'Weakly'],
         ['Stopped by', 'Paper', 'Aluminium', 'Thick lead'], ['Range in air', 'A few cm', 'About 1 m', 'Very far']]),
  plot(title='Half-life', fns=[{'f': '100(0.5)^(x/6)', 'label': 'activity', 'domain': [0, 24]}], xmin=0, xmax=24, ymin=0, ymax=110, xLabel='Time (hours)', yLabel='Activity (%)',
       points=[{'x': 6, 'y': 50, 'label': '1 half-life'}, {'x': 12, 'y': 25, 'label': '2 half-lives'}], h=280),
  call('example', 'Half-life 6 hours: after 24 hours (4 half-lives), 800 Bq → 400 → 200 → 100 → 50 Bq.')],
 # ---------------- Maths ----------------
 'quadratic-equations': [T('Quadratic equations'),
  eq(1, r'x^2 + 5x + 6 = 0 \\ (x + 2)(x + 3) = 0 \\ x = -2 \text{ or } x = -3', tag='Factorising', why=['given', 'two numbers: add 5, multiply 6', 'set each bracket to 0']),
  plot(title='y = x² + 5x + 6', fns=[{'f': 'x^2+5x+6'}], xmin=-6, xmax=1.5, ymin=-1, ymax=8, mark=['roots', 'turning points', 'y-intercept'], h=300),
  eq(2, r'x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}', tag='Quadratic formula'),
  call('definition', 'The discriminant b² − 4ac tells you how many roots: positive → 2, zero → 1, negative → none.')],
 'pythagoras-theorem': [T("Pythagoras' theorem"),
  {'op': 'add_drawing', 'id': 'd', 'title': 'A right-angled triangle', 'w': 460, 'h': 300, 'items': [
      {'t': 'poly', 'pts': [[80, 270], [380, 270], [80, 45]], 'fill': 'blue'}, {'t': 'rightangle', 'pts': [[80, 270], [110, 270], [80, 240]]},
      {'t': 'text', 'x': 230, 'y': 290, 'text': 'a = 8 cm'}, {'t': 'text', 'x': 40, 'y': 158, 'text': 'b = 6 cm'}, {'t': 'text', 'x': 260, 'y': 140, 'text': 'c = ?'}]},
  eq(1, r'a^2 + b^2 = c^2', tag='Formula', note='c is the hypotenuse'),
  eq(2, r'c^2 = 8^2 + 6^2 \\ c^2 = 100 \\ c = 10\text{ cm}', tag='Worked example', why=['substitute', 'add the squares', 'square root']),
  *cards(('Hypotenuse', 'Longest side', 'Opposite the right angle'), ('Shorter side', 'Subtract the squares', 'a² = c² − b²'), ('Triples', '3, 4, 5', '5, 12, 13'))],
 'trigonometry-sohcahtoa': [T('Trigonometry: SOH CAH TOA'),
  {'op': 'add_drawing', 'id': 'd', 'title': 'Naming the sides', 'w': 460, 'h': 290, 'items': [
      {'t': 'poly', 'pts': [[70, 240], [390, 240], [390, 50]], 'fill': 'green'}, {'t': 'rightangle', 'pts': [[390, 240], [360, 240], [390, 210]]},
      {'t': 'angle', 'pts': [[70, 240], [390, 240], [390, 50]], 'label': 'θ'},
      {'t': 'text', 'x': 230, 'y': 265, 'text': 'adjacent'}, {'t': 'text', 'x': 430, 'y': 145, 'text': 'opposite'}, {'t': 'text', 'x': 200, 'y': 125, 'text': 'hypotenuse'}]},
  *cards(('SOH', 'sin θ = O ÷ H', 'Opposite over hypotenuse'), ('CAH', 'cos θ = A ÷ H', 'Adjacent over hypotenuse'), ('TOA', 'tan θ = O ÷ A', 'Opposite over adjacent')),
  eq(1, r'\sin x = \frac{6}{10} = 0.6 \\ x = \sin^{-1}(0.6) = 36.9^\circ', tag='Finding an angle', why=['O = 6, H = 10', 'inverse sin']),
  table([['θ', '0°', '30°', '45°', '60°', '90°'], ['sin θ', '0', '1/2', '√2/2', '√3/2', '1'], ['cos θ', '1', '√3/2', '√2/2', '1/2', '0']])],
 'simultaneous-equations': [T('Simultaneous equations'),
  eq(1, r'2x + y = 7 \\ x - y = 2 \\ 3x = 9 \\ x = 3,\; y = 1', tag='Elimination', why=['equation 1', 'equation 2', 'add them: y cancels', 'substitute back']),
  plot(title='The solution is where the lines cross', fns=[{'f': '7-2x', 'label': '2x + y = 7'}, {'f': 'x-2', 'label': 'x − y = 2'}], xmin=-1, xmax=6, ymin=-4, ymax=8, mark=['intersections'], h=300),
  *cards(('Elimination', 'Match a coefficient', 'Add or subtract'), ('Substitution', 'Make x or y the subject', 'Put it in the other'), ('Check', 'Put both values back', 'into both equations')),
  call('check', 'Solve 3x + 2y = 12 and x + 2y = 8.')],
 'differentiation': [T('Differentiation'),
  eq(1, r'\frac{d}{dx}\left(x^n\right) = nx^{n-1}', tag='Power rule'),
  plot(title='Gradient of y = x² − 6x + 1', fns=[{'f': 'x^2-6x+1'}], xmin=-1, xmax=7, ymin=-10, ymax=8, mark=['turning points'], tangent=[{'f': 0, 'x': 5}], h=300),
  eq(2, r'\frac{dy}{dx} = 2x - 6 = 0 \\ x = 3,\; y = -8', tag='Stationary point', why=['set the gradient to 0', 'minimum at (3, −8)']),
  *cards(('Gradient', 'dy/dx at a point', 'Slope of the tangent'), ('Second derivative', 'd²y/dx² > 0: minimum', 'd²y/dx² < 0: maximum'), ('Uses', 'Rates of change', 'Optimisation'))],
 'integration': [T('Integration'),
  eq(1, r'\int x^n\,dx = \frac{x^{n+1}}{n+1} + c', tag='Reverse power rule', note='n ≠ −1'),
  plot(title='Area under y = 2x from 1 to 3', fns=[{'f': '2x'}], xmin=0, xmax=4, ymin=0, ymax=8, shade=[{'f': 0, 'from': 1, 'to': 3, 'value': 'integral'}], h=300),
  eq(2, r'\int_1^3 2x\,dx = \left[x^2\right]_1^3 = 9 - 1 = 8', tag='Definite integral'),
  *cards(('Indefinite', 'Add + c', 'A family of curves'), ('Definite', 'Limits a and b', 'Gives a number'), ('Below the axis', 'Area comes out negative', 'Split at the roots'))],
 'probability-basics': [T('Probability'),
  tpl('probability_tree', 'Two counters without replacement', a='Red', b='Red', p1='3/8', p2='2/7', p3='3/7'),
  *cards(('Basics', 'P is between 0 and 1', 'P(not A) = 1 − P(A)'), ('AND', 'Multiply along branches', 'P(A and B) = P(A) × P(B)'), ('OR', 'Add the outcomes', 'If they cannot both happen')),
  eq(1, r'P(\text{both red}) = \frac{3}{8} \times \frac{2}{7} = \frac{6}{56} = \frac{3}{28}', tag='Worked example')],
 'straight-line-graphs': [T('Straight line graphs'),
  eq(1, r'y = mx + c', tag='Equation of a line', note='m = gradient, c = y-intercept'),
  plot(title='y = 2x + 3', fns=[{'f': '2x+3', 'label': 'y = 2x + 3'}], xmin=-4, xmax=4, ymin=-4, ymax=10, mark=['y-intercept'], points=[{'x': 1, 'y': 5, 'label': '(1, 5)'}, {'x': 3, 'y': 9, 'label': '(3, 9)'}], h=300),
  eq(2, r'm = \frac{y_2 - y_1}{x_2 - x_1} = \frac{9 - 5}{3 - 1} = 2', tag='Gradient'),
  *cards(('Parallel lines', 'Same gradient', 'y = 2x − 1 is parallel'), ('Perpendicular', 'Gradients multiply to −1', 'm₁ × m₂ = −1'), ('Find c', 'Substitute a point', '5 = 2(1) + c → c = 3'))],
 'mean-median-mode': [T('Mean, median, mode, range'),
  call('given', 'Data: 4, 7, 2, 7, 10'),
  table([['Average', 'How', 'Answer'], ['Mean', 'Add up, divide by how many: 30 ÷ 5', '6'], ['Median', 'Middle value in order: 2, 4, 7, 7, 10', '7'], ['Mode', 'Most common', '7'], ['Range', 'Largest − smallest: 10 − 2', '8']]),
  chart('bar', title='Frequency of each value', cats=['2', '4', '7', '10'], values=[1, 1, 2, 1], h=240),
  *cards(('Mean', 'Uses every value', 'Affected by outliers'), ('Median', 'Not affected by outliers', 'Good for skewed data'), ('Mode', 'Works for words too', 'Can be more than one'))],
 'standard-deviation': [T('Standard deviation'),
  eq(1, r'\sigma = \sqrt{\frac{\sum (x - \mu)^2}{n}}', tag='Formula', note='2, 4, 4, 4, 5, 5, 7, 9: mean 5, σ = 2'),
  tpl('normal_curve', 'The 68–95–99.7 rule', mean=100, sd=15, rule=True),
  *cards(('Small σ', 'Data close to the mean', 'Consistent'), ('Large σ', 'Data spread out', 'Less consistent'), ('Variance', 'σ²', 'Same steps, no square root'))],
 'logarithms': [T('Logarithms'),
  eq(1, r'\log_a b = c \iff a^c = b', tag='Definition'),
  *cards(('Multiply', 'log ab = log a + log b', 'Add the logs'), ('Divide', 'log (a/b) = log a − log b', 'Subtract the logs'), ('Power', 'log aⁿ = n log a', 'Bring the power down')),
  plot(title='y = 2ˣ and y = log₂ x', fns=[{'f': '2^x', 'label': 'y = 2^x'}, {'f': 'log_2(x)', 'label': 'y = log₂ x'}, {'f': 'x', 'dash': True, 'label': 'y = x'}], xmin=-3, xmax=6, ymin=-3, ymax=6, equal=True, h=300),
  eq(2, r'2^x = 20 \\ x = \log_2 20 = \frac{\ln 20}{\ln 2} \approx 4.32', tag='Solving', why=['take logs', 'change of base'])],
 'sequences-and-series': [T('Sequences and series'),
  table([['', 'Arithmetic', 'Geometric'], ['Pattern', 'Add d each time', 'Multiply by r each time'], ['Example', '5, 8, 11, 14…', '3, 6, 12, 24…'],
         ['nth term', 'a + (n − 1)d', 'arⁿ⁻¹'], ['Sum of n terms', 'n/2 (2a + (n − 1)d)', 'a(rⁿ − 1) / (r − 1)']]),
  {'op': 'add_plot', 'id': 'p', 'title': 'Geometric sequence 3 × 2ⁿ⁻¹', 'fns': [], 'seq': [{'a': '3*2^(n-1)', 'n': [1, 6]}], 'xmin': 0, 'xmax': 7, 'ymin': 0, 'ymax': 100, 'h': 260},
  call('example', 'nth term of 5, 8, 11, 14: difference 3, so 3n + 2.')],
 # ---------------- Economics ----------------
 'supply-and-demand': [T('Supply and demand'), tpl('supply_demand', 'An increase in demand', shift='demand increase', cause='higher incomes'),
  *cards(('Demand shifts', 'Income', 'Price of substitutes', 'Tastes'), ('Supply shifts', 'Costs of production', 'Technology', 'Taxes and subsidies'), ('Result', 'Price rises', 'Quantity rises'))],
 'price-elasticity-of-demand': [T('Price elasticity of demand'),
  eq(1, r'PED = \frac{\%\Delta Q_d}{\%\Delta P}', tag='Formula'),
  eq(2, r'PED = \frac{-10\%}{+20\%} = -0.5', tag='Worked example', note='inelastic'),
  table([['PED', 'Type', 'Price rise → revenue'], ['0 to −1', 'Inelastic', 'Rises'], ['−1', 'Unit elastic', 'No change'], ['Below −1', 'Elastic', 'Falls']]),
  *cards(('Inelastic goods', 'Necessities', 'Few substitutes', 'Addictive'), ('Elastic goods', 'Luxuries', 'Many substitutes'), ('Uses', 'Pricing', 'Tax policy')),
  call('example', 'Petrol is price inelastic, so a tax on petrol raises a lot of revenue but cuts use only a little.')],
 'opportunity-cost': [T('Opportunity cost'),
  dia('ppc', title='Production possibility frontier', x='Consumer goods', y='Capital goods', opportunity=True, data=[[0, 100], [40, 90], [70, 70], [90, 40], [100, 0]]),
  call('definition', 'Opportunity cost: the value of the next best alternative given up when making a choice.'),
  *cards(('On the curve', 'Efficient', 'All resources used'), ('Inside', 'Unemployed resources', 'Inefficient'), ('Outside', 'Not possible yet', 'Needs growth'))],
 'gdp': [T('GDP'),
  eq(1, r'GDP = C + I + G + (X - M)', tag='Expenditure method'),
  *cards(('C: consumption', 'Household spending', 'Largest part'), ('I: investment', 'Firms buy capital', 'Machines, buildings'), ('G and (X − M)', 'Government spending', 'Exports minus imports')),
  chart('bar', title='Real vs nominal GDP growth', cats=['Year 1', 'Year 2', 'Year 3'], series=[{'name': 'Nominal (%)', 'values': [5, 6, 4]}, {'name': 'Real (%)', 'values': [3, 2, 1]}], h=240),
  call('definition', 'Real GDP removes inflation, so it shows the change in actual output.'),
  call('warning', 'GDP per head divides by population: a better measure of living standards than total GDP.')],
 'inflation': [T('Inflation'),
  dia('ad_as', title='Demand-pull inflation', shift='AD right', cause='more consumer spending'),
  *cards(('Demand-pull', 'AD grows too fast', 'Too much spending'), ('Cost-push', 'Rising costs', 'SRAS shifts left'), ('Measured by', 'CPI basket of goods', 'Annual % change')),
  table([['Effect of inflation', 'Who loses', 'Who gains'], ['Money buys less', 'Savers', 'Borrowers'], ['Wages lag prices', 'Workers', 'Firms (short run)']])],
 'aggregate-demand-and-supply': [T('Aggregate demand and supply'),
  dia('ad_as', title='A fall in AD', shift='AD left', cause='higher interest rates'),
  eq(1, r'AD = C + I + G + (X - M)', tag='Components'),
  *cards(('AD shifts', 'Interest rates', 'Confidence', 'Exchange rate'), ('SRAS shifts', 'Wages, oil prices', 'Taxes on firms'), ('LRAS shifts', 'Productivity', 'Education, technology'))],
 'is-lm-model': [T('The IS–LM model'),
  dia('is_lm', title='Expansionary fiscal policy', shift='IS right', cause='higher government spending'),
  *cards(('IS curve', 'Goods market equilibrium', 'Slopes down'), ('LM curve', 'Money market equilibrium', 'Slopes up'), ('Result', 'Income and interest rate rise', 'Some crowding out')),
  call('example', 'Expansionary monetary policy shifts LM right instead: income rises and the interest rate falls.')],
 'phillips-curve': [T('The Phillips curve'),
  dia('phillips', title='Short run and long run', move=True),
  *cards(('Short run', 'Trade-off: lower unemployment', 'means higher inflation'), ('Long run', 'Vertical at the natural rate', 'Expectations adjust'), ('Policy', 'Cannot keep unemployment', 'below U* for ever')),
  call('example', 'The 1970s: high inflation AND high unemployment (stagflation) broke the simple short-run trade-off.')],
 'market-failure-and-externalities': [T('Market failure'),
  plot(title='Negative externality of production', fns=[{'f': '10-x', 'label': 'D = MSB', 'domain': [0, 10]}, {'f': '1+x', 'label': 'S = MPC', 'domain': [0, 9]}, {'f': '3+x', 'label': 'MSC', 'domain': [0, 7]}],
       xmin=0, xmax=10, ymin=0, ymax=10, xLabel='Quantity', yLabel='Price', points=[{'x': 4.5, 'y': 5.5, 'label': 'Market Q'}, {'x': 3.5, 'y': 6.5, 'label': 'Social optimum'}], h=320),
  *cards(('Negative externality', 'Cost to a third party', 'e.g. pollution'), ('The problem', 'Overproduced', 'Price too low'), ('Fixes', 'Taxes', 'Regulation', 'Pollution permits')),
  call('definition', 'The gap between MSC and MPC is the external cost. A tax equal to that gap moves the market to the social optimum.')],
 'monetary-and-fiscal-policy': [T('Monetary and fiscal policy'),
  dia('compare', title='Two ways to manage the economy', columns=[
      {'title': 'Monetary policy', 'points': ['Central bank', 'Interest rates', 'Money supply (QE)', 'Main aim: inflation target']},
      {'title': 'Fiscal policy', 'points': ['Government', 'Government spending', 'Taxation', 'Can target growth and jobs']}], both=['Shift aggregate demand']),
  flow(['Interest rates rise', 'Borrowing costs more', 'Spending and investment fall', 'AD falls', 'Inflation eases'], labels=['', '', '', '']),
  *cards(('Expansionary', 'Lower rates or taxes', 'More spending'), ('Contractionary', 'Higher rates or taxes', 'Cools inflation'), ('Time lags', 'Rates: up to 2 years', 'Budgets: slow to pass'))],
 'perfect-competition-and-monopoly': [T('Perfect competition vs monopoly'),
  table([['', 'Perfect competition', 'Monopoly'], ['Number of firms', 'Very many', 'One'], ['Product', 'Identical', 'Unique'], ['Barriers to entry', 'None', 'High'],
         ['Price', 'Price taker', 'Price maker'], ['Long-run profit', 'Normal only', 'Supernormal'], ['Efficiency', 'Allocative and productive', 'Neither']]),
  call('definition', 'In perfect competition, supernormal profit attracts new firms, pushing price down to normal profit. Barriers stop this in a monopoly.'),
  *cards(('Barriers', 'Economies of scale', 'Patents', 'Control of resources'), ('Monopoly harms', 'Higher prices', 'Less output', 'Less choice'), ('Monopoly benefits', 'Money for research', 'Lower costs at scale')),
  call('example', 'Real markets sit in between: oligopoly (a few big firms, e.g. supermarkets) and monopolistic competition (many firms, different products).')],
}

# Feature pages: a board that shows what that part of Chalkline does
F = {
 'ai-tutor': [T('Photosynthesis'), eq(1, r'6CO_2 + 6H_2O \rightarrow C_6H_{12}O_6 + 6O_2', tag='Balanced equation'),
  flow(['Light absorbed', 'Water split', 'CO₂ fixed', 'Glucose made'], labels=['', '', '']),
  *cards(('Where', 'Chloroplasts', 'Mostly in leaves'), ('Needs', 'Light, CO₂, water', 'Chlorophyll'), ('Makes', 'Glucose', 'Oxygen')),
  plot(title='Rate and light intensity', fns=[{'f': '10(1-e^(-0.5x))', 'domain': [0, 10]}], xmin=0, xmax=10, ymin=0, ymax=12, xLabel='Light intensity', yLabel='Rate', h=300),
  call('check', 'What would happen to the rate if CO₂ concentration doubled?')],
 'ai-whiteboard': [T('Supply and demand'), tpl('supply_demand', 'A fall in supply', shift='supply decrease', cause='higher costs'),
  *cards(('Drawn live', 'Every curve and label', 'Written as Emma speaks'), ('Exact', 'Equilibria and guides', 'Computed, not guessed'), ('Explained', 'Emma points as she talks', 'Ask about any part')),
  call('example', 'Higher costs shift supply left: price rises from P₁ to P₂ and quantity falls from Q₁ to Q₂.')],
 'ai-tutor-that-talks': [T('Newton\'s second law'), eq(1, r'F = ma', tag='Formula'),
  tpl('free_body', 'Forces on a box', forces=[{'name': 'Push', 'dir': 'right', 'value': '50 N', 'size': 3}, {'name': 'Friction', 'dir': 'left', 'value': '20 N', 'size': 1}], mass='10 kg'),
  eq(2, r'a = \frac{50 - 20}{10} = 3\text{ m/s}^2', tag='Worked example'),
  *cards(('Tap to talk', 'Ask out loud', 'Emma answers in voice'), ('Captions', 'Read along', 'Turn voice off any time'), ('Interrupt', 'Ask mid-lesson', 'She explains it again'))],
 'ai-notes-summarizer': [T('The cell: revision notes'),
  *cards(('Organelles', 'Nucleus: DNA', 'Mitochondria: respiration', 'Ribosomes: proteins'), ('Plant cells', 'Cell wall', 'Chloroplasts', 'Vacuole'), ('Transport', 'Diffusion', 'Osmosis', 'Active transport')),
  call('definition', 'Eukaryotic cells have a nucleus; prokaryotic cells (bacteria) do not.'),
  table([['Structure', 'Animal', 'Plant'], ['Nucleus', '✓', '✓'], ['Cell wall', '✗', '✓'], ['Chloroplasts', '✗', '✓']]),
  flow(['Upload a PDF or photos', 'Choose Brief, Standard or Detailed', 'Get organised notes', 'Copy or download as PDF'], labels=['', '', ''])],
 'ai-tutor-gcse': [T('GCSE revision plan'),
  *cards(('Learn', 'Whiteboard lessons', 'Key words'), ('Practise', 'Exam-style quizzes', 'Past paper questions'), ('Review', 'Flashcards', 'Weak topics first')),
  dia('timeline', title='Countdown to the exam', events=[{'date': 'Week 1', 'title': 'Biology: cells'}, {'date': 'Week 2', 'title': 'Chemistry: moles'}, {'date': 'Week 3', 'title': 'Physics: forces'},
      {'date': 'Week 4', 'title': 'Maths: algebra'}, {'date': 'Week 5', 'title': 'Mock papers'}, {'date': 'Exam', 'title': 'Final review'}]),
  table([['Subject', 'Example topics'], ['Biology', 'Cells, the heart, enzymes'], ['Chemistry', 'Bonding, moles, electrolysis'], ['Physics', 'Forces, circuits, waves'], ['Maths', 'Quadratics, Pythagoras, probability']])],
 'ai-tutor-a-level': [T('Differentiation'), eq(1, r'\frac{d}{dx}(x^n) = nx^{n-1}', tag='Power rule'),
  plot(title='y = x³ − 3x', fns=[{'f': 'x^3-3x'}], xmin=-3, xmax=3, ymin=-4, ymax=4, mark=['turning points'], derivative=[0], h=320),
  eq(2, r'\frac{dy}{dx} = 3x^2 - 3 = 0 \\ x = \pm 1 \\ (1, -2) \text{ min},\; (-1, 2) \text{ max}', tag='Solution', why=['set the gradient to 0', 'solve', 'substitute back']),
  call('check', 'Find the stationary points of y = x³ − 12x.')],
 'ai-maths-tutor': [T('Solving a quadratic'),
  eq(1, r'x^2 - 5x + 6 = 0 \\ (x - 2)(x - 3) = 0 \\ x = 2 \text{ or } x = 3', tag='Factorising', why=['given', 'factorise', 'each bracket = 0']),
  plot(title='y = x² − 5x + 6', fns=[{'f': 'x^2-5x+6'}], xmin=-1, xmax=6, ymin=-1, ymax=6, mark=['roots', 'turning points'], h=300),
  *cards(('Factorise', 'Find two numbers', 'that add and multiply'), ('Formula', 'Works every time', 'x = (−b ± √(b² − 4ac)) / 2a'), ('Graph', 'Roots are where', 'the curve crosses y = 0')),
  call('check', 'Now solve x² + x − 12 = 0 in the working box.')],
 'ai-chemistry-tutor': [T('Moles calculation'), eq(1, r'n = \frac{m}{M_r}', tag='Formula'),
  call('given', 'What mass of MgO forms from 4.8 g of Mg? 2Mg + O₂ → 2MgO'),
  eq(2, r'n(Mg) = 4.8 \div 24 = 0.2 \\ n(MgO) = 0.2 \\ m = 0.2 \times 40 = 8.0\text{ g}', tag='Working', why=['moles of Mg', 'ratio 1 : 1', 'mass = n × Mr']),
  call('answer', '8.0 g of magnesium oxide'),
  *cards(('Bonding', 'Ionic, covalent', 'Metallic'), ('Calculations', 'Moles, concentration', 'Percentage yield'), ('Reactions', 'Acids, redox', 'Electrolysis'))],
 'ai-biology-tutor': [T('Animal cell'), tpl('animal_cell', 'Parts of an animal cell'),
  *cards(('Nucleus', 'Holds DNA', 'Controls the cell'), ('Mitochondria', 'Aerobic respiration', 'Release energy'), ('Membrane', 'Controls what enters', 'and leaves')),
  call('formula', 'Magnification = image size ÷ real size')],
 'ai-physics-tutor': [T('Series circuit'), tpl('circuit', 'A series circuit', kind='series', components=['battery', 'lamp', 'resistor', 'ammeter'], values=['12 V', 'L', '4 Ω', 'A'], closed=True),
  eq(1, r'V = IR', tag='Ohm\'s law'),
  eq(2, r'R = 2 + 4 = 6\,\Omega \\ I = \frac{12}{6} = 2\text{ A}', tag='Working', why=['series: add resistances', 'I = V ÷ R']),
  call('check', 'Add a third 6 Ω resistor in series. What is the new current?')],
 'note-taking-app': [T('My biology notes'),
  *cards(('Respiration', 'Aerobic: needs oxygen', 'Makes CO₂ + water'), ('Anaerobic', 'No oxygen', 'Makes lactic acid'), ('Remember', 'Not the same as breathing', 'Happens in every cell')),
  eq(1, r'C_6H_{12}O_6 + 6O_2 \rightarrow 6CO_2 + 6H_2O', tag='Equation'),
  call('warning', 'Exam tip: always say respiration RELEASES energy, never "makes" it.'),
  table([['', 'Aerobic', 'Anaerobic'], ['Oxygen', 'Yes', 'No'], ['Products', 'CO₂ + water', 'Lactic acid'], ['Energy', 'A lot', 'Less']])],
 'pdf-annotator': [T('Past paper question'), call('given', 'A wave has frequency 50 Hz and wavelength 4 m. Calculate its speed.'),
  eq(1, r'v = f\lambda \\ v = 50 \times 4 \\ v = 200\text{ m/s}', tag='Working', why=['wave equation', 'substitute', 'answer with units']),
  call('answer', '200 m/s'),
  *cards(('Highlight', 'Mark key words', 'in the question'), ('Annotate', 'Write beside the text', 'Draw on the page'), ('Ask Emma', 'About any part', 'of the paper'))],
 'ai-flashcard-maker': [T('Flashcards: the heart'),
  *cards(('Which side pumps to the lungs?', 'Answer:', 'The right side'), ('Why is the left wall thicker?', 'Answer:', 'It pumps blood round the body'), ('What do valves do?', 'Answer:', 'Stop blood flowing back')),
  tpl('heart', 'The diagram behind the cards'),
  call('definition', 'Cards you get wrong come back sooner (spaced repetition), so revision goes where you need it.')],
 'ai-quiz-generator': [T('Quick quiz: moles'),
  call('check', 'How many moles are in 88 g of CO₂? (Mr = 44)'),
  eq(1, r'n = 88 \div 44 = 2\text{ mol}', tag='Answer'),
  *cards(('Marked instantly', 'Right or wrong', 'With an explanation'), ('Exam papers', 'Timed', 'Mark scheme'), ('Progress', 'Weak topics shown', 'Revise those first')),
  chart('bar', title='Quiz scores by topic', cats=['Atoms', 'Bonding', 'Moles', 'Rates'], values=[90, 75, 50, 80], yLabel='Score (%)', h=280),
  call('example', 'Moles is the weakest topic here, so it comes up first in the next revision session.')],
 'study-planner': [T('Study plan: chemistry'),
  dia('timeline', title='Four weeks to the exam', events=[{'date': 'Week 1', 'title': 'Atoms and bonding'}, {'date': 'Week 2', 'title': 'Moles and equations'}, {'date': 'Week 3', 'title': 'Practice quizzes'},
      {'date': 'Week 4', 'title': 'Flashcard review'}, {'date': 'Exam', 'title': 'You are ready'}]),
  *cards(('Learn', 'Whiteboard lessons', 'Clear objectives'), ('Practise', 'Quizzes', 'Exam-style papers'), ('Review', 'Flashcards', 'Before the exam')),
  table([['Day', 'Task', 'Time'], ['Mon', 'Lesson: moles', '20 min'], ['Wed', 'Quiz: moles', '10 min'], ['Fri', 'Flashcards: bonding', '10 min'], ['Sun', 'Exam paper', '45 min']])],
 'ai-homework-helper': [T('Homework: simultaneous equations'),
  call('given', 'Solve 3x + 2y = 12 and x + 2y = 8.'),
  eq(1, r'3x + 2y = 12 \\ x + 2y = 8 \\ 2x = 4 \\ x = 2,\; y = 3', tag='Elimination', why=['equation 1', 'equation 2', 'subtract: y cancels', 'substitute back']),
  plot(title='Where the lines cross', fns=[{'f': '(12-3x)/2', 'label': '3x + 2y = 12'}, {'f': '(8-x)/2', 'label': 'x + 2y = 8'}], xmin=-1, xmax=6, ymin=-1, ymax=7, mark=['intersections'], h=300),
  call('check', 'Your turn: 2x + y = 7 and x − y = 2.')],
}


# ---------------- Guides (/guides/<slug>/) ----------------
# No dollar signs here: the board reads $...$ as maths.
G = {
 'best-ai-for-studying': [T('Which AI for which job?'),
  *cards(('Understand it', 'Chalkline', 'ChatGPT study mode', 'Gemini Guided Learning'), ('Your own notes', 'Gemini Notebook', '(was NotebookLM)', 'Upload slides and PDFs'), ('Memorise it', 'Anki', 'Knowt', 'A few minutes a day')),
  table([['You want to...', 'Good choice', 'Free version'], ['Be taught a topic', 'Chalkline', '20 minutes a day'], ['Talk a problem through', 'ChatGPT study mode', 'Yes'], ['Quiz yourself on your notes', 'Gemini Notebook', 'Yes'], ['See the steps in maths', 'Photomath', 'Yes'], ['Remember it for years', 'Anki', 'Computer and Android']]),
  call('warning', 'If the AI does the thinking, your homework gets better and your exam gets worse.')],
 'best-ai-for-maths': [T('Solver or tutor?'),
  *cards(('Solver', 'Gives you the steps', 'Photomath, Wolfram|Alpha', 'Use it after you try'), ('Tutor', 'Makes you do the steps', 'Chalkline, study mode', 'Use it to learn a method')),
  call('given', 'A jacket costs 240 dollars after 20% off. What was the old price?'),
  eq(1, r'0.8 \times \text{old price} = 240 \\ \text{old price} = 240 \div 0.8 \\ \text{old price} = 300', tag='Work backwards', why=['20% off leaves 80%', 'undo the multiplying', 'not 288']),
  call('warning', 'Adding 20% to 240 gives 288. That is the classic wrong answer.')],
 'quizlet-alternatives': [T('Quizlet alternatives'),
  table([['If you want...', 'Try', 'Free plan'], ['The closest swap', 'Knowt', 'Every study mode'], ['To remember it for years', 'Anki', 'Computer and Android'], ['An easy start', 'Brainscape', 'Unlimited own cards'], ['Notes and cards together', 'RemNote', 'Unlimited cards'], ['Cards from your own files', 'Gemini Notebook', 'Yes, with limits'], ['Cards plus a teacher', 'Chalkline', '3 sets a day']]),
  *cards(('Stay with Quizlet if', 'Your class shares sets', 'You mostly flip cards'), ('Switch if', 'You hit the Learn limit', 'You need it next year')),
  call('warning', 'More cards will not fix a topic you never understood. Learn it first.')],
 'anki-vs-quizlet': [T('Anki vs Quizlet'),
  table([['', 'Anki', 'Quizlet'], ['Best for', 'Remembering for years', 'A test this week'], ['Set-up', 'An evening', 'Two minutes'], ['Reviews', 'Scheduled card by card', 'When you open the set'], ['Free version', 'No limits', 'Learn and tests limited']]),
  chart('bar', title='Cost over three years (US dollars)', cats=['Anki', 'Anki + iPhone app', 'Quizlet Plus', 'Plus Unlimited'], values=[0, 25, 108, 135], h=420, w=980)],
 'how-to-study-for-exams': [T('Four weeks to the exam'),
  dia('timeline', title='The plan', events=[{'date': '4 weeks', 'title': 'Learn the reds'}, {'date': '3 weeks', 'title': 'Reds, then ambers'}, {'date': '2 weeks', 'title': 'Exam questions'}, {'date': '1 week', 'title': 'Full papers'}, {'date': 'Exam', 'title': 'Sleep, then go'}]),
  *cards(('Red', 'Cannot explain it', 'Start here'), ('Amber', 'Would lose marks', 'Do these next'), ('Green', 'Could teach it', 'Quick check only')),
  table([['One session', 'Minutes'], ['Understand one topic', '25'], ['Write it from memory', '10'], ['Fix the gaps', '5']]),
  call('warning', 'Notes open the whole time? That is reading, not studying.')],
 'how-to-study-for-an-exam-in-one-day': [T('Exam tomorrow'),
  dia('timeline', title='One day, start to finish', events=[{'date': '9:00', 'title': 'Choose topics'}, {'date': '9:30', 'title': 'Learn 4 topics'}, {'date': '14:20', 'title': '2 more topics'}, {'date': '16:00', 'title': 'Past paper'}, {'date': '19:00', 'title': 'Fix 2 topics'}, {'date': '21:15', 'title': 'Stop. Sleep'}]),
  *cards(('Learn', '15 minutes', 'One explanation'), ('Write it out', '10 minutes', 'Book closed'), ('Check', '5 minutes', 'Another colour')),
  table([['Marks', 'You know it', 'Do this'], ['Big', 'A bit', 'First'], ['Big', 'Not at all', 'Just the basics'], ['Small', 'Not at all', 'Leave it']]),
  call('warning', 'Giving up sleep to study more makes the next day harder.')],
 'active-recall': [T('Active recall'),
  chart('bar', title='How much students remembered (%)', cats=['After 5 minutes', 'After 1 week'], series=[{'name': 'Kept rereading', 'values': [81, 40]}, {'name': 'Tested themselves', 'values': [75, 61]}], h=460, w=1000),
  *cards(('Close the book', 'No peeking', 'Give it a real try'), ('Get it out', 'Write it, say it', 'or draw it'), ('Check', 'Fix what you missed', 'Again in a few days')),
  call('warning', 'Rereading wins after five minutes. Testing yourself wins when it counts.')],
 'spaced-repetition-schedule': [T('Spaced repetition'),
  dia('timeline', title='Exam in one month', events=[{'date': 'Day 0', 'title': 'Learn it'}, {'date': 'Day 2', 'title': 'Review 1'}, {'date': 'Day 7', 'title': 'Review 2'}, {'date': 'Day 16', 'title': 'Review 3'}, {'date': 'Day 27', 'title': 'Review 4'}, {'date': 'Day 30', 'title': 'Exam'}]),
  table([['Exam in', 'Review on days'], ['1 week', '2, 5, 6'], ['1 month', '2, 7, 16, 27'], ['3 months', '3, 10, 30, 60, 85']]),
  *cards(('Remembered it', 'Wait longer next time', 'Move to the next gap'), ('Missed it', 'Learn it again', 'Back to the first gap')),
  call('definition', 'Spaced repetition: review just as you start to forget, with longer gaps each time.')],
 'blurting-method': [T('The blurting method'),
  flow(['Read one topic', 'Close the book', 'Write it all down', 'Check in colour'], labels=['', '', '']),
  call('example', 'First try: Plants make food from sunlight. Green stuff absorbs the light. More light = faster.'),
  table([['What I wrote', 'What the check added'], ['Green stuff absorbs light', 'Chlorophyll'], ['Makes glucose and oxygen', '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂'], ['More light = faster', 'Until CO₂ or warmth runs short'], ['(forgot)', 'It takes in energy: endothermic']]),
  call('check', 'Turn the page and blurt it again. Study only what was in colour.')],
 'feynman-technique': [T('The Feynman technique'),
  flow(['Pick one idea', 'Explain it simply', 'Find the gap', 'Fix it, try again'], labels=['', '', '']),
  *cards(('First try', '"The general price level rises"', '"Purchasing power falls"'), ('Better', 'Same shopping basket', 'Last year 100, now 105', 'So prices rose 5%')),
  table([['You say...', 'So go and learn...'], ['"It just does"', 'Why it happens'], ['A long technical word', 'What that word means'], ['Only the book example', 'An example of your own']]),
  call('check', 'Explain inflation to a 12-year-old in three sentences.')],
 'how-to-study-maths': [T('Mix your maths practice'),
  chart('bar', title='Score on a surprise test a month later (%)', cats=['One topic at a time', 'Topics mixed up'], values=[38, 61], h=400, w=900),
  *cards(('Learn', 'One worked example', 'Ask why, line by line'), ('Mix', 'Shuffle the topics', 'Name the method first'), ('Log', 'Write down mistakes', 'Redo them in 3 days'))],
 'revision-timetable': [T('A week you can keep'),
  table([['Day', 'Session 1', 'Session 2'], ['Mon', 'Moles: learn, 3 questions', 'Quadratics: mixed set'], ['Tue', 'Plan one essay', 'Bonding: blurt and fix'], ['Wed', 'Retest moles', 'Off'], ['Thu', 'Trigonometry', 'Catch-up'], ['Fri', 'Flashcards', 'Off'], ['Sat', 'Past paper, timed', 'Mark it'], ['Sun', 'Fix 2 worst topics', 'Plan next week']]),
  *cards(('Real hours', 'Block out life first', 'Plan two thirds'), ('Topics', 'Not whole subjects', 'Weakest get most'), ('Gaps', 'One empty session', 'Every few days'))],
}


def plans():
    out = {}
    for d in (B, F, G):
        for slug, cmds in d.items():
            out[slug] = {'steps': [{'say': '', 'commands': cmds}]}
    return out


if __name__ == '__main__':
    import json, sys
    json.dump(plans(), sys.stdout, ensure_ascii=False)
