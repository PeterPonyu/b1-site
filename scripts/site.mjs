/** What this site may contain. Used by check.mjs before publishing and by the browser tests. */
export const base = '/b1-site/';
export const repository = 'https://github.com/PeterPonyu/b1-site';
export const archive = 'https://doi.org/10.5281/zenodo.22712138';

/** Every address outside this site that a page may link to. */
export const links = ['https://peterponyu.github.io/', repository, `${repository}/tree/site-2026-12`, archive, 'https://doi.org/10.1038/s41594-026-01797-5'];

/** Old addresses and the section that has taken their place. */
export const forwards = { 'results/': 'right', 'methods/': 'study', 'evidence/': 'sure', 'claims/': 'study' };

/** Every number in the text. The study is not published, so none of them is a result; a new one has to be added here on purpose. */
export const numbers = [
  '0', '2', '4', '6', '3.10', // the axis, the start and the scale bar of the drawing, in ångström
  '1.5', '1', '7', '16', // a carbon-carbon bond, DockQ from 0 to 1, vitamin B7 and its 16 heavy atoms
  '2026.10.02', '2026', '4.0', // version and licence of the archive
];

/** Words that would announce a result or a submission. */
export const words = /unpublished results|未发表|\bSOTA\b|AUROC|under review|submitted to|manuscript under|cite this manuscript|biorxiv|bibtex/i;
