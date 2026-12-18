import App from './App';

import './main.scss';

import './globalInit';

import { initSiteChrome } from './brand';

;(function () {
    const start = () => {
        initSiteChrome();
        new App(); // eslint-disable-line
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
