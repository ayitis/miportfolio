import { galleryPause } from './portfolio-controls.js';

const marquee = document.querySelector('.marquee');
if (marquee) galleryPause(marquee, marquee.querySelector('.marquee-track'), 'NUPTIAS photographs');
