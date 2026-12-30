---
title: "De novo protein inhibitors for a β-lactamase"
short: "Protein inhibitors"
order: 1
period: "Jun 2024 to Jan 2025"
role: "First author"
kind: independent
paper: tem171-biorxiv-2025
honor: "Regeneron ISEF 2025 Finalist"
summary: >-
  TEM-171 is an enzyme bacteria use to break down a wide range of antibiotics, and they
  evolve around small-molecule drugs that block it. I built a pipeline that designs a
  protein to block it instead, aimed at nine residues in the active site. RFdiffusion makes
  the backbones, ProteinMPNN writes the sequences, BindCraft refines the interface, and
  molecular dynamics then pulls each finalist off the enzyme to measure how hard it holds
  on. In the preprint, 94% of the designs the pipeline accepted formed stable interfaces, at
  38.4 seconds each, and the final inhibitor has a computed binding free energy of −12.3
  kcal/mol. Nothing in it is specific to TEM-171, so it can be pointed at other enzymes.
problem: >-
  TEM-171 is a β-lactamase: an enzyme that lets bacteria destroy an extended
  range of β-lactam antibiotics. Resistance evolves around small-molecule
  inhibitors quickly. A protein inhibitor is a harder target to evolve away
  from, and designing one normally takes years of wet-lab iteration.
approach: >-
  A pipeline that generates candidate binders and then makes them earn it.
  Backbones from a diffusion model, sequences from an inverse-folding model,
  interface refinement, structure prediction for the complex, and then the part
  that actually tests the design: steered molecular dynamics that pulls the
  binder off its target while measuring force, and free-energy calculation
  along that pulling coordinate, run on A100 and H100 GPUs.
result: >-
  The published pipeline reports that 94% of the designs it accepts form stable
  interfaces, at 38.4 seconds per design, with a binding free energy of −12.3 kcal/mol for the
  selected inhibitor and peak unbinding forces above the range typical of
  protein-protein complexes. Nothing in the pipeline is specific to TEM-171, so
  it can be pointed at another target.
landscape: >-
  Validation here is literally a landscape traversal with a measured price: the
  potential of mean force along the unbinding coordinate is the barrier the
  design has to defend.
headline: "94% stable"
media:
  src: /media/binder-generation
  poster: /media/binder-generation.webp
  caption: >-
    One binder being generated against the target, sped up about eight times. The target is
    the fixed shape on the left and the binder is the helix growing on the right. Red means
    the model is unsure of that part, blue means it is confident.
  alt: >-
    An animation of protein design. A fixed target protein sits on the left as
    a compact blue fold. A long helical binder grows out to the right, changing
    colour from red and orange to green and blue as the model becomes more
    confident in the structure it is building.
abstract_note: >-
  That is the preprint's own abstract. The project is entirely computational so far: no
  inhibitor has been made or tested in a lab, and the free energies are simulation
  estimates. The 94% counts designs the pipeline accepted. In the refinement log plotted
  above, 14 of 60 runs passed the confidence cutoff.
abstract_kind: paper
abstract: >-
    The emergence of TEM-171 β-lactamase represents a significant threat to modern antimicrobial
    therapy due to its ability to hydrolyze an extended spectrum of β-lactam antibiotics. While
    traditional β-lactamase inhibitors like tazobactam show diminishing efficacy against this
    enzyme, no true systematic approach exists for developing targeted protein-based inhibitors.
    Here, I present an integrated computational pipeline for de novo protein design targeting
    TEM-171, combining quantum-inspired diffusion models with evolutionary optimization. This
    dual-platform approach employs RFDiffusion for scaffold generation (n=2048) and Bind-Craft for
    interface refinement (n=67), guided by AlphaFold2 structural predictions (mean pLDDT score:
    93.2) and Protein-MPNN sequence optimization. The designed inhibitor demonstrates exceptional
    structural stability (RMSD: 1.2Å-1.5Å)) and binding affinity (ΔG:-12.3 kcal/mol) in
    microsecond-scale molecular dynamics simulations, with force-displacement profiles revealing
    peak unbinding forces of 1500-1700 kN/mol. The designed inhibitor maintains stable contacts
    with critical catalytic residues including Ser70 and maintains conformational integrity across
    varied physiological conditions (pH 6.5-8.0, 298-310 K). Beyond the immediate therapeutic
    application, the generalizable framework demonstrates 38.4 s average computation time per
    design and 94% success rate in generating stable protein-protein interfaces (i_ptm > 0.8),
    establishing an efficacious pipeline for accelerated therapeutic protein development. These
    findings not only present a promising candidate for combating TEM-171-mediated resistance, but
    also provide a wider-scale methodology for addressing emerging therapeutic challenges through
    rational protein design.
figure:
  id: tem171-funnel
  caption: >-
    The interface refinement log from the repository. Each dot is one design run. Higher
    means the model is more confident in the complex and further left means better interface
    energy, so the good ones are at the top left. The 14 dots above the dashed line passed
    the cutoff.
  alt: >-
    Scatter plot of 60 interface-design trajectories. The horizontal axis is
    interface energy, more negative to the left, and the vertical axis is
    predicted interface confidence from zero to one. A dashed horizontal line
    marks the 0.8 confidence threshold. Points are spread widely, with a cluster
    of high-confidence designs in the upper portion.
links: []
---

## The active site, and why it constrains everything

Two crystal structures anchored the design: a form with an existing inhibitor
bound, and the unbound form that became the design template. From those, nine
residues were defined as the target. Four are catalytic, including the
nucleophilic serine the enzyme uses to open a β-lactam ring. Five more hold the
pocket's shape or stabilize a bound inhibitor.

Those nine residues are the hotspot the generated binders were directed at. A
binder that sits elsewhere on the surface may fold beautifully and do nothing,
which is why the hotspot specification matters more than almost any other
parameter in the pipeline.

## Generate, then disbelieve

The generation half is the part people find interesting and the part I trust
least on its own. Scaffolds come from a diffusion model conditioned on the
hotspot, sequences come from an inverse-folding model, and an interface
refinement loop optimizes the designs against structure-prediction confidence.

The problem is that every one of those stages reports a confidence, and
optimizing against a confidence is the fastest way to a design that is
confidently wrong. Interface predicted-TM and predicted aligned error are
trained quantities. They are correlated with correctness and they are not
correctness, and the gap between those two statements widens exactly when you
start optimizing against them, which is the whole argument of one of my notes.

So the pipeline treats the generated confidence as a filter, not as evidence,
and spends its real compute on physics.

## What the simulation actually measures

Steered molecular dynamics attaches a stiff spring to the binder and pulls it
away from the target at a controlled rate, recording the force needed. The
force-displacement trace is readable as a mechanism: elastic deformation at the
interface, then sequential contact rupture, then separation. Peak unbinding
forces across five independent pulls come out at 1,500 to 1,700 kN/mol, against
the 800 to 1,200 kN/mol the paper cites as typical for protein-protein
complexes.

Pulling is non-equilibrium work, so it does not give a free energy directly.
The Jarzynski equality relates the exponential average of that work to the
equilibrium free energy difference, which is how the pulling traces become a
potential of mean force:

$$e^{-\Delta G / k_B T} = \left\langle e^{-W / k_B T} \right\rangle$$

The resulting profile has a single deep minimum at −12.3 kcal/mol with a smooth
approach and no competing local minima, and the complex holds its contacts
with the catalytic serine across a physiological pH and temperature range.

A smooth funnel with one minimum is the shape you want. A profile with
intermediate wells would mean the binder has more than one way to sit on the
target, and a design with two binding modes is a design you cannot reason about.

## What this does not claim

It is computational, end to end. No binder here has been expressed, purified,
or assayed, and the free energies are simulation estimates with all the force
field dependence that implies. What the work establishes is a pipeline that
makes the expensive part of a design decision cheap enough to do thousands of
times, and that is target-agnostic enough to point somewhere else tomorrow.
