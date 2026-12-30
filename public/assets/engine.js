/*
 * Helix molecular biology engine
 * Pure, dependency-free sequence analysis that runs in the browser and in Node.
 * Methods are transparent heuristics or standard published approximations;
 * they are intended for research planning and education, not clinical use.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HelixEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Constants                                                           */
  /* ------------------------------------------------------------------ */

  const DNA_COMP = { A: 'T', T: 'A', C: 'G', G: 'C', U: 'A', N: 'N' };
  const RNA_COMP = { A: 'U', U: 'A', C: 'G', G: 'C', T: 'A', N: 'N' };
  const STOP_CODONS = new Set(['TAA', 'TAG', 'TGA']);

  const CODON_TABLE = {
    TTT: 'F', TTC: 'F', TTA: 'L', TTG: 'L', CTT: 'L', CTC: 'L', CTA: 'L', CTG: 'L',
    ATT: 'I', ATC: 'I', ATA: 'I', ATG: 'M', GTT: 'V', GTC: 'V', GTA: 'V', GTG: 'V',
    TCT: 'S', TCC: 'S', TCA: 'S', TCG: 'S', CCT: 'P', CCC: 'P', CCA: 'P', CCG: 'P',
    ACT: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCT: 'A', GCC: 'A', GCA: 'A', GCG: 'A',
    TAT: 'Y', TAC: 'Y', TAA: '*', TAG: '*', CAT: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q',
    AAT: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAT: 'D', GAC: 'D', GAA: 'E', GAG: 'E',
    TGT: 'C', TGC: 'C', TGA: '*', TGG: 'W', CGT: 'R', CGC: 'R', CGA: 'R', CGG: 'R',
    AGT: 'S', AGC: 'S', AGA: 'R', AGG: 'R', GGT: 'G', GGC: 'G', GGA: 'G', GGG: 'G'
  };

  // SantaLucia (1998) unified nearest-neighbour parameters: [dH kcal/mol, dS cal/K/mol]
  const NN = {
    AA: [-7.9, -22.2], TT: [-7.9, -22.2],
    AT: [-7.2, -20.4], TA: [-7.2, -21.3],
    CA: [-8.5, -22.7], TG: [-8.5, -22.7],
    GT: [-8.4, -22.4], AC: [-8.4, -22.4],
    CT: [-7.8, -21.0], AG: [-7.8, -21.0],
    GA: [-8.2, -22.2], TC: [-8.2, -22.2],
    CG: [-10.6, -27.2], GC: [-9.8, -24.4],
    GG: [-8.0, -19.9], CC: [-8.0, -19.9]
  };

  // Common type II restriction enzymes. All recognition sites here are palindromic,
  // so searching the top strand captures both orientations. offset = top-strand cut
  // position measured from the first base of the recognition site.
  const ENZYMES = [
    { name: 'EcoRI', site: 'GAATTC', offset: 1, group: 'common', color: '#F4B860' },
    { name: 'BamHI', site: 'GGATCC', offset: 1, group: 'common', color: '#7FD1F5' },
    { name: 'HindIII', site: 'AAGCTT', offset: 1, group: 'common', color: '#C8F56A' },
    { name: 'XhoI', site: 'CTCGAG', offset: 1, group: 'common', color: '#FF9F8A' },
    { name: 'NotI', site: 'GCGGCCGC', offset: 2, group: 'common', color: '#B7A6FF' },
    { name: 'NdeI', site: 'CATATG', offset: 2, group: 'common', color: '#FFD166' },
    { name: 'SalI', site: 'GTCGAC', offset: 1, group: 'common', color: '#6FE7C0' },
    { name: 'PstI', site: 'CTGCAG', offset: 5, group: 'common', color: '#F28CB1' },
    { name: 'XbaI', site: 'TCTAGA', offset: 1, group: 'common', color: '#91B7FF' },
    { name: 'KpnI', site: 'GGTACC', offset: 5, group: 'common', color: '#F7A072' },
    { name: 'SacI', site: 'GAGCTC', offset: 5, group: 'common', color: '#9BE37B' },
    { name: 'NcoI', site: 'CCATGG', offset: 1, group: 'common', color: '#E9A6FF' },
    { name: 'EcoRV', site: 'GATATC', offset: 3, group: 'extended', color: '#FFC76B' },
    { name: 'SmaI', site: 'CCCGGG', offset: 3, group: 'extended', color: '#70D7E8' },
    { name: 'PvuII', site: 'CAGCTG', offset: 3, group: 'extended', color: '#D8E36B' },
    { name: 'SpeI', site: 'ACTAGT', offset: 1, group: 'extended', color: '#FF8F8F' },
    { name: 'AgeI', site: 'ACCGGT', offset: 1, group: 'extended', color: '#A7C6FF' },
    { name: 'BglII', site: 'AGATCT', offset: 1, group: 'extended', color: '#F7B7D2' },
    { name: 'MluI', site: 'ACGCGT', offset: 1, group: 'extended', color: '#9AE6C7' },
    { name: 'NheI', site: 'GCTAGC', offset: 1, group: 'extended', color: '#F2D27A' },
    { name: 'SphI', site: 'GCATGC', offset: 5, group: 'extended', color: '#C5B3FF' },
    { name: 'ApaI', site: 'GGGCCC', offset: 5, group: 'extended', color: '#FFA66B' },
    { name: 'BsrGI', site: 'TGTACA', offset: 1, group: 'extended', color: '#7CE0B8' },
    { name: 'BstBI', site: 'TTCGAA', offset: 2, group: 'extended', color: '#F0A3FF' },
    { name: 'BspEI', site: 'TCCGGA', offset: 1, group: 'extended', color: '#7EB8FF' },
    { name: 'AseI', site: 'ATTAAT', offset: 2, group: 'extended', color: '#FFB27A' },
    { name: 'PciI', site: 'ACATGT', offset: 1, group: 'extended', color: '#B3E879' }
  ];
  const DEFAULT_ENZYMES = ['EcoRI', 'BamHI', 'HindIII', 'XhoI', 'NotI', 'NdeI', 'SalI', 'PstI', 'XbaI', 'KpnI', 'SacI', 'NcoI', 'BsrGI', 'BstBI'];
  const ENZYME_MAP = Object.fromEntries(ENZYMES.map((e) => [e.name, e]));

  const CAS_SYSTEMS = {
    spcas9: {
      key: 'spcas9', name: 'SpCas9', label: 'SpCas9 · NGG', pam: 'NGG', pamSide: '3',
      guideLen: 20, seedLen: 12, seedSide: '3', cutOffset: 3,
      description: '20 nt guide, 3′ NGG PAM. Widely used for mammalian knockouts.'
    },
    sacas9: {
      key: 'sacas9', name: 'SaCas9', label: 'SaCas9 · NNGRRT', pam: 'NNGRRT', pamSide: '3',
      guideLen: 21, seedLen: 12, seedSide: '3', cutOffset: 3,
      description: '21 nt guide, 3′ NNGRRT PAM. Compact enzyme for AAV delivery.'
    },
    cas12a: {
      key: 'cas12a', name: 'Cas12a', label: 'Cas12a · TTTV', pam: 'TTTV', pamSide: '5',
      guideLen: 20, seedLen: 12, seedSide: '5', cutOffset: 18,
      description: '20 nt guide, 5′ TTTV PAM. Staggered cut; useful for AT-rich targets.'
    }
  };

  /* ------------------------------------------------------------------ */
  /* Small utilities                                                     */
  /* ------------------------------------------------------------------ */

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function round(n, digits) {
    const f = Math.pow(10, digits === undefined ? 1 : digits);
    return Math.round((n + Number.EPSILON) * f) / f;
  }
  function pct(part, total) { return total > 0 ? round((part / total) * 100, 1) : 0; }

  function reverseComplement(seq, rna) {
    const map = rna ? RNA_COMP : DNA_COMP;
    let out = '';
    for (let i = seq.length - 1; i >= 0; i--) out += map[seq[i]] || 'N';
    return out;
  }

  function normalizeSequence(input) {
    if (typeof input !== 'string') input = '';
    const lines = input.replace(/\r/g, '').split('\n').filter((l) => !l.trim().startsWith('>'));
    const raw = lines.join('').toUpperCase().replace(/[\s\d]/g, '');
    if (!raw) {
      return { valid: false, error: 'Enter a DNA or RNA sequence to get started.', raw: '', sequence: '', type: 'DNA', length: 0 };
    }
    const invalid = Array.from(new Set(raw.split('').filter((c) => !'ACGTUN'.includes(c))));
    if (invalid.length) {
      return {
        valid: false,
        error: `Unsupported character${invalid.length > 1 ? 's' : ''}: ${invalid.slice(0, 8).join(' ')}. Use A, C, G, T, U and N.`,
        raw: '', sequence: '', type: 'DNA', length: 0, invalid
      };
    }
    const hasU = raw.includes('U');
    const hasT = raw.includes('T');
    const isRna = hasU && !hasT;
    const sequence = raw.replace(/U/g, 'T');
    return {
      valid: true, raw, sequence, isRna, type: isRna ? 'RNA' : 'DNA', length: sequence.length,
      hadU: hasU, mixedUT: hasU && hasT,
      note: hasU && hasT ? 'Contains both U and T; U was normalized to T for analysis.' : ''
    };
  }

  function countOccurrences(haystack, needle) {
    if (!needle) return 0;
    let count = 0;
    let idx = haystack.indexOf(needle);
    while (idx !== -1) { count++; idx = haystack.indexOf(needle, idx + 1); }
    return count;
  }

  // Number of positions where an oligo could anneal in either orientation.
  function countBindingSites(template, primer) {
    const rc = reverseComplement(primer, false);
    const positions = new Set();
    for (const needle of [primer, rc]) {
      let idx = template.indexOf(needle);
      while (idx !== -1) { positions.add(idx); idx = template.indexOf(needle, idx + 1); }
    }
    return positions.size;
  }

  function countBase(seq, base) {
    let n = 0;
    for (let i = 0; i < seq.length; i++) if (seq[i] === base) n++;
    return n;
  }

  function gcCount(seq) {
    let n = 0;
    for (let i = 0; i < seq.length; i++) { const c = seq[i]; if (c === 'G' || c === 'C') n++; }
    return n;
  }

  function maxRunLength(seq) {
    let best = 0, run = 0, prev = '';
    for (let i = 0; i < seq.length; i++) {
      if (seq[i] === prev) run++; else { run = 1; prev = seq[i]; }
      if (run > best) best = run;
    }
    return best;
  }

  function maxHomopolymer(seq) {
    let best = { base: '', length: 0 }, run = 0, prev = '';
    for (let i = 0; i < seq.length; i++) {
      if (seq[i] === prev) run++; else { run = 1; prev = seq[i]; }
      if (run > best.length) best = { base: prev, length: run };
    }
    return best;
  }

  /* ------------------------------------------------------------------ */
  /* Sequence analysis                                                   */
  /* ------------------------------------------------------------------ */

  /**
   * Nearest-neighbour Tm (SantaLucia 1998, unified parameters).
   * Defaults: 50 mM Na+, 1.5 mM Mg2+, 0.2 mM dNTPs, 0.25 µM total strand
   * concentration, non-self-complementary. Mg2+ is folded into an equivalent
   * monovalent concentration with the von Ahsen approximation.
   */
  function nearestNeighborTm(seq, opts) {
    const o = opts || {};
    const s = String(seq || '').toUpperCase().replace(/U/g, 'T');
    if (s.length < 2 || !/^[ACGT]+$/.test(s)) return null;
    let dH = 0.2, dS = -5.7; // helix initiation
    const first = s[0], last = s[s.length - 1];
    if (first === 'A' || first === 'T') { dH += 2.2; dS += 6.9; }
    if (last === 'A' || last === 'T') { dH += 2.2; dS += 6.9; }
    for (let i = 0; i < s.length - 1; i++) {
      const p = NN[s.slice(i, i + 2)];
      if (!p) return null;
      dH += p[0]; dS += p[1];
    }
    const R = 1.987; // cal / K / mol
    const Ct = o.conc === undefined ? 250e-9 : o.conc;
    const Na = o.na === undefined ? 0.05 : o.na;
    const Mg = o.mg === undefined ? 0.0015 : o.mg;
    const dNTP = o.dntp === undefined ? 0.0002 : o.dntp;
    const eqNa = Na * 1000 + 120 * Math.sqrt(Math.max(0, Mg * 1000 - dNTP * 1000));
    const saltCorrection = 16.6 * Math.log10(eqNa / 1000);
    const tm = (dH * 1000) / (dS + R * Math.log(Ct / 4)) - 273.15 + saltCorrection;
    return Number.isFinite(tm) ? round(tm, 1) : null;
  }

  function translate(seq, frame, strand) {
    let s = String(seq || '').toUpperCase().replace(/U/g, 'T');
    if (strand === '-') s = reverseComplement(s, false);
    let out = '';
    for (let i = frame || 0; i + 3 <= s.length; i += 3) {
      const codon = s.slice(i, i + 3);
      out += CODON_TABLE[codon] || 'X';
    }
    return out;
  }

  function sixFrameTranslation(seq) {
    const norm = normalizeSequence(seq);
    if (!norm.valid) return { valid: false, error: norm.error, frames: [] };
    const s = norm.sequence;
    const frames = [];
    for (const strand of ['+', '-']) {
      const template = strand === '+' ? s : reverseComplement(s, false);
      for (let f = 0; f < 3; f++) {
        frames.push({
          label: `${strand}${f + 1}`,
          strand,
          frame: f + 1,
          protein: translate(template, f),
          ntLength: template.slice(f).length
        });
      }
    }
    return { valid: true, length: s.length, frames };
  }

  function findORFs(seq, minAA) {
    const norm = typeof seq === 'string' && /^[ACGTN]+$/.test(seq) ? { valid: true, sequence: seq } : normalizeSequence(seq);
    if (!norm.valid) return [];
    const s = norm.sequence;
    const len = s.length;
    const minLen = minAA === undefined ? 20 : minAA;
    const orfs = [];
    for (const strand of ['+', '-']) {
      const template = strand === '+' ? s : reverseComplement(s, false);
      for (let f = 0; f < 3; f++) {
        let start = null;
        for (let pos = f; pos + 3 <= template.length; pos += 3) {
          const codon = template.slice(pos, pos + 3);
          if (codon === 'ATG' && start === null) start = pos;
          if (STOP_CODONS.has(codon) && start !== null) {
            const protein = translate(template.slice(start, pos), 0);
            if (protein.length >= minLen) {
              let startCoord, endCoord;
              if (strand === '+') { startCoord = start + 1; endCoord = pos + 3; }
              else { startCoord = len - (pos + 3) + 1; endCoord = len - start; }
              orfs.push({
                id: `${strand}${f + 1}:${startCoord}-${endCoord}`,
                strand,
                frame: strand === '+' ? f + 1 : -(f + 1),
                start: startCoord,
                end: endCoord,
                ntLength: endCoord - startCoord + 1,
                aaLength: protein.length,
                protein,
                startCodon: 'ATG',
                stopCodon: codon
              });
            }
            start = null;
          }
        }
      }
    }
    orfs.sort((a, b) => b.aaLength - a.aaLength || a.start - b.start || (a.strand === '+' ? -1 : 1));
    return orfs;
  }

  function findRestrictionSites(seq, enzymeNames) {
    const norm = normalizeSequence(seq);
    if (!norm.valid) return { valid: false, error: norm.error, sites: [], totalSites: 0 };
    const s = norm.sequence;
    const names = enzymeNames == null ? ENZYMES.map((e) => e.name) : enzymeNames;
    const sites = [];
    for (const name of names) {
      const enz = ENZYME_MAP[name];
      if (!enz) continue;
      const positions = [];
      let idx = s.indexOf(enz.site);
      while (idx !== -1) { positions.push(idx); idx = s.indexOf(enz.site, idx + 1); }
      if (positions.length) {
        sites.push({
          enzyme: name, name, site: enz.site, offset: enz.offset, color: enz.color,
          positions, cuts: positions.map((p) => p + enz.offset)
        });
      }
    }
    const totalSites = sites.reduce((n, x) => n + x.positions.length, 0);
    return { valid: true, sequence: s, length: s.length, sites, totalSites, noSiteEnzymes: names.filter((n) => !sites.some((x) => x.enzyme === n)) };
  }

  function digest(seq, enzymeNames, circular) {
    const found = findRestrictionSites(seq, enzymeNames);
    if (!found.valid) return { valid: false, error: found.error, lanes: [] };
    const s = found.sequence;
    const len = s.length;
    const names = enzymeNames && enzymeNames.length ? enzymeNames : [];

    function lanesForCuts(cuts, label, enzyme) {
      const sorted = Array.from(new Set(cuts.filter((c) => c >= 0 && c <= len))).sort((a, b) => a - b);
      const frags = [];
      if (circular) {
        if (sorted.length === 0) return { name: label, enzyme, cuts: [], fragments: [] };
        for (let i = 0; i < sorted.length; i++) {
          const a = sorted[i];
          const b = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + len;
          frags.push({ size: b - a, start: a, end: b, wrap: i + 1 === sorted.length });
        }
      } else {
        const bounds = [0, ...sorted.filter((c) => c > 0 && c < len), len];
        for (let i = 0; i < bounds.length - 1; i++) {
          if (bounds[i + 1] > bounds[i]) frags.push({ size: bounds[i + 1] - bounds[i], start: bounds[i], end: bounds[i + 1], wrap: false });
        }
      }
      frags.sort((a, b) => b.size - a.size);
      return { name: label, enzyme, cuts: sorted, fragments: frags };
    }

    const lanes = [];
    const perEnzyme = found.sites.map((site) => ({
      name: site.enzyme,
      site: site.site,
      cuts: site.cuts,
      positions: site.positions,
      lane: lanesForCuts(site.cuts, site.enzyme, site.enzyme)
    }));
    for (const item of perEnzyme) lanes.push(item.lane);

    const allCuts = [];
    for (const site of found.sites) allCuts.push(...site.cuts);
    let combined = null;
    if (names.length > 1 && found.sites.length > 0) {
      combined = lanesForCuts(allCuts, 'All selected', 'combined');
    }
    const uniqueCuts = Array.from(new Set(allCuts)).sort((a, b) => a - b);
    return {
      valid: true, sequence: s, length: len, circular: !!circular,
      sites: found.sites, perEnzyme, lanes, combined, combinedCuts: uniqueCuts,
      totalSites: found.totalSites, noSiteEnzymes: found.noSiteEnzymes,
      enzymesWithSites: found.sites.map((x) => x.enzyme)
    };
  }

  function sequenceInsights(analysis) {
    const out = [];
    if (!analysis || !analysis.valid) return out;
    const s = analysis.sequence;
    if (analysis.ambiguous > 0) out.push(`${analysis.ambiguous} ambiguous base${analysis.ambiguous > 1 ? 's' : ''} (N) excluded from GC calculations; confirm the reference sequence before design.`);
    if (analysis.length < 20) out.push('Very short input. GC content is informative, but primer and CRISPR design need a longer template.');
    else if (analysis.gcPercent < 35) out.push(`AT-rich template (${analysis.gcPercent}% GC). Expect lower primer Tm; consider a two-step PCR or additive such as DMSO for difficult regions.`);
    else if (analysis.gcPercent > 65) out.push(`GC-rich template (${analysis.gcPercent}% GC). Watch for secondary structure and consider GC buffer or a dedicated GC polymerase.`);
    else out.push(`Balanced base composition (${analysis.gcPercent}% GC) — within the usual 35–65% window for standard PCR.`);
    if (analysis.longestOrf) {
      out.push(`Longest ORF: ${analysis.longestOrf.aaLength} aa on strand ${analysis.longestOrf.strand}, positions ${analysis.longestOrf.start}–${analysis.longestOrf.end}.`);
    } else {
      out.push('No ORF of at least 20 aa was found on either strand.');
    }
    if (analysis.cdsLike) out.push('Frame +1 begins with ATG and ends in an in-frame stop codon — consistent with a complete coding sequence.');
    const poly = maxHomopolymer(s);
    if (poly.length >= 6) out.push(`Long homopolymer: ${poly.length}× ${poly.base} around position ${analysis.homopolymerStart || '?'}. Such tracts can cause polymerase slippage or synthesis issues.`);
    if (analysis.commonSites && analysis.commonSites.length) {
      out.push(`Common cloning sites present: ${analysis.commonSites.slice(0, 6).join(', ')}${analysis.commonSites.length > 6 ? ' and more' : ''}.`);
    } else {
      out.push('None of the 14 highlighted cloning enzymes cut this sequence.');
    }
    return out;
  }

  function analyzeSequence(input) {
    const norm = normalizeSequence(input);
    if (!norm.valid) return { valid: false, error: norm.error };
    const s = norm.sequence;
    const len = s.length;
    const counts = {
      A: countBase(s, 'A'), T: countBase(s, 'T'), G: countBase(s, 'G'), C: countBase(s, 'C'), N: countBase(s, 'N')
    };
    const unambiguous = counts.A + counts.T + counts.G + counts.C;
    const gcPercent = pct(counts.G + counts.C, unambiguous);
    const atPercent = pct(counts.A + counts.T, unambiguous);
    const orfs = findORFs(s, 20);
    const longestOrf = orfs.length ? orfs[0] : null;
    const isRna = norm.isRna;
    const mwKda = round((isRna ? 340 : 650) * len / 1000, 1);
    const tm = len >= 8 && len <= 60 && counts.N === 0 ? nearestNeighborTm(s) : null;
    const commonFound = findRestrictionSites(s, DEFAULT_ENZYMES);
    const poly = maxHomopolymer(s);
    let homopolymerStart = 0;
    if (poly.length >= 6) {
      for (let i = 0; i + poly.length <= s.length; i++) { if (s.slice(i, i + poly.length) === poly.base.repeat(poly.length)) { homopolymerStart = i + 1; break; } }
    }
    // GC-skew / AT-skew for the whole sequence
    const gcSkew = (counts.G + counts.C) > 0 ? round((counts.G - counts.C) / (counts.G + counts.C), 3) : 0;
    const atSkew = (counts.A + counts.T) > 0 ? round((counts.A - counts.T) / (counts.A + counts.T), 3) : 0;
    // Sliding-window GC plot, sampled for display
    const window = Math.max(10, Math.min(50, Math.round(len / 12) || 10));
    const gcPlot = [];
    if (len >= 10) {
      const step = Math.max(1, Math.floor((len - window) / 80) || 1);
      let lastP = -1;
      for (let i = 0; i + window <= len; i += step) {
        const sub = s.slice(i, i + window);
        const gc = gcCount(sub) / window * 100;
        gcPlot.push({ pos: i + 1, gc: round(gc, 1) });
        lastP = i;
      }
      if (lastP !== len - window) {
        const sub = s.slice(len - window);
        gcPlot.push({ pos: len - window + 1, gc: round(gcCount(sub) / window * 100, 1) });
      }
    }
    const ambiguous = counts.N;
    const cdsLike = s.startsWith('ATG') && (() => {
      if (len % 3 !== 0) return false;
      const last = s.slice(-3);
      if (!STOP_CODONS.has(last)) return false;
      const internal = translate(s.slice(0, -3), 0);
      return !internal.includes('*');
    })();
    const analysis = {
      valid: true, sequence: s, raw: norm.raw, type: norm.type, isRna, length: len, counts, ambiguous,
      gcPercent, atPercent, gcSkew, atSkew, orfs, orfCount: orfs.length, longestOrf,
      mwKda, mwLabel: isRna ? 'ssRNA · approximate' : 'dsDNA · Na⁺ salt',
      tm, tmNote: tm !== null ? 'NN, 50 mM Na⁺ · 0.25 µM' : len > 60 ? 'Shown for primers ≤ 60 nt' : len < 8 ? 'Short oligo' : 'Contains N',
      commonFound: commonFound.sites,
      commonSites: commonFound.sites.map((x) => `${x.enzyme} (${x.positions.length})`),
      gcPlot, gcWindow: window, polyRun: poly, homopolymerStart, cdsLike,
      note: norm.note
    };
    analysis.insights = sequenceInsights(analysis);
    analysis.reverseComplement = reverseComplement(norm.raw, isRna);
    return analysis;
  }

  /* ------------------------------------------------------------------ */
  /* Primer design                                                       */
  /* ------------------------------------------------------------------ */

  function maxHairpinStem(primer) {
    const n = primer.length;
    let best = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 4; j < n; j++) {
        // Left arm starts at i, right arm starts at j, hairpin loop is at least 3 nt.
        const maxK = Math.min(j - i - 3, n - j);
        for (let k = maxK; k > best && k >= 4; k--) {
          let ok = true;
          for (let t = 0; t < k; t++) {
            if (DNA_COMP[primer[i + t]] !== primer[j + k - 1 - t]) { ok = false; break; }
          }
          if (ok) { best = k; break; }
        }
      }
    }
    return best;
  }

  // Longest antiparallel complementary run between a and b. Optionally require that
  // the run touches the 3' end of either oligo.
  function maxDimerRun(a, b, requireThreePrime) {
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        let k = 0;
        while (i + k < a.length && j - k >= 0 && DNA_COMP[a[i + k]] === b[j - k]) {
          k++;
          if (!requireThreePrime || i + k === a.length || j - k + 1 === b.length - 1) {
            if (k > best) best = k;
          }
        }
      }
    }
    return best;
  }

  function analyzePrimer(primer, opts) {
    const o = opts || {};
    const p = String(primer || '').toUpperCase().replace(/U/g, 'T');
    if (!p || !/^[ACGT]+$/.test(p)) return { valid: false, error: 'Primer must contain only A, C, G and T.' };
    const gc = pct(gcCount(p), p.length);
    const tm = nearestNeighborTm(p, { conc: o.conc, na: o.na });
    const last = p.slice(-1);
    const last5 = p.slice(-5);
    const last5Gc = gcCount(last5);
    const hp = maxHairpinStem(p);
    const sd = maxDimerRun(p, p, false);
    const sd3 = maxDimerRun(p, p, true);
    return {
      valid: true, sequence: p, length: p.length, gc, tm, maxRun: maxRunLength(p),
      hairpin: hp, selfDimer: sd, selfDimer3: sd3,
      gcClamp: (last === 'G' || last === 'C') ? 1 : 0, last5Gc,
      bindingSites: 0
    };
  }

  function primerScore(p, params) {
    let score = 100;
    const gcLow = Math.max(0, params.minGc - p.gc);
    const gcHigh = Math.max(0, p.gc - params.maxGc);
    score -= (gcLow + gcHigh) * 1.9;
    score -= Math.abs(p.gc - 50) * 0.35;
    score -= Math.max(0, Math.abs(p.tm - params.targetTm) - 1) * 3.0;
    if (p.length > 22) score -= (p.length - 22) * 2;
    if (p.length < 18) score -= (18 - p.length) * 2;
    if (p.gcClamp) score += 2; else score -= 4;
    if (p.last5Gc === 0 || p.last5Gc === 5) score -= 4; else if (p.last5Gc >= 2 && p.last5Gc <= 3) score += 1;
    if (p.maxRun >= 4) score -= (p.maxRun - 3) * 8;
    if (p.hairpin >= 4) score -= (p.hairpin - 3) * 7;
    if (p.selfDimer3 >= 4) score -= (p.selfDimer3 - 3) * 8;
    if (p.selfDimer >= 7) score -= (p.selfDimer - 6) * 3;
    if (p.bindingSites > 1) score -= (p.bindingSites - 1) * 6;
    return clamp(Math.round(score), 0, 100);
  }

  function ratingFor(score) {
    if (score >= 86) return 'Excellent';
    if (score >= 72) return 'Good';
    if (score >= 58) return 'Fair';
    return 'Weak';
  }

  function designPrimers(input, opts) {
    const norm = normalizeSequence(input);
    if (!norm.valid) return { valid: false, error: norm.error };
    const s = norm.sequence;
    const len = s.length;
    const o = opts || {};
    const params = {
      minLen: clamp(Number(o.minLen) || 18, 15, 35),
      maxLen: clamp(Number(o.maxLen) || 25, 15, 40),
      targetTm: clamp(Number(o.targetTm) || 60, 40, 80),
      maxTmDiff: clamp(Number(o.maxTmDiff) || 2, 0.5, 10),
      minGc: clamp(Number(o.minGc) || 40, 10, 90),
      maxGc: clamp(Number(o.maxGc) || 60, 10, 90),
      minProduct: clamp(Number(o.minProduct) || 70, 40, 20000),
      maxProduct: clamp(Number(o.maxProduct) || 1500, 50, 30000)
    };
    if (params.maxGc <= params.minGc) params.maxGc = Math.min(95, params.minGc + 5);
    if (params.maxLen < params.minLen) params.maxLen = params.minLen;
    let start = o.start === undefined || o.start === null || o.start === '' ? 1 : Number(o.start);
    let end = o.end === undefined || o.end === null || o.end === '' ? Math.min(len, 1000) : Number(o.end);
    start = clamp(Math.round(start) || 1, 1, len);
    end = clamp(Math.round(end) || len, 1, len);
    if (end < start) [start, end] = [end, start];
    const span = end - start + 1;

    if (len < params.minProduct) return { valid: false, error: `Template is ${len} bp. Primer design needs at least ${params.minProduct} bp.`, params, start, end };
    if (span < params.minProduct) return { valid: false, error: `Target region is ${span} bp; increase it to at least ${params.minProduct} bp (or lower the minimum product size).`, params, start, end };
    if (span > params.maxProduct) return { valid: false, error: `Target region is ${span} bp; narrow it to ${params.maxProduct} bp or less.`, params, start, end };

    const targetStart0 = start - 1;
    const targetEnd0 = end; // exclusive
    const maxOffset = 5;

    function gather(relaxed) {
      const gcMin = Math.max(15, params.minGc - (relaxed ? 10 : 0));
      const gcMax = Math.min(85, params.maxGc + (relaxed ? 10 : 0));
      const tmMin = params.targetTm - (relaxed ? 10 : 5);
      const tmMax = params.targetTm + (relaxed ? 10 : 5);
      const fwd = new Map();
      const rev = new Map();
      for (let off = -maxOffset; off <= maxOffset; off++) {
        const fStart = targetStart0 + off;
        const rEnd = targetEnd0 + off;
        if (fStart < 0 || rEnd > len) continue;
        for (let pLen = params.minLen; pLen <= params.maxLen; pLen++) {
          const fEnd = fStart + pLen;
          const rStart = rEnd - pLen;
          if (fEnd > len || rStart < 0) continue;
          // Forward candidate
          {
            const seq = s.slice(fStart, fEnd);
            const p = analyzePrimer(seq);
            if (p.gc >= gcMin && p.gc <= gcMax && p.tm >= tmMin && p.tm <= tmMax) {
              p.bindingSites = countBindingSites(s, seq);
              p.start = fStart + 1; p.end = fEnd; p.offset = off;
              p.score = primerScore(p, params);
              const key = `${seq}|${fStart}`;
              if (!fwd.has(key)) fwd.set(key, p);
            }
          }
          // Reverse candidate (reported 5'->3' as ordered)
          {
            const binding = s.slice(rStart, rEnd);
            const seq = reverseComplement(binding, false);
            const p = analyzePrimer(seq);
            if (p.gc >= gcMin && p.gc <= gcMax && p.tm >= tmMin && p.tm <= tmMax) {
              p.bindingSites = countBindingSites(s, seq);
              p.start = rStart + 1; p.end = rEnd; p.offset = off;
              p.score = primerScore(p, params);
              const key = `${seq}|${rEnd}`;
              if (!rev.has(key)) rev.set(key, p);
            }
          }
        }
      }
      // Keep the best individual candidates; top N forward and reverse.
      const topF = Array.from(fwd.values()).sort((a, b) => b.score - a.score || a.start - b.start).slice(0, 18);
      const topR = Array.from(rev.values()).sort((a, b) => b.score - a.score || b.start - a.start).slice(0, 18);
      const pairs = [];
      for (const f of topF) {
        for (const r of topR) {
          const productSize = r.end - f.start + 1;
          if (productSize < params.minProduct || productSize > params.maxProduct) continue;
          if (productSize < f.length + r.length + 6) continue;
          const tmDiff = round(Math.abs(f.tm - r.tm), 1);
          if (tmDiff > params.maxTmDiff + (relaxed ? 2 : 0)) continue;
          const pairDimer = maxDimerRun(f.sequence, r.sequence, false);
          const pairDimer3 = maxDimerRun(f.sequence, r.sequence, true);
          let score = (f.score + r.score) / 2;
          score -= Math.max(0, tmDiff - params.maxTmDiff) * 14;
          score -= Math.max(0, tmDiff - 0.8) * 2.5;
          if (pairDimer3 >= 4) score -= (pairDimer3 - 3) * 7;
          if (pairDimer >= 8) score -= (pairDimer - 7) * 2;
          if (f.score < 55) score -= (55 - f.score) * 0.5;
          if (r.score < 55) score -= (55 - r.score) * 0.5;
          score = clamp(Math.round(score), 0, 100);
          const warnings = [];
          const checkWarnings = (p, label) => {
            if (p.gc < params.minGc || p.gc > params.maxGc) warnings.push(`${label}: GC ${p.gc}% is outside ${params.minGc}–${params.maxGc}%.`);
            if (Math.abs(p.tm - params.targetTm) > 3) warnings.push(`${label}: Tm ${p.tm} °C deviates from the ${params.targetTm} °C target.`);
            if (p.hairpin >= 4) warnings.push(`${label}: possible hairpin (${p.hairpin} bp stem).`);
            if (p.selfDimer3 >= 4) warnings.push(`${label}: possible 3′ self-dimer (${p.selfDimer3} bp).`);
            if (p.bindingSites > 1) warnings.push(`${label}: matches ${p.bindingSites} sites in this template.`);
            if (p.maxRun >= 4) warnings.push(`${label}: homopolymer run of ${p.maxRun}.`);
          };
          checkWarnings(f, 'Forward');
          checkWarnings(r, 'Reverse');
          if (pairDimer3 >= 4) warnings.push(`Pair: possible 3′ cross-dimer (${pairDimer3} bp).`);
          if (pairDimer >= 8) warnings.push(`Pair: possible cross-dimer (${pairDimer} bp).`);
          if (productSize > 900) warnings.push('Product > 900 bp: consider a proofreading polymerase and extension time ≥ 1 min/kb.');
          pairs.push({
            id: `${f.start}-${r.end}-${f.length}${r.length}`,
            forward: { ...f }, reverse: { ...r },
            productSize, ampliconStart: f.start, ampliconEnd: r.end,
            tmDiff, pairDimer, pairDimer3, score, rating: ratingFor(score), warnings,
            relaxed: !!relaxed
          });
        }
      }
      pairs.sort((a, b) => b.score - a.score || Math.abs(a.tmDiff) - Math.abs(b.tmDiff) || a.productSize - b.productSize);
      // Deduplicate nearly identical primer pairs (same sequences).
      const seen = new Set();
      const unique = [];
      for (const p of pairs) {
        const key = `${p.forward.sequence}|${p.reverse.sequence}`;
        if (seen.has(key)) continue;
        seen.add(key); unique.push(p);
        if (unique.length >= 5) break;
      }
      return { pairs: unique, totalCandidates: fwd.size + rev.size };
    }

    let result = gather(false);
    let relaxed = false;
    if (result.pairs.length === 0) { result = gather(true); relaxed = result.pairs.length > 0; }
    if (result.pairs.length === 0) {
      return {
        valid: false,
        error: `No primer pair passed even relaxed constraints for ${start}–${end}. Try a slightly different target region, a wider GC/Tm range, or different primer lengths.`,
        params, start, end
      };
    }
    const pairs = result.pairs;
    const notes = [];
    if (relaxed) notes.push('No pair met every strict constraint; showing the best candidates with relaxed GC/Tm tolerances. Review warnings carefully.');
    if (span > 900) notes.push('Long amplicon: a proofreading polymerase and longer extension time are recommended.');
    return {
      valid: true, pairs, params, start, end, relaxed, notes,
      best: pairs[0], totalCandidates: result.totalCandidates,
      methodology: 'SantaLucia nearest-neighbour Tm (50 mM Na⁺, 0.25 µM), heuristic hairpin/dimer checks, and template-match counting. Verify specificity genome-wide before ordering.'
    };
  }

  /* ------------------------------------------------------------------ */
  /* CRISPR guide finding                                               */
  /* ------------------------------------------------------------------ */

  const IUPAC = { A: 'A', C: 'C', G: 'G', T: 'T', R: 'AG', Y: 'CT', S: 'GC', W: 'AT', K: 'GT', M: 'AC', B: 'CGT', D: 'AGT', H: 'ACT', V: 'ACG', N: 'ACGT' };

  function matchAt(seq, idx, pattern) {
    if (idx < 0 || idx + pattern.length > seq.length) return false;
    for (let i = 0; i < pattern.length; i++) {
      const allowed = IUPAC[pattern[i]];
      if (!allowed || !allowed.includes(seq[idx + i])) return false;
    }
    return true;
  }

  function guideSeed(g, cas) {
    return cas.seedSide === '5' ? g.slice(0, cas.seedLen) : g.slice(-cas.seedLen);
  }

  function guideScore(g) {
    let score = 100;
    const gc = g.gc;
    score -= Math.abs(gc - 50) * 1.5;
    if (gc < 35) score -= (35 - gc) * 1.8;
    if (gc > 65) score -= (gc - 65) * 1.8;
    const run = maxRunLength(g.guide);
    if (run >= 5) score -= 22; else if (run >= 4) score -= 8;
    if (/TTTT/.test(g.guide)) score -= 12;
    if (g.seedGc > 75 || g.seedGc < 25) score -= 7;
    score -= Math.min(24, g.seedMatches * 8);
    if (g.guide[0] === 'G') score += 2;
    return clamp(Math.round(score), 0, 100);
  }

  function guideWarnings(g) {
    const out = [];
    if (g.gc < 40 || g.gc > 60) out.push(`GC ${g.gc}% outside the 40–60% window`);
    if (/TTTT/.test(g.guide)) out.push('TTTT tract — possible Pol III termination signal');
    if (maxRunLength(g.guide) >= 5) out.push('Homopolymer run ≥ 5 nt');
    if (g.seedGc > 75 || g.seedGc < 25) out.push('PAM-proximal seed is GC-extreme');
    if (g.seedMatches > 0) out.push(`Seed occurs at ${g.seedMatches} other PAM-adjacent site${g.seedMatches > 1 ? 's' : ''} in this input`);
    return out;
  }

  function findGuides(input, casKey, opts) {
    const norm = normalizeSequence(input);
    if (!norm.valid) return { valid: false, error: norm.error, guides: [] };
    const cas = CAS_SYSTEMS[casKey] || CAS_SYSTEMS.spcas9;
    const s = norm.sequence;
    const len = s.length;
    const o = opts || {};
    const all = [];
    for (const strand of ['+', '-']) {
      const t = strand === '+' ? s : reverseComplement(s, false);
      const siteLen = cas.guideLen + cas.pam.length;
      if (t.length < siteLen) continue;
      for (let i = 0; i + siteLen <= t.length; i++) {
        let guide, pam, guideStart0, pamStart0;
        if (cas.pamSide === '3') {
          guideStart0 = i; pamStart0 = i + cas.guideLen;
          guide = t.slice(guideStart0, guideStart0 + cas.guideLen);
          pam = t.slice(pamStart0, pamStart0 + cas.pam.length);
          if (!matchAt(t, pamStart0, cas.pam)) continue;
        } else {
          pamStart0 = i; guideStart0 = i + cas.pam.length;
          guide = t.slice(guideStart0, guideStart0 + cas.guideLen);
          pam = t.slice(pamStart0, pamStart0 + cas.pam.length);
          if (!matchAt(t, i, cas.pam)) continue;
        }
        if (!/^[ACGT]+$/.test(guide) || !/^[ACGT]+$/.test(pam)) continue;
        const gc = pct(gcCount(guide), guide.length);
        const seed = guideSeed(guide, cas);
        const seedGc = pct(gcCount(seed), seed.length);
        let start, end, pamStart, pamEnd, cutSite;
        if (strand === '+') {
          start = guideStart0 + 1; end = guideStart0 + cas.guideLen;
          pamStart = pamStart0 + 1; pamEnd = pamStart0 + cas.pam.length;
          const cutBoundary = cas.pamSide === '3' ? guideStart0 + cas.guideLen - cas.cutOffset : guideStart0 + cas.cutOffset;
          cutSite = cutBoundary + 1;
        } else {
          start = len - guideStart0 - cas.guideLen + 1; end = len - guideStart0;
          pamStart = len - pamStart0 - cas.pam.length + 1; pamEnd = len - pamStart0;
          const cutBoundaryS = cas.pamSide === '3' ? guideStart0 + cas.guideLen - cas.cutOffset : guideStart0 + cas.cutOffset;
          cutSite = len - cutBoundaryS + 1;
        }
        const pamPlus = s.slice(pamStart - 1, pamStart - 1 + cas.pam.length);
        all.push({
          id: `${strand}:${start}:${guide}`,
          guide, pam, pamPlus, strand, start, end, pamStart, pamEnd, cutSite,
          gc, seed, seedGc, maxRun: maxRunLength(guide), seedMatches: 0, score: 0, rating: 'Low', warnings: []
        });
      }
    }
    // In-sequence seed multiplicity as a transparent off-target proxy.
    const seedCounts = new Map();
    for (const g of all) {
      const key = guideSeed(g.guide, cas);
      seedCounts.set(key, (seedCounts.get(key) || 0) + 1);
    }
    for (const g of all) {
      g.seedMatches = Math.max(0, (seedCounts.get(guideSeed(g.guide, cas)) || 1) - 1);
      g.score = guideScore(g);
      g.rating = g.score >= 85 ? 'High' : g.score >= 70 ? 'Good' : g.score >= 55 ? 'Moderate' : 'Low';
      g.warnings = guideWarnings(g);
    }
    all.sort((a, b) => b.score - a.score || a.seedMatches - b.seedMatches || a.start - b.start);
    const filtered = o.highQualityOnly ? all.filter((g) => g.score >= 70) : all;
    return {
      valid: true, cas: cas.key, casInfo: cas, length: len,
      guides: filtered, all, totalSites: all.length,
      highQualityCount: all.filter((g) => g.score >= 70).length,
      note: 'Heuristic ranking only — not a validated cleavage-efficacy prediction. Off-target counts reflect only the supplied sequence; check genome-wide with a tool such as CRISPOR before use.'
    };
  }

  /* ------------------------------------------------------------------ */
  /* Protein analysis                                                   */
  /* ------------------------------------------------------------------ */

  const AA_MASS = {
    A: 71.0788, R: 156.1875, N: 114.1038, D: 115.0886, C: 103.1388, E: 129.1155, Q: 128.1307, G: 57.0519,
    H: 137.1411, I: 113.1594, L: 113.1594, K: 128.1741, M: 131.1926, F: 147.1766, P: 97.1167, S: 87.0782,
    T: 101.1051, W: 186.2132, Y: 163.176, V: 99.1326, X: 110.0
  };
  const KD = {
    A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5,
    L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2, X: 0
  };
  const PKA = { Nterm: 8.6, Cterm: 3.6, D: 3.9, E: 4.1, C: 8.5, Y: 10.1, H: 6.5, K: 10.8, R: 12.5 };
  const AA_NAMES = {
    A: 'Alanine', R: 'Arginine', N: 'Asparagine', D: 'Aspartate', C: 'Cysteine', E: 'Glutamate', Q: 'Glutamine',
    G: 'Glycine', H: 'Histidine', I: 'Isoleucine', L: 'Leucine', K: 'Lysine', M: 'Methionine', F: 'Phenylalanine',
    P: 'Proline', S: 'Serine', T: 'Threonine', W: 'Tryptophan', Y: 'Tyrosine', V: 'Valine', X: 'Unknown'
  };
  const AA_CLASS = {
    A: 'hydrophobic', V: 'hydrophobic', I: 'hydrophobic', L: 'hydrophobic', M: 'hydrophobic', F: 'hydrophobic', W: 'aromatic', Y: 'aromatic',
    D: 'acidic', E: 'acidic', K: 'basic', R: 'basic', H: 'basic', S: 'polar', T: 'polar', N: 'polar', Q: 'polar', C: 'polar',
    G: 'special', P: 'special', X: 'special'
  };

  function normalizeProtein(input) {
    if (typeof input !== 'string') input = '';
    const lines = input.replace(/\r/g, '').split('\n').filter((l) => !l.trim().startsWith('>'));
    let raw = lines.join('').toUpperCase().replace(/[\s\d]/g, '');
    if (!raw) return { valid: false, error: 'Enter a protein sequence (single-letter amino acid code).' };
    raw = raw.replace(/\*+$/, '');
    if (raw.includes('*')) {
      const internal = raw.indexOf('*');
      return { valid: false, error: `Internal stop codon (*) at residue ${internal + 1}. Provide a single continuous polypeptide.` };
    }
    const invalid = Array.from(new Set(raw.split('').filter((c) => !'ACDEFGHIKLMNPQRSTVWYX'.includes(c))));
    if (invalid.length) return { valid: false, error: `Unsupported character${invalid.length > 1 ? 's' : ''}: ${invalid.slice(0, 8).join(' ')}. Use the 20 standard amino acids (plus X for unknown).` };
    return { valid: true, sequence: raw, length: raw.length };
  }

  function netChargeAt(pH, counts, length) {
    const posFrac = (pKa) => 1 / (1 + Math.pow(10, pH - pKa));
    const negFrac = (pKa) => 1 / (1 + Math.pow(10, pKa - pH));
    let pos = posFrac(PKA.Nterm);
    pos += counts.K * posFrac(PKA.K) + counts.R * posFrac(PKA.R) + counts.H * posFrac(PKA.H);
    let neg = negFrac(PKA.Cterm);
    neg += counts.D * negFrac(PKA.D) + counts.E * negFrac(PKA.E) + counts.C * negFrac(PKA.C) + counts.Y * negFrac(PKA.Y);
    // Unknown residues are ignored; terminal charges are present only for non-empty chains.
    return length > 0 ? pos - neg : 0;
  }

  function analyzeProtein(input) {
    const norm = normalizeProtein(input);
    if (!norm.valid) return { valid: false, error: norm.error };
    const s = norm.sequence;
    const length = s.length;
    const counts = {};
    for (const aa of 'ACDEFGHIKLMNPQRSTVWYX') counts[aa] = 0;
    for (const c of s) counts[c] = (counts[c] || 0) + 1;
    let mass = 18.01528; // H2O
    for (const c of s) mass += AA_MASS[c] || 110;
    const mwDa = mass;
    const mwKda = round(mwDa / 1000, 2);
    const pI = computePIImpl(counts, length);
    const charge7 = round(netChargeAt(7.4, counts, length), 1);
    let kdSum = 0;
    const hydropathy = [];
    for (let i = 0; i < length; i++) {
      const v = KD[s[i]] === undefined ? 0 : KD[s[i]];
      kdSum += v;
      // window of 9 centered on i, clamped at ends (mean of available residues)
      let sum = 0, n = 0;
      for (let j = Math.max(0, i - 4); j <= Math.min(length - 1, i + 4); j++) { sum += KD[s[j]] || 0; n++; }
      hydropathy.push({ pos: i + 1, residue: s[i], value: round(sum / n, 2) });
    }
    const gravy = round(kdSum / length, 2);
    // Hydrophobic segments: window 19 mean > 1.6, merged.
    const hydroSegments = [];
    if (length >= 19) {
      const hits = [];
      for (let i = 0; i + 19 <= length; i++) {
        let sum = 0;
        for (let j = i; j < i + 19; j++) sum += KD[s[j]] || 0;
        if (sum / 19 > 1.6) hits.push([i + 1, i + 19]);
      }
      for (const [a, b] of hits) {
        const last = hydroSegments[hydroSegments.length - 1];
        if (last && a <= last.end + 1) last.end = Math.max(last.end, b); else hydroSegments.push({ start: a, end: b });
      }
    }
    const trp = counts.W, tyr = counts.Y, cys = counts.C;
    const extReduced = trp * 5500 + tyr * 1490;
    const extOxidized = extReduced + Math.floor(cys / 2) * 125;
    const aliphatic = round((counts.A + 2.9 * counts.V + 3.9 * (counts.I + counts.L)) / length * 100, 1);
    const aromaticity = round((counts.F + counts.W + counts.Y) / length * 100, 1);
    const composition = 'ACDEFGHIKLMNPQRSTVWY'.split('').map((aa) => ({
      aa, name: AA_NAMES[aa], count: counts[aa], percent: pct(counts[aa], length), class: AA_CLASS[aa]
    }));
    const charged = counts.D + counts.E + counts.K + counts.R + counts.H;
    const polar = counts.S + counts.T + counts.N + counts.Q + counts.C;
    const hydrophobic = counts.A + counts.V + counts.I + counts.L + counts.M + counts.F + counts.W + counts.Y;
    return {
      valid: true, sequence: s, length, counts, mwDa: Math.round(mwDa), mwKda, pI, netCharge7_4: charge7,
      gravy, hydropathy, hydroSegments, extinctionReduced: extReduced, extinctionOxidized: extOxidized,
      cys, trp, tyr, aliphaticIndex: aliphatic, aromaticity, composition,
      classes: { acidic: counts.D + counts.E, basic: counts.K + counts.R + counts.H, polar, hydrophobic, special: counts.G + counts.P, charged, aromatic: counts.F + counts.W + counts.Y, sulfur: counts.C + counts.M },
      nTerm: AA_NAMES[s[0]] + ' (' + s[0] + ')', cTerm: AA_NAMES[s[length - 1]] + ' (' + s[length - 1] + ')',
      unknown: counts.X,
      notes: [
        'Theoretical pI assumes reduced cysteines and standard pKa values (EMBOSS). Disulfide bonding can shift the true value.',
        'Extinction coefficient at 280 nm: reduced = 5,500·Trp + 1,490·Tyr; oxidized adds 125 per cystine.',
        'Hydropathy uses Kyte–Doolittle values. Hydrophobic segments are a heuristic, not a transmembrane prediction.'
      ]
    };
  }

  function computePIImpl(counts, length) {
    let low = 0, high = 14;
    for (let i = 0; i < 80; i++) {
      const mid = (low + high) / 2;
      if (netChargeAt(mid, counts, length) > 0) low = mid; else high = mid;
    }
    return round((low + high) / 2, 2);
  }

  /* ------------------------------------------------------------------ */
  /* Sample data                                                         */
  /* ------------------------------------------------------------------ */

  const SAMPLES = {
    dna: [
      {
        id: 'egfp',
        name: 'EGFP coding sequence',
        short: 'EGFP CDS',
        description: 'Fluorescent reporter · complete CDS',
        sequence: 'ATGGTGAGCAAGGGCGAGGAGCTGTTCACCGGGGTGGTGCCCATCCTGGTCGAGCTGGACGGCGACGTAAACGGCCACAAGTTCAGCGTGTCCGGCGAGGGCGAGGGCGATGCCACCTACGGCAAGCTGACCCTGAAGTTCATCTGCACCACCGGCAAGCTGCCCGTGCCCTGGCCCACCCTCGTGACCACCCTGACCTACGGCGTGCAGTGCTTCAGCCGCTACCCCGACCACATGAAGCAGCACGACTTCTTCAAGTCCGCCATGCCCGAAGGCTACGTCCAGGAGCGCACCATCTTCTTCAAGGACGACGGCAACTACAAGACCCGCGCCGAGGTGAAGTTCGAGGGCGACACCCTGGTGAACCGCATCGAGCTGAAGGGCATCGACTTCAAGGAGGACGGCAACATCCTGGGGCACAAGCTGGAGTACAACTACAACAGCCACAACGTCTATATCATGGCCGACAAGCAGAAGAACGGCATCAAGGTGAACTTCAAGATCCGCCACAACATCGAGGACGGCAGCGTGCAGCTCGCCGACCACTACCAGCAGAACACCCCCATCGGCGACGGCCCCGTGCTGCTGCCCGACAACCACTACCTGAGCACCCAGTCCGCCCTGAGCAAAGACCCCAACGAGAAGCGCGATCACATGGTCCTGCTGGAGTTCGTGACCGCCGCCGGGATCACTCTCGGCATGGACGAGCTGTACAAGTAA'
      },
      {
        id: 'pet28a',
        name: 'pET-28a MCS cassette',
        short: 'pET-28a MCS',
        description: 'T7 expression cassette · multi-cloning site',
        sequence: 'TAATACGACTCACTATAGGGAGACCACAACGGTTTCCCTCTAGAAATAATTTTGTTTAACTTTAAGAAGGAGATATACCATGGGCAGCAGCCATCATCATCATCATCACAGCAGCGGCCTGGTGCCGCGCGGCAGCCATATGGCTAGCATGACTGGTGGACAGCAAATGGGTACCGGATCCGAATTCGAGCTCCGTCGACAAGCTTGCGGCCGCACTCGAGCACCACCACCACCACCACTGA'
      },
      {
        id: 'insulin',
        name: 'Human preproinsulin CDS',
        short: 'Preproinsulin CDS',
        description: '333 bp · hormone precursor',
        sequence: 'ATGGCCCTGTGGATGCGCCTCCTGCCCCTGCTGGCGCTGCTGGCCCTCTGGGGACCTGACCCAGCCGCAGCCTTTGTGAACCAACACCTGTGCGGCTCACACCTGGTGGAAGCTCTCTACCTAGTGTGCGGGGAACGAGGCTTCTTCTACACACCCAAGACCCGCCGGGAGGCAGAGGACCTGCAGGTGGGGCAGGTGGAGCTGGGCGGGGGCCCTGGTGCAGGCAGCCTGCAGCCCTTGGCCCTGGAGGGGTCCCTGCAGAAGCGTGGCATTGTGGAACAATGCTGTACCAGCATCTGCTCCCTCTACCAGCTGGAGAACTACTGCAACTAG'
      },
      {
        id: 'oligo30',
        name: 'Synthetic 32-mer oligo',
        short: 'Synthetic oligo',
        description: 'Short oligo · Tm and GC demo',
        sequence: 'GCGCATGGCTAGCGAATTCGGATCCGCTCGAG'
      }
    ],
    proteins: [
      {
        id: 'egfp',
        name: 'EGFP',
        short: 'EGFP',
        description: '239 aa · fluorescent reporter',
        sequence: 'MVSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTTGKLPVPWPTLVTTLTYGVQCFSRYPDHMKQHDFFKSAMPEGYVQERTIFFKDDGNYKTRAEVKFEGDTLVNRIELKGIDFKEDGNILGHKLEYNYNSHNVYIMADKQKNGIKVNFKIRHNIEDGSVQLADHYQQNTPIGDGPVLLPDNHYLSTQSALSKDPNEKRDHMVLLEFVTAAGITLGMDELYK'
      },
      {
        id: 'insulin',
        name: 'Human insulin precursor',
        short: 'Insulin precursor',
        description: '110 aa · preproinsulin',
        sequence: 'MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKTRREAEDLQVGQVELGGGPGAGSLQPLALEGSLQKRGIVEQCCTSICSLYQLENYCN'
      },
      {
        id: 'lysozyme',
        name: 'Hen egg-white lysozyme',
        short: 'Lysozyme',
        description: '129 aa · antibacterial enzyme',
        sequence: 'KVFGRCELAAAMKRHGLDNYRGYSLGNWVCAAKFESNFNTQATNRNTDGSTDYGILQINSRWWCNDGRTPGSRNLCNIPCSALLSSDITASVNCAKKIVSDGNGMNAWVAWRNRCKGTDVQAWIRGCRL'
      }
    ]
  };

  /* ------------------------------------------------------------------ */
  /* Exports                                                             */
  /* ------------------------------------------------------------------ */

  return {
    DNA_COMP, RNA_COMP, STOP_CODONS, CODON_TABLE, NN, ENZYMES, ENZYME_MAP, DEFAULT_ENZYMES,
    CAS_SYSTEMS, IUPAC, AA_MASS, KD, AA_NAMES, AA_CLASS, SAMPLES,
    reverseComplement, normalizeSequence, nearestNeighborTm, translate, sixFrameTranslation,
    findORFs, findRestrictionSites, digest, analyzeSequence, analyzePrimer, designPrimers,
    findGuides, normalizeProtein, analyzeProtein, netChargeAt, computePIImpl,
    countOccurrences, gcCount, maxRunLength, maxHomopolymer, matchAt, guideSeed,
    version: '1.0.0'
  };
});
