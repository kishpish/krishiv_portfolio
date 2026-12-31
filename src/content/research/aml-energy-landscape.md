---
title: "An empirical energy landscape of acute myeloid leukemia"
short: "Leukemia landscape"
order: 4
period: "2026"
role: "First author, with Mesut Yurukcu"
kind: independent
paper: aml-preprints-2026
summary: >-
  Single-cell atlases put labels on leukemia cells, but a label doesn't tell you how stable
  a state is or what it takes to leave it. That matters for the rare stem-like cells behind
  relapse. We trained a neural network to learn an energy landscape from 38,193 cells. It
  has four basins that cells settle into and two passes between them, and from it we could
  compute depth, escape time and fate probability for the 40 of 79 cell states with enough
  cells. The model never saw any drug data, but in patient samples its mature myeloid states
  still lined up with sensitivity to MEK and HDAC inhibitors, for example trametinib at ρ =
  −0.42. An earlier study of those samples had found the same pattern. All 40 signatures also
  show up in an atlas of 748,679 cells, which includes the ones we trained on. The scores cut
  38,224 state and drug pairs down to 221.
problem: >-
  Single-cell atlases name cell states. They do not say how stable a state is,
  what it would take to leave it, or where it would go. The rare leukemic stem
  cells that drive relapse are exactly the states where that distinction
  matters, and they are also the states a clustering algorithm is least able to
  resolve, because a hundred of them are outvoted by ten thousand ordinary
  blasts.
approach: >-
  Model the density of cells in transcriptomic space as Boltzmann-like, so that
  a density becomes a potential, and train a score network whose score field is
  the gradient of a single scalar potential. That constraint is what makes the
  surface a landscape rather than a picture: a conservative field has basins,
  saddles, and barriers you can actually compute. Then take the derived
  quantities seriously as predictions: basin depth, mean first-passage time,
  and a committor for each state.
result: >-
  Four attractors and two saddles on the learned surface, 79 cell states
  catalogued, and landscape fingerprints for the 40 states with at least 50
  real cells. The test was not whether cells obey
  detailed balance, which they do not. It was whether the structure recovered
  without any drug supervision lines up with drug response measured
  independently.
landscape: >-
  Here the landscape is the object being recovered. A drug becomes a force that
  changes the shape of a basin, rather than a label attached to a cluster.
headline: "38,193 cells"
abstract_kind: summary
abstract: >-
  This paper fits an explicit energy landscape to single-cell data from 16 patients with
  acute myeloid leukemia and 5 healthy donors. A neural network learns a scalar potential and
  the dynamics are its negative gradient, so the height of a barrier doesn't depend on the
  path taken to measure it. We run 5,000 trajectories downhill to find the attractors, and
  assign each cell to the one it flows into. A drug is modeled as a constant force that tilts
  the potential. To test the states against drugs, we deconvolve their signatures into bulk
  expression from the Beat AML patients. Mature myeloid states track sensitivity to MEK
  inhibitors (trametinib, ρ = −0.42, q = 3 × 10⁻¹⁸) and HDAC inhibitors (panobinostat, ρ =
  −0.34, q = 7 × 10⁻⁷). Four other results came out negative or unclear. Adding simulated
  cells didn't help find marker genes for a state. A 10-gene survival panel scored 0.567 in
  cross-validation, no better than the standard LSC17 at 0.587. Venetoclax ranked high in
  some states where other studies find resistance, so we don't trust that score yet. And too
  few patients had samples from before and after treatment to say whether the deep basins are
  the ones that persist.
plate:
  source: Figure 1(a)
  caption: >-
    Each dot is one of 38,193 cells, colored by the basin it settles into: mature myeloid
    (A0), stem-like (A1), lymphoid (A2) or erythroid (A3). The mature myeloid and stem-like
    basins are the deepest.
  panels:
    - src: "/media/fig-aml"
      width: 800
      height: 685
      fallback: png
      alt: >-
        UMAP of 38,193 single cells colored by which of the four learned basins
        each one falls into, with the mature myeloid basin in red and the
        primitive and stem-like basin in blue.
thumb:
  src: "/media/fig-aml"
  width: 800
  height: 685
  fallback: png
  alt: >-
    UMAP of 38,193 single cells colored by which of the four learned basins each one falls into, with the mature myeloid basin in red and the primitive and stem-like basin in blue.
  # The UMAP ships on a white canvas, two thirds of the image, so it belongs in
  # the contain treatment where that canvas multiplies into the window. Cover
  # cropped it and left the white standing, which put the one white rectangle
  # left on the site back on the home page.
  fit: contain
links: []
---

## Why a landscape and not a UMAP

Writing a density as an energy is free. Given any strictly positive density
$p$, set

$$E(x) = -T \log p(x) + c$$

and you have a landscape. That transformation applies to a histogram of house
prices just as well, and nothing has been discovered. I have a whole note
arguing this point, and I would rather state it here than let the figure imply
otherwise.

What is not free is the constraint. The network is trained so that its score
field is the gradient of one scalar function, which makes the field
conservative. A conservative field is what lets you ask for a barrier height
between two basins and get an answer that does not depend on the path you took
to ask. An unconstrained score network will happily produce a field with
curl in it, and then "barrier" means nothing.

The equilibrium assumption underneath all of this is also wrong for cells.
Cells proliferate, die, and differentiate in one direction. There is
throughput, and the cell cycle is a limit cycle, which is rotational by
definition. Helmholtz lets you split any velocity field into a gradient part
and a divergence-free part, and this construction keeps the first and discards
the second. The honest framing is that the landscape is a coarse-graining that
throws away the rotational component and recovers real structure in what is
left.

## What the fingerprints are, and what they are not

Each state gets three numbers:

| quantity | what it is | how it was computed |
| --- | --- | --- |
| basin depth | potential at the state's centroid relative to its basin's attractor | direct evaluation of the learned potential |
| first-passage time | mean time to reach a target attractor | Langevin trajectories from seed cells |
| committor | fraction of trajectories ending nearest a target basin | the same trajectories, scored at the horizon |

Two caveats that belong next to those numbers rather than in a supplement. The
committor here is a final-state proxy, scored at a fixed horizon rather than on
first arrival, and a large share of trajectories never reach any attractor
inside that horizon. And the potential is in the model's own units. It is not
$k_BT$, it is not kcal/mol, and quoting it as though it were would be the kind
of borrowed authority this whole approach is supposed to avoid. Barriers are
comparable within this dataset and nowhere else.

The fingerprints are reported for the 40 of 79 states with at least 50 real
cells. The rest have too few to support estimates of their own.

## The test

The states were defined without any drug data. The drug data was brought in
afterwards: state signatures were deconvolved into Beat AML bulk expression,
and the resulting per-sample state fractions were correlated against ex vivo
drug response.

Nothing in that chain is supervised by the outcome, which is what makes it a
test. The strongest association across 6,200 state-by-drug comparisons is a
dendritic-like state in the mature myeloid basin against trametinib, a MEK
inhibitor, at $\rho = -0.42$ ($q = 3 \times 10^{-18}$). A monocyte-like state in
the same basin lines up with the HDAC inhibitor panobinostat, at $\rho = -0.34$
($q = 7 \times 10^{-7}$). The original Beat AML study already described this
pattern. Here it comes out of a structure built without being told about it.

Venetoclax ranks high in several states, including mature myeloid ones where
other studies find resistance. Its score rests on one of the four evidence
streams, so I read it as a problem with that stream and not as a finding.

## What did not work

The drug predictions that go through perturbation signatures did not beat
background on the 21 drugs both datasets share (0.079 against 0.086). Synthetic
cells sampled from the learned dynamics did not improve marker recovery over
using the real cells alone, which was the original reason to build the
generator. A 10-gene survival panel built from the states scored 0.567 in nested
cross-validation, against 0.587 for LSC17. And too few patients have paired
samples to test whether deep basins persist after treatment.

The association result stands and the mechanism story around it does not, yet.
I would rather say that here than let the figure carry an implication the
analysis does not support.

## Validation, and its two limits

The 40 evaluable state signatures were tested against a 748,679-cell AML atlas.
All 40 reach significant enrichment there, but that is the weakest version of
the test: with three quarters of a million cells, a one-sided comparison of the
best-matching cell type against everything else is close to automatic. Exact
cell-type reproduction is 20 of 40, and broad lineage is 34 of 40. Those are the
numbers I would quote in a talk.

The second limit is the one that matters more, and I would rather state it than
let a reader assume otherwise. That atlas is an integration of twenty published
studies, and one of them is the study these cells were trained on. So the
training data sits inside the set the signatures were checked against. That
makes this a reproduction check, which is still worth running, and not an
independent replication, which is what the word validation usually implies.
Doing it properly means rebuilding the comparison with the source study held
out, and that is work I have not done yet.
