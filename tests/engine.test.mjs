import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const E = require(path.join(here, '..', 'public', 'assets', 'engine.js'));
const egfp = E.SAMPLES.dna.find((s) => s.id === 'egfp').sequence;
const pet = E.SAMPLES.dna.find((s) => s.id === 'pet28a').sequence;

test('sequence normalization handles DNA, RNA, FASTA, whitespace and invalid characters', () => {
  const dna = E.normalizeSequence('>test\natg gcc\ttaa\n123');
  assert.equal(dna.valid, true);
  assert.equal(dna.sequence, 'ATGGcctaa'.toUpperCase());
  assert.equal(dna.type, 'DNA');

  const rna = E.normalizeSequence('auggccuaa');
  assert.equal(rna.valid, true);
  assert.equal(rna.type, 'RNA');
  assert.equal(rna.sequence, 'ATGGCC TAA'.replace(' ', ''));

  const bad = E.normalizeSequence('ATGXYZ');
  assert.equal(bad.valid, false);
  assert.match(bad.error, /Unsupported character/);

  assert.equal(E.normalizeSequence('').valid, false);
});

test('reverse complement handles DNA and RNA', () => {
  assert.equal(E.reverseComplement('GAATTC', false), 'GAATTC');
  assert.equal(E.reverseComplement('ATGGCC', false), 'GGCCAT');
  assert.equal(E.reverseComplement('AUGGCC', true), 'GGCCAU');
  assert.equal(E.reverseComplement('ATGC', false), 'GCAT');
});

test('EGFP sample is a complete 720 bp CDS translating to the supplied 239 aa protein', () => {
  const a = E.analyzeSequence(egfp);
  assert.equal(a.valid, true);
  assert.equal(a.length, 720);
  assert.equal(a.gcPercent, 61.5);
  assert.equal(a.cdsLike, true);
  assert.equal(a.orfCount, 3);
  assert.equal(a.longestOrf.aaLength, 239);
  assert.equal(a.longestOrf.strand, '+');
  assert.equal(a.longestOrf.start, 1);
  assert.equal(a.longestOrf.end, 720);
  const protein = E.translate(egfp, 0, '+').replace(/\*$/, '');
  assert.equal(protein.length, 239);
  assert.equal(protein, E.SAMPLES.proteins.find((p) => p.id === 'egfp').sequence);
  assert.equal(a.reverseComplement.length, 720);
  assert.ok(a.insights.length >= 3);
});

test('base composition, GC plot and sequence metadata are coherent', () => {
  const a = E.analyzeSequence(egfp);
  assert.equal(a.counts.A + a.counts.T + a.counts.G + a.counts.C + a.counts.N, 720);
  assert.equal(a.counts.N, 0);
  const gc = ((a.counts.G + a.counts.C) / 720 * 100);
  assert.ok(Math.abs(a.gcPercent - gc) < 0.11);
  assert.ok(a.gcPlot.length >= 2);
  assert.ok(a.gcPlot.every((p) => p.gc >= 0 && p.gc <= 100));
  assert.equal(a.mwKda, 468);
  assert.ok(a.commonSites.some((s) => s.startsWith('BsrGI')));
});

test('short oligo gets a nearest-neighbour Tm and ambiguous N is handled', () => {
  const a = E.analyzeSequence('GCGCATGGCTAGCGAATTCGGATCCGCTCGAG');
  assert.equal(a.length, 32);
  assert.ok(a.tm > 60 && a.tm < 75);
  const bad = E.analyzeSequence('ATGNNNATGC');
  assert.equal(bad.ambiguous, 3);
  assert.equal(bad.tm, null);
  assert.match(bad.insights.join(' '), /ambiguous/i);
});

test('translations cover all six frames and reach the end of each frame', () => {
  const sf = E.sixFrameTranslation(egfp);
  assert.equal(sf.valid, true);
  assert.equal(sf.frames.length, 6);
  assert.deepEqual(sf.frames.map((f) => f.label), ['+1', '+2', '+3', '-1', '-2', '-3']);
  assert.equal(E.translate('ATGGCCTAA', 0, '+'), 'MA*');
  assert.equal(E.translate('ATGGCCTAA', 1, '+'), 'W P'.replace(' ', ''));
  assert.equal(E.translate('ATGGCCTAA', 2, '+'), 'G L'.replace(' ', ''));
  assert.equal(E.translate('GCATGG', 0, '-'), 'PC');
  // frame -1 of EGFP begins with reverse complement of the last base
  assert.equal(sf.frames.find((f) => f.label === '-1').protein, E.translate(egfp, 0, '-'));
});

test('ORF finder returns both strands and respects the minimum length', () => {
  const orfs = E.findORFs(egfp, 20);
  assert.equal(orfs.length, 3);
  assert.ok(orfs.every((o) => o.aaLength >= 20 && o.protein.length === o.aaLength));
  const long = orfs[0];
  assert.equal(long.aaLength, 239);
  assert.equal(long.frame, 1);
  assert.equal(long.stopCodon, 'TAA');
  assert.equal(orfs.some((o) => o.strand === '-' && o.frame < 0), true);
  // reverse-strand coordinates map back to the same sequence
  const rev = orfs.find((o) => o.strand === '-');
  const nt = E.reverseComplement(egfp.slice(rev.start - 1, rev.end), false);
  assert.equal(E.translate(nt, 0, '+').replace(/\*$/, ''), rev.protein);
});

test('restriction digest finds known MCS sites and fragments sum to template length', () => {
  const d = E.digest(pet, E.DEFAULT_ENZYMES, false);
  assert.equal(d.valid, true);
  assert.equal(d.length, 242);
  assert.equal(d.totalSites, 11);
  const byName = Object.fromEntries(d.perEnzyme.map((x) => [x.name, x]));
  assert.deepEqual(byName.EcoRI.cuts, [182]);
  assert.deepEqual(byName.BamHI.cuts, [176]);
  assert.deepEqual(byName.NotI.cuts, [208]);
  assert.deepEqual(byName.NcoI.cuts, [78]);
  assert.equal(d.combined.fragments.length, 12);
  assert.equal(d.combined.fragments.reduce((n, f) => n + f.size, 0), 242);
  assert.deepEqual(d.combined.fragments.map((f) => f.size), [60, 39, 39, 36, 26, 10, 8, 7, 6, 6, 3, 2]);
  // Circular topology preserves total length and produces one fragment per cut.
  const c = E.digest(pet, ['EcoRI', 'BamHI'], true);
  assert.equal(c.combined.fragments.length, 2);
  assert.equal(c.combined.fragments.reduce((n, f) => n + f.size, 0), 242);
  assert.deepEqual(c.combined.fragments.map((f) => f.size).sort((a, b) => b - a), [236, 6]);
  /// No enzymes selected should yield no sites, not all enzymes.
  assert.equal(E.digest(pet, [], false).totalSites, 0);
});

test('single-enzyme circular digest returns one full-length fragment', () => {
  const d = E.digest(pet, ['EcoRI'], true);
  assert.equal(d.lanes[0].fragments.length, 1);
  assert.equal(d.lanes[0].fragments[0].size, 242);
});

test('nearest-neighbour Tm is sensitive to salt and sequence', () => {
  const a = E.nearestNeighborTm('GTAAAACGACGGCCAGT');
  const b = E.nearestNeighborTm('ATGGTGAGCAAGGGCGAGGAG');
  assert.equal(a, 54);
  assert.equal(b, 64.2);
  assert.ok(b > a);
  const noMg = E.nearestNeighborTm('ATGGTGAGCAAGGGCGAGGAG', { mg: 0, dntp: 0 });
  assert.ok(noMg < b, 'Mg2+ should raise Tm');
  assert.equal(E.nearestNeighborTm('ATGNNN'), null);
  assert.equal(E.nearestNeighborTm('A'), null);
});

test('primer design returns a sensible full-length EGFP pair', () => {
  const design = E.designPrimers(egfp, { start: 1, end: 720 });
  assert.equal(design.valid, true);
  assert.ok(design.pairs.length >= 1 && design.pairs.length <= 5);
  const p = design.best;
  assert.equal(p.productSize, 720);
  assert.equal(p.ampliconStart, 1);
  assert.equal(p.ampliconEnd, 720);
  assert.equal(p.rating, 'Excellent');
  assert.ok(p.score >= 80);
  assert.ok(p.tmDiff <= 2);
  assert.equal(p.forward.sequence, egfp.slice(p.forward.start - 1, p.forward.end));
  assert.equal(p.reverse.sequence, E.reverseComplement(egfp.slice(p.reverse.start - 1, p.reverse.end), false));
  assert.ok(p.forward.length >= 18 && p.forward.length <= 25);
  assert.ok(p.reverse.length >= 18 && p.reverse.length <= 25);
  assert.ok(p.forward.gc >= 40 && p.forward.gc <= 60);
  assert.ok(p.forward.tm >= 55 && p.forward.tm <= 65);
  assert.equal(p.forward.bindingSites, 1);
  assert.equal(p.reverse.bindingSites, 1);
  assert.doesNotMatch(design.methodology, /validated/i);
});

test('primer design validates target size and sequence characters', () => {
  const tooShort = E.designPrimers(egfp, { start: 1, end: 40 });
  assert.equal(tooShort.valid, false);
  assert.match(tooShort.error, /at least 70 bp/);
  const bad = E.designPrimers('ATGXYZ', { start: 1, end: 70 });
  assert.equal(bad.valid, false);
  const tiny = E.designPrimers('ATGCGTACGT', {});
  assert.equal(tiny.valid, false);
  const wide = E.designPrimers(egfp, { start: 1, end: 720, maxProduct: 500 });
  assert.equal(wide.valid, false);
});

test('primer heuristics detect hairpins and self-complementarity', () => {
  const hp = E.analyzePrimer('GCGCGCGCGCGCGCGCGCGC');
  assert.ok(hp.hairpin >= 6);
  const normal = E.analyzePrimer('ATGGTGAGCAAGGGCGAGGAG');
  assert.ok(normal.hairpin < 4);
  assert.equal(normal.gcClamp, 1);
  const bad = E.analyzePrimer('ATGXYZ');
  assert.equal(bad.valid, false);
});

test('SpCas9 guide finding honours NGG PAM, strand coordinates and guides', () => {
  const r = E.findGuides(egfp, 'spcas9');
  assert.equal(r.valid, true);
  assert.equal(r.totalSites, 119);
  assert.equal(r.highQualityCount, 83);
  assert.ok(r.guides.length === 119);
  for (const g of r.guides) {
    assert.equal(g.guide.length, 20);
    assert.equal(g.pam.length, 3);
    assert.match(g.pam, /^[ACGT]GG$/);
    const site = egfp.slice(g.start - 1, g.end);
    if (g.strand === '+') assert.equal(site, g.guide);
    else assert.equal(E.reverseComplement(site, false), g.guide);
    const pamPlus = egfp.slice(g.pamStart - 1, g.pamEnd);
    assert.equal(pamPlus, g.pamPlus);
    if (g.strand === '+') assert.equal(pamPlus, g.pam);
    else assert.equal(E.reverseComplement(pamPlus, false), g.pam);
    assert.ok(g.score >= 0 && g.score <= 100);
  }
  const top = r.guides.find((g) => g.start === 133 && g.strand === '+');
  assert.ok(top);
  assert.equal(top.guide, 'CTGAAGTTCATCTGCACCAC');
  assert.equal(top.pam, 'CGG');
  assert.equal(top.cutSite, 150);
  assert.equal(top.score, 100);
  // Guide ordering is by descending score.
  for (let i = 1; i < r.guides.length; i++) assert.ok(r.guides[i - 1].score >= r.guides[i].score);
});

test('SaCas9 and Cas12a use their own PAMs and guide lengths', () => {
  const sa = E.findGuides(egfp, 'sacas9');
  assert.ok(sa.totalSites > 0);
  for (const g of sa.guides) {
    assert.equal(g.guide.length, 21);
    assert.match(g.pam, /^[ACGT]{2}G[AG]{2}T$/);
  }
  const c12 = E.findGuides(egfp, 'cas12a');
  assert.equal(c12.totalSites, 2);
  for (const g of c12.guides) {
    assert.equal(g.guide.length, 20);
    assert.match(g.pam, /^TTT[ACG]$/);
    // PAM is 5' of the protospacer on the guide strand (which is the reverse
    // strand for minus-strand guides, so coordinates sit downstream on the plus strand).
    if (g.strand === '+') assert.equal(g.pamEnd + 1, g.start);
    else assert.equal(g.end + 1, g.pamStart);
    assert.ok(g.cutSite > g.start && g.cutSite <= g.end);
  }
  const minus = c12.guides.find((g) => g.strand === '-');
  assert.ok(minus);
  assert.equal(minus.guide, 'CTCAGGGCGGACTGGGTGCT');
  assert.equal(minus.pam, 'TTTG');
  assert.equal(minus.pamPlus, 'CAAA');
  assert.equal(minus.cutSite, 609);
});

test('guide filtering and seed-based off-target proxy work', () => {
  const all = E.findGuides(egfp, 'spcas9');
  const high = E.findGuides(egfp, 'spcas9', { highQualityOnly: true });
  assert.equal(high.guides.length, high.highQualityCount);
  assert.ok(high.guides.length < all.guides.length);
  const seedCounts = new Map();
  for (const g of all.guides) seedCounts.set(g.seed, (seedCounts.get(g.seed) || 0) + 1);
  for (const g of all.guides) assert.equal(g.seedMatches, seedCounts.get(g.seed) - 1);
  const repeatTemplate = 'ACGTACGTACGTACGTACGTAGG'.repeat(2);
  const repeated = E.findGuides(repeatTemplate, 'spcas9');
  const twin = repeated.guides.find((g) => g.strand === '+' && g.guide === 'ACGTACGTACGTACGTACGT');
  assert.ok(twin, 'repeated protospacer should be found');
  assert.equal(twin.seedMatches, 1);
  const guide = all.guides[0];
  assert.match(all.note, /Heuristic/);
});

test('protein analysis reproduces expected lysozyme and insulin properties', () => {
  const lyso = E.analyzeProtein(E.SAMPLES.proteins.find((p) => p.id === 'lysozyme').sequence);
  assert.equal(lyso.valid, true);
  assert.equal(lyso.length, 129);
  assert.equal(lyso.mwKda, 14.31);
  assert.equal(lyso.pI, 9.21);
  assert.equal(lyso.gravy, -0.47);
  assert.equal(lyso.extinctionReduced, 37470);
  assert.equal(lyso.extinctionOxidized, 37970);
  assert.equal(lyso.cys, 8);
  assert.equal(lyso.trp, 6);
  assert.equal(lyso.tyr, 3);
  const ins = E.analyzeProtein(E.SAMPLES.proteins.find((p) => p.id === 'insulin').sequence);
  assert.equal(ins.length, 110);
  assert.equal(ins.pI, 5.01);
  assert.equal(ins.mwKda, 11.98);
  assert.equal(ins.gravy, 0.19);
  const egfpP = E.analyzeProtein(E.SAMPLES.proteins.find((p) => p.id === 'egfp').sequence);
  assert.equal(egfpP.length, 239);
  assert.equal(egfpP.pI, 5.81);
  assert.equal(egfpP.mwKda, 26.94);
  assert.ok(Math.abs(E.netChargeAt(egfpP.pI, egfpP.counts, egfpP.length)) < 0.02);
});

test('protein output includes coherent composition, hydropathy and annotations', () => {
  const a = E.analyzeProtein('MVSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTTGKLPVPWPTLVTTLTYGVQCFSRYPDHMKQHDFFKSAMPEGYVQERTIFFKDDGNYKTRAEVKFEGDTLVNRIELKGIDFKEDGNILGHKLEYNYNSHNVYIMADKQKNGIKVNFKIRHNIEDGSVQLADHYQQNTPIGDGPVLLPDNHYLSTQSALSKDPNEKRDHMVLLEFVTAAGITLGMDELYK');
  assert.equal(a.composition.length, 20);
  assert.equal(a.composition.reduce((n, c) => n + c.count, 0), a.length);
  assert.equal(a.hydropathy.length, a.length);
  assert.equal(a.hydropathy[0].pos, 1);
  assert.equal(a.hydropathy[a.length - 1].pos, a.length);
  assert.ok(a.hydropathy.every((p) => p.value >= -4.5 && p.value <= 4.5));
  assert.equal(a.classes.acidic, a.counts.D + a.counts.E);
  assert.equal(a.classes.basic, a.counts.K + a.counts.R + a.counts.H);
  assert.ok(a.aliphaticIndex > 0);
  assert.ok(a.aromaticity > 0);
  assert.equal(a.unknown, 0);
  assert.ok(Array.isArray(a.hydroSegments));
});

test('protein validation rejects internal stops and unsupported letters', () => {
  assert.equal(E.analyzeProtein('MKVL*').valid, true);
  const stop = E.analyzeProtein('MK*VL');
  assert.equal(stop.valid, false);
  assert.match(stop.error, /Internal stop/);
  const bad = E.analyzeProtein('MKVLZ');
  assert.equal(bad.valid, false);
  assert.match(bad.error, /Unsupported/);
  assert.equal(E.analyzeProtein('').valid, false);
});

test('all bundled samples validate against their engines', () => {
  for (const s of E.SAMPLES.dna) {
    const a = E.analyzeSequence(s.sequence);
    assert.equal(a.valid, true, `${s.id} should be valid DNA`);
    assert.ok(a.length > 20, `${s.id} length`);
    if (a.length >= 70) assert.equal(E.designPrimers(s.sequence, {}).valid, true, `${s.id} should support primer design`);
    else assert.equal(E.designPrimers(s.sequence, {}).valid, false, `${s.id} is too short for a 70 bp product`);
  }
  for (const p of E.SAMPLES.proteins) {
    const a = E.analyzeProtein(p.sequence);
    assert.equal(a.valid, true, `${p.id} should be valid protein`);
    assert.ok(a.length > 20);
  }
});

test('restriction enzymes carry valid palindromic sites and cut offsets', () => {
  for (const enz of E.ENZYMES) {
    assert.match(enz.site, /^[ACGT]+$/);
    assert.equal(E.reverseComplement(enz.site, false), enz.site, `${enz.name} site is palindromic`);
    assert.ok(enz.offset >= 0 && enz.offset <= enz.site.length);
  }
  assert.equal(E.ENZYMES.length, 27);
});
