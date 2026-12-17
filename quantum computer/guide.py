from lessons import refs

refs.extend([
    ("Amazon Braket · Supported regions and devices", "https://docs.aws.amazon.com/braket/latest/developerguide/braket-devices.html"),
    ("Microsoft Learn · Azure Quantum provider directory", "https://learn.microsoft.com/en-us/azure/quantum/qc-target-list"),
])

edition = "16 December 2026"
title = "How Quantum Computers Work"
scope = ("A guided survey of physical processors and programmable quantum simulators. "
         "Entries are selected for public technical evidence and teaching value. This is not a census of every company, model revision or laboratory. "
         "It excludes purely classical emulators, quantum-inspired solvers, components alone, consulting, sensing and networking-only products. "
         "A vendor name identifies the developer in the source, not necessarily the current owner. Joint projects and brands can overlap.")

routes = {
    "Cloud": "A remote route was documented. Accounts, regions, fees and current queue access vary.",
    "On-site": "A local system was offered or installed. This does not imply retail availability.",
    "Partner": "Access or delivery was described for specified partners or restricted programs.",
    "Research": "A physical experiment or development platform, not assumed orderable.",
    "Announced": "A stated design, plan or contract. Delivery and performance are not assumed.",
    "Historical": "An earlier milestone for context. No live service is implied."
}

primer = [
    ("A bit, a qubit and a shot", [
        ("Start with a light switch",
         "A classical bit holds one of two values, 0 or 1. A quantum bit, or qubit, is a physical system with two chosen labels. Measuring it in the standard way gives one label. A shot means preparing the system, carrying out instructions and measuring once. To estimate chances, prepare it afresh for each shot."),
        ("Think of two arrows",
         "Before measurement, assign a little arrow called an amplitude to each possible result. Its length squared gives the probability. Lengths of about 0.707 and 0.707 give probabilities of about 0.5 and 0.5. The probabilities add to one. A state that combines both labels coherently is a superposition."),
        ("Direction matters",
         "The angle between arrows is a relative phase. A gate is a controlled change of state. Some gates bring contributions to the same result together: arrows pointing the same way add, opposite arrows cancel. This is interference. Ordinary probabilities cannot cancel like this."),
        ("Read the notation",
         "The symbol |0> means the state labeled zero. We usually just write 0. For two qubits, 10 means the first qubit is 1 and the second is 0. We always print A on the left and B on the right. Some software prints the reverse."),
        ("Try a prediction",
         "A half-chance of 1 does not promise exactly 50 ones in 100 shots. Under independent fair trials, the typical fluctuation is about five counts. In 10,000 shots it is about 50 counts, a smaller fraction of the total. More shots help random uncertainty, not a faulty calibration.")
    ], [1, 20]),
    ("Build a two-qubit experiment", [
        ("The instruction set",
         "Start at 00. X flips 0 and 1. H, the Hadamard gate, turns 0 into equal positive amplitudes and 1 into equal amplitudes with the second negative. Z reverses the sign of the 1 amplitude. CX flips B only in terms where A is 1. Read the sequence from left to right."),
        ("Recipe 1  /  Reveal an invisible sign",
         "Apply H to A. Outcomes 00 and 10 are equally likely. Add a second H: now 00 is certain. Reset. Apply H, then Z, then H to A: now 10 is certain. Just before the last H both recipes had the same probabilities. The last gate converts a hidden sign into a detectable difference."),
        ("Recipe 2  /  Make a Bell pair",
         "Reset and apply H to A, then CX from A to B. The 10 part becomes 11 and the 00 part stays put. The result is entangled: it cannot be written as two independent pure states. Sample repeatedly; only 00 and 11 occur in the ideal model. One side alone is random. This cannot send a message instantly."),
        ("Recipe 3  /  Challenge the coin explanation",
         "After making the Bell pair, add H on both A and B before reading. This tests another basis, meaning another choice of measurement axes. The ideal pair still agrees. A classical 50:50 mixture of 00 and 11 would give all four results equally often in this second test. Agreement in the first test alone was insufficient."),
        ("What the simulator does",
         "It updates four signed, real amplitudes exactly up to rounding. These gates need no imaginary component here. Sampling draws independent results from their squares; it does not change the prepared recipe. Real machines also have drift, readout errors and imperfect gates.")
    ], [1, 20]),
    ("What counts as a computer?", [
        ("Hardware, encoding, program",
         "Ask three separate questions. What physical object holds information? Which states carry the labels? What instructions can the user give? A superconducting circuit can run gates or implement an annealer. A light field can carry path qubits or continuous values. The chapters group useful combinations, not mutually exclusive species."),
        ("Gate circuits",
         "A programmer lists gates and measurements. A compiler translates these into instructions the device knows and arranges them on connected sites. A universal gate set can approximate arbitrary quantum operations given sufficient resources. The small gate set in this book is deliberately restricted."),
        ("Analog simulation and annealing",
         "In analog simulation you tune a physical system to imitate another. The rules that govern how its state evolves are called the Hamiltonian. Annealing changes those rules over time to look for low costs. A commercial annealer is not automatically a universal gate machine. Ideal adiabatic computation is a broader theoretical model."),
        ("Measurement-based computing",
         "First prepare an entangled network called a cluster. Then measure parts of it in carefully chosen directions. If the first result is 1, later choices or the final interpretation may need to change. This is feed-forward. The measured portion is used up, so generating new resources is part of the cost."),
        ("Sampling and hybrid workflows",
         "A sampler returns examples from a distribution, not a list of every probability. A hybrid workflow alternates ordinary computation and quantum jobs, for example adjusting a circuit parameter after estimating energy. A hard sampling experiment does not establish an advantage on business or chemistry workloads.")
    ], [2, 6, 10, 15, 16]),
    ("When physical qubits fail", [
        ("Two different failures",
         "A bit flip exchanges 0 and 1. A phase flip changes their relative sign. Energy relaxation can return 1 to 0; dephasing washes out interference. Coherence time describes how long usable quantum relationships last under specified conditions. Gate duration tells how long an operation takes. Neither alone predicts program success."),
        ("Detect a change without reading the answer",
         "Imagine encoding the labels as 000 and 111. Instead of asking for the labels, ask whether neighbors agree. For 010 both checks report a mismatch. Assuming at most one flip, the middle position is wrong. The same pattern occurs for 101, so the checks do not tell you the encoded label."),
        ("Why this is only a first step",
         "In a quantum code the two patterns can appear together in a superposition. We have not copied an unknown qubit three times. This repetition example protects against one sort of flip only. More complete codes also check phase errors, repeat noisy checks and use classical software to infer corrections."),
        ("Physical versus logical",
         "A physical qubit is one hardware unit. A logical qubit is encoded across physical resources. In a surface code, nearby checks protect an extended region. Below a noise threshold, larger codes can reduce logical error. A memory demonstration is not the same as running every logical gate reliably."),
        ("Read a number with its denominator",
         "Fidelity measures agreement with an intended state or operation under a specified test. An average one-qubit fidelity, a two-qubit error rate and a logical error per correction round answer different questions. Ask which operations, how many sites, what date and which unsuccessful runs were excluded.")
    ], [2, 3, 12])
]

comparison = [
    ("Choose by the question", [
        ("For a first circuit",
         "Run the Bell recipe locally. For hardware, compare a documented superconducting gate processor with a trapped-ion gate processor. A circuit with many distant pairs may need extra swaps on a fixed grid; an ion chain may reduce swaps but take longer per gate. Ask for the compiled circuit and time per successful run."),
        ("For atoms or materials",
         "For a graph with forbidden neighboring excitations, try the Rydberg spacing lab. For particles moving between sites, start with the optical lattice lab. Being able to draw many sites does not imply arbitrary gates on every pair. Check whether the interaction in the target problem matches the apparatus."),
        ("For optimization",
         "Use the two-volunteer example before sending a large problem to an annealer. Count original variables, embedded physical resources, feasible outputs, best cost and total wall time. Compare against a strong ordinary solver with the same time budget. Do not count the classical part of a hybrid run as quantum speedup."),
        ("For optics or a classroom bench",
         "Choose path interference to teach phase; choose squeezing to teach uncertainty. A programmable optical mesh is not necessarily a universal fault-tolerant machine. A liquid NMR device can demonstrate pulse control on a bench, but it reports an ensemble. For individual shots, first confirm the readout model."),
        ("For future hardware",
         "Put spin density, defect networking, oscillator protection and topological protection in separate tests. Ask respectively for multi-site yield, heralded link rate, both error channels, and evidence of protected operations. A projected machine size cannot replace these measurements.")
    ], [2, 6, 9, 10, 14]),
    ("A fair comparison workshop", [
        ("Choose one target before choosing a vendor",
         "For gate machines, prepare the same Bell state and measure in two bases. Use equal numbers of shots, track rejected trials, record date, device, calibration, physical site choices and compilation settings. For other models use a native task. Mark an unsupported task as incompatible, not as zero performance."),
        ("Work a numerical example",
         "Hypothetical machine A agrees in 970 of 1,000 standard-basis trials and 930 of 1,000 rotated trials. B agrees in 960 and 955. A leads on the first test, B on the second. With equal weighting the observed agreement rates are 95.0% and 95.75%. These are not Bell-state fidelities."),
        ("Quantify doubt",
         "For a rough independent-shot check, the standard error of a fraction p from N trials is sqrt(p × (1 − p) / N). At 95% and 2,000 trials it is about 0.49 percentage points. The gap is small compared with uncertainty in two estimates. Repeat across days and account for systematic effects."),
        ("Count the whole job",
         "If A takes 20 seconds in the queue and 2 on the chip while B takes 2 in the queue and 6 on the chip, A has shorter device time but B returns first. Record price, compilation, retries and useful answers per minute separately. Costs and access policies change; no price ranking is implied."),
        ("Access is a separate choice",
         "Amazon Braket and Azure Quantum list multiple providers. They are access services, not extra copies of those processors. Check target type, region, native operations, current status and billing before running. IBM’s first-program lesson is an alternative starting point. No account or remote submission is needed for this book.")
    ], [20, 22, 23]),
    ("Teaching plan and answer key", [
        ("First 15 minutes  /  Predict",
         "Ask learners to predict H followed by H versus H followed by Z then H. Let them work in pairs. One person changes gates, the other explains what an observer can see before the final H. Switch roles and sample the Bell recipe."),
        ("Next 20 minutes  /  Investigate",
         "Assign each group one technology. Watch the silent film or read the three steps. Name the carrier, control and detector. Write a prediction before changing the lab parameter, then record the setting, result, units and one missing effect."),
        ("Last 15 minutes  /  Compare",
         "Choose two profiles from the directory. Give a one-minute recommendation for a particular task. Require one source, one limitation and one measurement that would change the recommendation. Give credit for refusing a meaningless ranking."),
        ("Exit questions",
         "1. Why can two states with the same measured chances behave differently later?  2. Are 200 optical modes necessarily more useful than 20 ion qubits?  3. Does 99% accuracy on retained events tell you the yield?  4. Is a faster gate always a faster job?"),
        ("Answer key",
         "1. Relative phase affects later interference.  2. No; specify encoding and operations first.  3. No; request the fraction retained and what was discarded.  4. No; routing, preparation, measurement, repetition and queue time also matter.")
    ], [1, 2, 6])
]

glossary = [
    ("Analog / digital", "Continuous physical evolution programmed by controls / a sequence of discrete instructions."),
    ("Architecture", "The arrangement of parts and rules for using them. A QPU is the quantum processing unit."),
    ("Basis / phase", "The alternatives a measurement distinguishes / the relative angle between amplitudes."),
    ("Chiplet / module", "A smaller processor unit joined to others. Connections between units may behave differently."),
    ("CMOS", "A widely used way to manufacture semiconductor circuits. Compatible fabrication does not mean ordinary room-temperature operation."),
    ("Connectivity / depth", "Which pairs can interact directly / the number of successive layers of operations."),
    ("Cryogenic / mK", "Very cold / thousandths of a kelvin above absolute zero. A vacuum instead means very little gas."),
    ("Entanglement", "Quantum correlations that cannot be described by a mixture of independent local states."),
    ("Gate / native gate", "An operation on a quantum state / one the hardware directly implements."),
    ("Mode / qudit", "A distinguishable wave pattern / a unit with more than two selected levels."),
    ("Postselection", "Analyzing only runs meeting a condition. Always report the acceptance fraction."),
    ("QUBO", "Quadratic unconstrained binary optimization: score bit strings with single-bit and pair terms."),
    ("Shot / sample", "One repetition of a preparation and measurement / a returned result."),
    ("Topology", "A wiring pattern in a device diagram; in topological physics, global properties insensitive to certain local changes.")
]
