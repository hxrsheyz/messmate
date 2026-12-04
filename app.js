/* MessMate entry module. Loaded with <script type="module" src="app.js"> */
import { initMascot } from './mascot.js';
import { initInterview } from './js/interview.js';

const sammy = initMascot();
initInterview(sammy);
