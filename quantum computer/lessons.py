"""Shared manuscript for print, interactive labs and captioned short films."""

refs = [
    ("IBM Quantum Learning · Quantum mechanics basics", "https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/quantum-mechanics-basics"),
    ("Science · Challenges and opportunities for quantum information hardware", "https://www.science.org/doi/10.1126/science.adz8659"),
    ("Nature · Quantum error correction below the surface code threshold", "https://www.nature.com/articles/s41586-024-08449-y"),
    ("Trapped-Ion Quantum Computing: Progress and Challenges", "https://arxiv.org/abs/1904.04178"),
    ("Quantum computing with atomic qubits and Rydberg interactions", "https://doi.org/10.1088/0953-4075/49/20/202001"),
    ("Photonic Quantum Computing · review of discrete and continuous variables", "https://arxiv.org/abs/2404.03367"),
    ("Nature Reviews Physics · Semiconductor qubits in practice", "https://doi.org/10.1038/s42254-021-00283-9"),
    ("Nature Reviews Materials · Quantum guidelines for solid-state spin defects", "https://doi.org/10.1038/s41578-021-00306-y"),
    ("Controlling NMR spin systems for quantum computation", "https://doi.org/10.1016/j.pnmrs.2024.02.002"),
    ("D-Wave documentation · What is quantum annealing?", "https://docs.dwavequantum.com/en/latest/quantum_research/quantum_annealing_intro.html"),
    ("Nature Physics · Exponential suppression of bit-flips in an oscillator", "https://www.nature.com/articles/s41567-020-0824-x"),
    ("Nature · Hardware-efficient error correction via concatenated bosonic qubits", "https://www.nature.com/articles/s41586-025-08642-7"),
    ("Nature · Interferometric single-shot parity measurement in InAs–Al devices", "https://www.nature.com/articles/s41586-024-08445-2"),
    ("APS Physics · Experts weigh in on Microsoft’s topological qubit claim", "https://physics.aps.org/articles/v18/57"),
    ("Physical Review A · Measurement-based quantum computation on cluster states", "https://doi.org/10.1103/PhysRevA.68.022312"),
    ("Nature Reviews Physics · Quantum simulation with atoms in optical lattices", "https://www.nature.com/articles/s42254-020-0195-3"),
    ("Nature · Entanglement and iSWAP gate between molecular qubits", "https://www.nature.com/articles/s41586-024-08177-3"),
    ("Quantum electronics on quantum liquids and solids", "https://doi.org/10.1016/j.pquantelec.2024.100552"),
    ("Selective shuttling of electrons on helium using a CMOS control platform", "https://arxiv.org/abs/2511.15922"),
    ("IBM Quantum Learning · Build and run your first quantum program", "https://quantum.cloud.ibm.com/learning/en/courses/use-a-qc-today/build-and-run-your-first-quantum-program"),
    ("Nature · Reply on the interpretation of topological gap detection", "https://www.nature.com/articles/s41586-026-10568-7"),
]

lessons = {}


def chapter(key, title, question, steps, pro, con, use, knob, model, exercise, answer, citations):
    lessons[key] = dict(title=title, question=question, steps=steps, pro=pro, con=con,
                        use=use, knob=knob, model=model, exercise=exercise, answer=answer,
                        refs=citations)


chapter("circuit", "Superconducting circuits", "How can a piece of metal behave like an atom?", [
    ("Cool the chip until current can flow without resistance.",
     "A dilution refrigerator removes heat in stages. Near its coldest plate, a tiny circuit combines metal pads that store charge with a Josephson junction, a weak link between superconductors. The allowed energies form an uneven ladder. In a design called a transmon the two bottom rungs represent 0 and 1."),
    ("A microwave pulse rotates the state between two energy levels.",
     "Match the frequency to the gap between those rungs. Changing the strength or duration changes the rotation. Uneven spacing helps the pulse avoid the next rung. Couplers let one circuit affect its neighbors. A different design, fluxonium, adds a large inductance and changes the ladder."),
    ("A probe tone changes according to the state of the circuit.",
     "A nearby resonator is like a tuning fork for microwaves. Its response depends on the qubit. Amplifiers and ordinary electronics classify the returned signal as 0 or 1. The refrigerator is not the processor; the chip inside is.")
], "Fast local gates and lithographic fabrication suit repeated error checks.",
    "Deep cooling, control wiring, drift and unwanted coupling complicate larger chips.",
    "Short circuits and error-correction experiments", ["Pulse angle", 0, 360, 5, 90, "°"],
    "Ideal resonant rotation from 0. The chance of 1 is sin²(angle / 2). The sine is a repeating wave; squaring gives a nonnegative probability. No leakage or decay.",
    "Start at 0°. Try 90°, 180° and 360°. Which pulse gives the most ones? Would twice that pulse make twice as many?",
    "The chances are 50%, 100% and 0%. The state rotates back. A full turn can add an overall sign, which this measurement cannot see.", [2, 3])

chapter("ion", "Trapped ions", "Can two atoms share a message without touching?", [
    ("Hold charged atoms in a vacuum with electric fields.",
     "Remove an electron and the remaining atom is a positive ion. A combination of electric fields confines it. Ions repel each other and can settle into a row. Laser cooling quiets their motion. Two durable internal energy levels carry the bit labels."),
    ("A shared vibration can link two internal states.",
     "Imagine two beads on a spring. A force that depends on the internal state drives a joint vibration. A carefully timed sequence returns the motion to its starting point while leaving the internal states linked. Some machines also move ions between zones to bring partners together."),
    ("Illuminate the row and look for bright and dark sites.",
     "Choose light that one level scatters repeatedly while the other remains dark. A camera or detector collects the photons. Repeating the sequence gives a histogram of bit strings. In the example, a joint rotation connects 00 directly to 11.")
], "Precise gates and flexible pair selection within a small chain reduce routing.",
    "Entangling operations can be slow. Motion, transport and optical control become harder at scale.",
    "Small circuits with many distant pairs", ["Joint angle", 0, 180, 5, 90, "°"],
    "Ideal two-ion XX rotation from 00: chance of 11 = sin²(angle / 2); the rest is 00. The two mixed outcomes have zero weight. Motion is assumed to close perfectly.",
    "Set 90°. If you see a 1 on the left, what will the right ion show? Compare with two independently tossed fair coins.",
    "It must be 1 in this model. Independent coins disagree half the time. Matching results alone could also come from two copies of one random bit; test a second measurement basis before claiming entanglement.", [4, 2])

chapter("atom", "Neutral atoms", "How does empty space become part of the program?", [
    ("Focus light into tiny traps and arrange individual atoms.",
     "A neutral atom has no net electric charge. A tightly focused beam can attract it toward a bright spot called an optical tweezer. Cameras locate empty sites. Moving the light rearranges atoms, so the same apparatus can draw different graphs of neighbors."),
    ("Excite one atom and its neighbor becomes harder to excite.",
     "A laser can promote an electron to a very extended Rydberg state. Two such atoms nearby shift the energy needed for the second excitation. A laser tuned to an isolated atom then misses its target. This is blockade, not a rigid wall."),
    ("Photograph many runs to see which patterns survive.",
     "An analog program changes the laser drive over time. A digital program can instead use conditional shifts to build gates. Depending on the detector, a missing atom may resemble a particular result, so look for separate loss checks.")
], "Rearrangeable arrays let geometry represent interactions directly.",
    "Atom loss, imperfect loading and unwanted long-range interactions complicate readout.",
    "Interaction graphs and programmable analog physics", ["Spacing / blockade radius", 0.5, 2, 0.05, 1, "×"],
    "In a van der Waals regime the shift magnitude relative to the drive is 1 / spacing⁶. The radius is defined by equality. This ratio is not a probability or a full pulse simulation.",
    "Place three sites in a line with adjacent spacing 0.8. Compare the shift for neighbors with the shift between the two ends at 1.6.",
    "About 3.81 versus 0.060 times the drive. Doubling the distance weakens this interaction by 64. The two ends are much less likely to block each other.", [5, 2])

chapter("photon", "Single photons", "How can an empty detector tell us about two paths?", [
    ("Send one packet of light into a balanced splitter.",
     "A photon is a quantum of light. Use two paths as the labels of one qubit: top means 0 and bottom means 1. A splitter produces amplitudes in both paths. Counting the two paths as two independent qubits would double-count the resource."),
    ("Delay one path, then bring the paths back together.",
     "A delay turns one amplitude relative to the other. A second splitter combines them. For one output the two contributions can add; for the other they can cancel. Leave a readable record of which path was taken and this contrast can disappear."),
    ("Count clicks at both outputs, including unsuccessful trials.",
     "Many-photon devices need photons that match in time, color and shape. Detection can itself help enact a gate. A detector flag can announce success, called heralding. Discarding unsuccessful events changes the cost per useful sample.")
], "Light travels through fibers and supports modular interference networks.",
    "Loss compounds, sources must match, and useful two-photon operations may be probabilistic.",
    "Optical sampling and networked computation", ["Relative phase", 0, 360, 5, 180, "°"],
    "Balanced two-path interferometer. Port A receives cos²(phase / 2) of successful trials. Assume perfect overlap, identical losses and no path measurement.",
    "Sweep from 0° to 180°. At 90° the detectors look like two fair alternatives. Is the same true at 180°?",
    "No. A changes from 100% to 50% to 0%. At the last setting all detected photons reach B. A fixed random choice between paths cannot explain the full sweep with balanced splitters.", [6])

chapter("cv", "Continuous-variable light", "What if the output is a number on a dial instead of a click?", [
    ("Describe a light pulse by two wave components.",
     "An optical mode is a distinct wave pattern, time slot or frequency channel. Its two quadratures are like the horizontal and vertical shadows of a rotating arrow. Identically prepared pulses still give a spread of readings, even in the vacuum state."),
    ("Squeeze the noise along one direction and it grows in the other.",
     "A nonlinear material driven by a pump changes the uncertainty. Mix several squeezed modes to create correlations. A cluster of entangled modes can be consumed by measurements whose settings depend on earlier outcomes."),
    ("Compare the pulse with a reference beam to read one component.",
     "Homodyne detection subtracts signals at two detectors. Change the reference phase to choose the component on a fresh pulse. Gaussian boson sampling instead counts photons after interfering squeezed light. Gaussian states, Gaussian operations and Gaussian measurements alone do not give universal computation.")
], "Many time or frequency modes can pass through the same optical equipment.",
    "Finite squeezing and loss add noise. Universal processing needs non-Gaussian resources.",
    "Squeezed-light networks and measurement-based processing", ["Squeezing strength r", 0, 1.5, 0.05, 0.7, ""],
    "For an ideal pure squeezed vacuum, the two standard deviations in vacuum units are exp(−r) and exp(r). Standard deviation describes spread; variance is its square. No optical loss.",
    "Set r near 0.70. Multiply the two spreads. Try again at 1.40. Can both readings be made twice as precise together?",
    "About 0.50 × 2.01 and 0.25 × 4.06. The exact products are one before rounding. Reducing uncertainty in one component has increased it in the other.", [6, 15])

chapter("spin", "Semiconductor spins", "Can a single electron become a programmable switch?", [
    ("Shape a tiny pocket for one electron using voltages.",
     "A quantum dot is a pocket small enough to confine a carrier. Its spin is an intrinsic quantum property, not a ball physically turning. A magnetic field distinguishes two spin states. Other designs use holes, or electrons and nuclei bound to implanted donor atoms."),
    ("Open the barrier slightly so two spins can exchange.",
     "A resonant drive rotates a selected spin. Adjusting the barrier between dots changes how much the electron wave patterns overlap. This controls exchange, an interaction that can transfer a spin pattern or, stopped partway, create entanglement."),
    ("Turn a spin difference into a detectable charge change.",
     "Tune the device so that tunneling depends on spin. A nearby charge sensor then sees whether an electron moved. Each dot may need its own voltage settings. Small size helps density but leaves little room for control lines.")
], "Very small devices can leverage semiconductor fabrication expertise.",
    "Small variations, electrical noise and cryogenic fan-out make individual tuning difficult.",
    "Dense chip research and exchange gates", ["Exchange pulse area", 0, 360, 5, 180, "°"],
    "Starting with opposite spins 10, the ideal exchange model gives sin²(area / 2) for 01. Pulse area means interaction strength accumulated over time. It omits differences in local magnetic fields.",
    "Compare a full swap at 180° with a half pulse at 90°. What happens if you apply two half pulses without measuring between them?",
    "One half pulse gives equal probabilities. Two coherent halves add to a full swap, so 01 is certain. Measuring between halves destroys that interference.", [7, 2])

chapter("diamond", "Diamond and crystal defects", "How can a missing atom store information?", [
    ("A nitrogen atom next to an empty lattice site traps electrons.",
     "In diamond, replacing carbon with nitrogen beside a vacancy produces an NV center. In the negatively charged form its electron spin has three ground-state projections. Choose two as a qubit. Some nearby nuclei can act as additional memories."),
    ("Use light for preparation and microwaves to change the spin.",
     "Green light drives the defect through an optical cycle that tends to reset it. A microwave pulse rotates the spin. Interactions with nearby nuclei allow conditional operations. Other hosts, including silicon carbide, have different defect families and operating requirements."),
    ("Infer the spin from a small change in red fluorescence.",
     "One spin preparation produces more detected photons on average. Two noisy count distributions can overlap, so a bright event is evidence, not certainty. Some local operations work at room temperature; demanding optical links may still require cooling.")
], "Optical access and local nuclear memories support compact spin registers.",
    "Collecting enough light and connecting separated, nonidentical defects are difficult.",
    "Small registers, memory and optical interfaces", ["Repeated preparations", 1, 400, 1, 100, ""],
    "Toy photon counter: mean bright and dark counts per trial are 0.12 and 0.08. For independent Poisson counts the difference divided by its noise is 0.04 × sqrt(N / 0.20). These are invented teaching values.",
    "Compare 25 with 100 repetitions. Does four times the acquisition time give four times the separation in noise units?",
    "The separation rises from about 0.45 to 0.89 noise units, only twice as much. Mean counts scale with repetitions, but random counting fluctuations grow with their square root.", [8, 2])

chapter("nmr", "Nuclear magnetic resonance", "Why do a trillion copies not give a trillion qubits?", [
    ("Put a liquid containing identical molecules in a magnetic field.",
     "NMR stands for nuclear magnetic resonance. Several distinguishable nuclei in each molecule can form a tiny register. The field gives a small population imbalance. Standard liquid experiments manipulate that small signal against a much larger background."),
    ("Apply radio pulses, then wait for coupled nuclei to interact.",
     "Different chemical environments shift the resonant frequencies slightly. A tuned pulse addresses a species of spin. Waiting a controlled time lets an interaction through molecular bonds add conditional phase across the register."),
    ("A coil picks up the combined response of many copies.",
     "An oscillating signal becomes a spectrum of peaks. The ensemble average can reveal a rotation, but you cannot request an individual bit string from a chosen molecule. Standard pseudo-pure preparation isolates a useful part of the mixed signal at a steep cost as the register grows.")
], "Repeatable small experiments make pulse sequences tangible in a teaching lab.",
    "Ensemble readout and rapidly shrinking useful signal hinder scaling in liquid NMR.",
    "Desktop instruction and control methods", ["Register size", 1, 12, 1, 4, " spins"],
    "Illustrative scaling law only: keep half the useful signal for each extra spin, giving 100 × 2^(1−n) percent of the one-spin signal. Real preparation protocols have additional factors.",
    "Start at two spins. Increase the register to five while keeping the amount of sample fixed. What fraction of the two-spin signal remains?",
    "The model falls from 50% to 6.25% of the starting one-spin reference. Three halvings leave one eighth of the two-spin value. More copies increase signal, not the number of coupled spins per molecule.", [9])

chapter("anneal", "Quantum annealing", "How do you turn a scheduling rule into an energy?", [
    ("Give every possible schedule a score. Lower is better.",
     "Suppose two volunteers, A and B, can each work or stay home. We want exactly one to work. Let x and y be 0 or 1. The penalty (x + y − 1)² is zero for 01 and 10, one for 00 and 11. Expanding the square gives single-bit terms and a pair interaction."),
    ("Program biases and couplings, then change the energy landscape.",
     "In one implementation superconducting loops start with strong quantum mixing. The machine reduces mixing while turning up the problem terms. Nearby physical loops can be linked to represent a single variable when the requested connections do not fit."),
    ("Read many candidates and check each against the original rule.",
     "A run can end above the lowest energy. Compare the best valid score and total elapsed time with an ordinary optimization algorithm. A hybrid service may divide work between classical and quantum processors; ask which part used the device.")
], "Pairwise constraints map naturally to dedicated optimization hardware.",
    "Embedding consumes resources and a low-energy sample need not be optimal or feasible.",
    "Binary optimization and low-energy sampling", ["Reward for A", -2, 2, 0.1, 0, ""],
    "Enumerate the four final costs E = (x + y − 1)² − reward × x. This is an exact classical check of the objective, not a time evolution, a thermal distribution or evidence of speedup.",
    "Read the four scores at zero, then set the reward to +0.5 and −0.5. Which volunteer works in each lowest-cost solution?",
    "At zero either works. Positive reward favors A (10, cost −0.5). Negative reward favors B (01, cost 0). The score of 11 stays one above 10, so asking both to work never helps here.", [10])

chapter("cat", "Bosonic and cat qubits", "Can we design a memory that mostly makes one kind of mistake?", [
    ("Store a wave in a resonator instead of choosing two energy rungs.",
     "An oscillator can hold many quanta of energy. A bosonic code uses that larger space to protect information. In a cat design, two well-separated wave packets with opposite phases approximate the 0 and 1 labels. A coherent superposition of them is a cat state."),
    ("Stabilize the packets so jumping across becomes unlikely.",
     "Special drives or engineered energy loss can favor those two packets. Increasing their separation can strongly suppress bit flips. But losing a photon can change the relative sign in a superposition, causing a phase error in this choice of labels."),
    ("Check for remaining errors using extra systems.",
     "A helper qubit can reveal an error pattern without reading out the stored answer. Several cat qubits can be combined to correct phase errors. Other oscillator codes, such as grid or GKP codes, instead encode information in repeated peaks.")
], "Biasing errors toward one kind can simplify an outer correction code.",
    "State preparation, photon loss and reliable protected gates still cost resources.",
    "Error-biased quantum memory", ["Mean packet occupation n", 1, 8, 0.25, 3, ""],
    "Illustrative error weights in arbitrary units: bit = exp(−n), phase = 0.02n. These curves illustrate opposing trends, not measured device errors. The weights are not complementary probabilities.",
    "Compare the sum of the weights at n = 1, 4 and 8. Is suppressing the bit term alone a sensible design target?",
    "The sums are about 0.388, 0.098 and 0.160. Of these settings 4 is best for this made-up cost. A different correction code could assign very different costs to the two error types.", [11, 12])

chapter("topo", "Topological proposals", "What would it mean to hide a bit across a whole device?", [
    ("Imagine information stored jointly at separated locations.",
     "A proposed route uses Majorana zero modes, collective excitations at boundaries of a special superconducting region. Four ideal modes with fixed overall parity can encode a qubit. Parity asks whether a particle count is odd or even, not the count itself."),
    ("Test joint properties without learning every local detail.",
     "In some theories, exchanging excitations in different orders implements different operations. Sequences of joint parity measurements can play a related role without physical exchanges. The hope is that a disturbance confined to one end reveals little about the encoded state."),
    ("Separate a measured signal from the claim of protection.",
     "The cited 2025 interferometer detected parity. Ordinary low-energy states can also produce relevant signals. The 2026 discussion concerns the interpretation. Ask for evidence of protected encoding and operations, not just a parity trace. A surface code on ordinary qubits is a different use of topology.")
], "Nonlocal encoding could reduce sensitivity to some local disturbances.",
    "Identifying the underlying modes and demonstrating protected gates remain demanding tests.",
    "Evaluating experimental evidence", ["Chance of a wrong read", 0, 50, 1, 10, "%"],
    "Classical readout analogy: take three independent readings of the same fixed parity and use a majority. With error probability p the wrong-majority chance is 3p²(1−p) + p³. This does not simulate Majoranas or braiding.",
    "Set the individual error to 10%, then 50%. Can better majority voting identify which physical mechanism generated a signal?",
    "Three reads reduce 10% to 2.8%; at 50% guessing remains guessing. Shared errors or changing parity defeat this model. Accurate measurement by itself does not identify the underlying state.", [13, 14, 21])

chapter("lattice", "Optical lattices", "Can one material stand in for another?", [
    ("Cross laser beams to make a periodic landscape of traps.",
     "A standing wave has regularly spaced bright and dark regions. Very cold atoms can occupy a repeating array of energy wells. Unlike a set of individually drawn tweezers, the underlying pattern comes from interference. A site may be empty or occupied."),
    ("Adjust the barriers so atoms can tunnel between sites.",
     "Quantum motion can transfer an atom through a barrier even when classical motion over it is forbidden. Increasing the depth usually reduces tunneling. The energy cost for two atoms sharing a site can compete with this motion, mimicking electrons in a solid."),
    ("Freeze the motion and image site occupations.",
     "A quantum gas microscope resolves individual sites in suitable experiments. Many snapshots reveal correlations. To test the analogy to a material, identify which interactions the simulator includes, compare small examples with calculations and vary temperature.")
], "Naturally repeating systems offer direct access to many-body physics.",
    "Initialization, thermometry and matching a desired material model are difficult.",
    "Analog simulation of transport", ["Time in tunneling units", 0, 3.14, 0.01, 0.79, ""],
    "One particle, two equal wells and no interactions. Starting on the left, chance of finding it on the right is sin²(time), with coupling and quantum units absorbed into the clock. This is the simplest hopping model.",
    "Try times 0, 0.79, 1.57 and 3.14. Does the particle stay on the right once it gets there?",
    "The right-hand chances are roughly 0%, 50%, 100% and 0%. Reversible motion brings it back. A many-site interacting system need not show this simple revival.", [16])

chapter("molecule", "Polar molecules", "Can two rotating molecules trade an excitation?", [
    ("Hold a pair of very cold molecules in separate traps.",
     "A polar molecule has an uneven charge distribution. It can rotate and vibrate, giving many possible energy levels. Choose two carefully distinguishable internal states; label the higher of the pair 1. Prepare 10, so only the first molecule carries the excitation."),
    ("Let their electric dipoles interact for a controlled time.",
     "For a suitable pair of states the electric interaction can exchange which molecule has the excitation. At fixed orientation the coupling scales inversely with distance cubed. Other choices of states can largely turn off the exchange."),
    ("Measure both sites and track the missing pairs separately.",
     "The iSWAP operation exchanges 10 and 01 and adds a quantum phase. A partial exchange can entangle the molecules. A population swap alone does not verify that phase. A reported result conditioned on both molecules being present excludes missing-pair events.")
], "Rich internal structure provides storage and switchable dipole interactions.",
    "Motional excitation, preparation losses and extra levels complicate control.",
    "Research on dipole-mediated gates", ["Distance / reference", 1, 3, 0.05, 1.5, "×"],
    "Fix the interaction time for a full exchange at distance 1. With fixed orientation and resonant coupling proportional to 1 / distance³, the transfer probability is sin²(90° / distance³). No motion or loss.",
    "Double the distance. Does the probability of transfer fall to one eighth? Try to distinguish the coupling from the probability.",
    "The coupling falls to one eighth but the transfer is sin²(11.25°), only about 3.8%. Waiting eight times longer restores a full transfer in this idealization.", [17])

chapter("surface", "Electrons above cold surfaces", "Can an electron travel without passing through a solid?", [
    ("Confine an electron just above a very cold surface.",
     "An electron near liquid helium can be attracted toward the surface yet kept from entering it. Electrodes beneath the film shape channels. A related but distinct platform uses solid neon. The two should not be treated as identical devices."),
    ("Choose what to store: motion or spin.",
     "On neon, different confined motions can form a charge qubit coupled to microwaves. A helium proposal instead uses spin and moves electrons between zones. Changing voltages in sequence carries a packet from one electrode to the next."),
    ("Check both arrival and preservation of the quantum state.",
     "A sensor can show that charge arrived. A separate interference experiment would be needed to show that a superposition survived transport. Neither result alone would establish a complete processor with entangling gates.")
], "Mobile electrons could connect separated processing and storage regions.",
    "Cold surfaces, precise confinement and coherent transfer all need independent validation.",
    "Experimental quantum transport", ["Number of transfers", 0, 1000, 10, 100, ""],
    "Illustrative transport yield = 0.999^transfers for independent steps with an invented 99.9% survival per step. This models charge arrival only and is not a reported rate.",
    "Compare 100 and 1,000 steps. If every surviving spin has silently lost its phase, would the charge count change?",
    "About 90.5% and 36.8% survive. Loss of phase alone does not change the charge count. Compare interference before and after transport to investigate coherence.", [18, 19])
