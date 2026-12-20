'use strict';

(() => {
  /* ==========================================================================
     1. BARRE DE PROGRESSION & BACK TO TOP
     ========================================================================== */
  const backToTop = document.querySelector('.back-to-top');
  const progressBar = document.getElementById('scroll-progress');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || 0;
    if (backToTop) backToTop.classList.toggle('is-visible', y > 420);
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  /* ==========================================================================
     2. TOAST DE FEEDBACK
     ========================================================================== */
  let toastEl = null;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-open');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-open'), 2200);
  }

  async function copyToClipboard(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
        return;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(okMsg); } catch (_) {}
    document.body.removeChild(ta);
  }

  document.addEventListener('DOMContentLoaded', () => {
    onScroll();

    /* ========================================================================
       3. SPOTLIGHT SOURIS SUR LES CARTES (DESKTOP UNIQUEMENT)
       ======================================================================== */
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* ========================================================================
       4. MENU MOBILE ACCESSIBLE AVEC CROIX DE FERMETURE EXPLICITE
       ======================================================================== */
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    let mobileCloseBtn = null;
    if (navToggle && navMenu) {
      if (!navMenu.querySelector('.nav__mobile-head')) {
        const liHead = document.createElement('li');
        liHead.className = 'nav__mobile-head';
        liHead.setAttribute('role', 'presentation');
        liHead.innerHTML =
          '<span class="nav__mobile-title" data-fr="Navigation" data-en="Navigation">Navigation</span>' +
          '<button type="button" class="nav__mobile-close" aria-label="Fermer le menu" data-fr="Fermer ✕" data-en="Close ✕" data-fr-label="Fermer le menu" data-en-label="Close menu">Fermer ✕</button>';
        navMenu.insertBefore(liHead, navMenu.firstChild);
        mobileCloseBtn = liHead.querySelector('.nav__mobile-close');
      }

      const setMenuState = open => {
        navMenu.classList.toggle('active', open);
        navToggle.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute(
          'aria-label',
          open
            ? (currentLang === 'en' ? 'Close menu' : 'Fermer le menu')
            : (currentLang === 'en' ? 'Open menu' : 'Ouvrir le menu')
        );
        document.documentElement.classList.toggle('menu-open', open);
        document.body.classList.toggle('menu-open', open);
      };

      const closeMenu = () => setMenuState(false);

      navToggle.addEventListener('click', e => {
        e.stopPropagation();
        setMenuState(!navMenu.classList.contains('active'));
      });
      if (mobileCloseBtn) {
        mobileCloseBtn.addEventListener('click', e => {
          e.stopPropagation();
          closeMenu();
        });
      }
      navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
      document.addEventListener('click', e => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
          closeMenu();
        }
      });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
      window.addEventListener('resize', () => { if (window.innerWidth > 1120) closeMenu(); });
    }

    /* ========================================================================
       4B. SWITCH THÈME SOMBRE / CLAIR FAÇON TEAMH4C (INJECTÉ DANS LE HEADER)
       ======================================================================== */
    const navActions = document.querySelector('.nav__actions');
    let currentTheme = 'dark';
    try {
      const st = localStorage.getItem('preferredTheme');
      if (st === 'light' || st === 'dark') currentTheme = st;
    } catch (_) {}
    document.documentElement.setAttribute('data-theme', currentTheme);

    if (navActions && !document.getElementById('theme-switch')) {
      const themeBtn = document.createElement('button');
      themeBtn.type = 'button';
      themeBtn.id = 'theme-switch';
      themeBtn.className = 'theme-switch';
      themeBtn.setAttribute('aria-label', 'Changer le thème');
      themeBtn.setAttribute('data-fr-label', 'Changer le thème');
      themeBtn.setAttribute('data-en-label', 'Toggle theme');
      themeBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>' +
        '<span class="theme-switch__thumb" aria-hidden="true"></span>';
      navActions.insertBefore(themeBtn, navActions.firstChild);
      themeBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        try { localStorage.setItem('preferredTheme', currentTheme); } catch (_) {}
      });
    }

    /* ========================================================================
       5. CHANGEMENT DE LANGUE FR / EN (SANS EMOJI DRAPEAU)
       ======================================================================== */
    const langToggle = document.getElementById('lang-toggle');
    let currentLang = 'fr';
    try {
      const sv = localStorage.getItem('preferredLanguage');
      if (sv === 'fr' || sv === 'en') currentLang = sv;
    } catch (_) {}

    function applyLang(lang) {
      currentLang = lang === 'en' ? 'en' : 'fr';
      document.documentElement.lang = currentLang;
      document.querySelectorAll('[data-fr][data-en]').forEach(el => {
        const v = el.getAttribute(`data-${currentLang}`);
        if (v === null) return;
        if (el.tagName === 'TITLE') document.title = v;
        else if (el.tagName === 'META') el.setAttribute('content', v);
        else if (el.tagName === 'INPUT') el.setAttribute('placeholder', v);
        else el.textContent = v;
      });
      document.querySelectorAll('[data-fr-label][data-en-label]').forEach(el => {
        const l = el.getAttribute(currentLang === 'fr' ? 'data-fr-label' : 'data-en-label');
        if (l) el.setAttribute('aria-label', l);
      });
      if (langToggle) langToggle.textContent = currentLang === 'fr' ? 'FR / EN' : 'EN / FR';
      try { localStorage.setItem('preferredLanguage', currentLang); } catch (_) {}
    }

    applyLang(currentLang);
    if (langToggle) {
      langToggle.addEventListener('click', () => applyLang(currentLang === 'fr' ? 'en' : 'fr'));
    }

    /* ========================================================================
       6. TERMINAL INTERACTIF (ACCUEIL)
       ======================================================================== */
    const termBox = document.getElementById('terminal-output-box');
    const termInput = document.getElementById('terminal-input');
    const termCopy = document.getElementById('terminal-copy');

    const COMMANDS = {
      help: {
        fr: 'Commandes : whoami, skills, infra, projects, ctf, contact, clear',
        en: 'Commands: whoami, skills, infra, projects, ctf, contact, clear'
      },
      whoami: {
        fr: 'N01l4n · Systèmes, Réseaux et Cybersécurité',
        en: 'N01l4n · Systems, Networks and Cybersecurity'
      },
      skills: {
        fr: 'Linux, Windows Server, Cisco, VLAN, routage, Python, Bash, Batch, Wireshark, Kali Linux, ITIL',
        en: 'Linux, Windows Server, Cisco, VLAN, routing, Python, Bash, Batch, Wireshark, Kali Linux, ITIL'
      },
      infra: {
        fr: 'Infrastructure industrielle multisite : 31 semaines (stages et intérim), 10 sites, ~900 utilisateurs, ~1 700 équipements, ~100 serveurs',
        en: 'Infrastructure industrielle multisite: 31 weeks (internships & temp), 10 sites, ~900 users, ~1,700 devices, ~100 servers'
      },
      projects: {
        fr: 'NolBowling 2.0, Portfolio SISR, Mining Game Rex, Scripts Batch W10/W11, Guide 1Password, Cours IA',
        en: 'NolBowling 2.0, SISR Portfolio, Mining Game Rex, Windows 10/11 Batch Scripts, 1Password Guide, AI Course Notes'
      },
      ctf: {
        fr: 'Défis CTF, pratique régulière en cybersécurité offensive et veille stratégique',
        en: 'CTF practice, ongoing offensive cybersecurity challenges and strategic watch'
      },
      contact: {
        fr: 'GitHub : github.com/N01l4n',
        en: 'GitHub: github.com/N01l4n'
      }
    };

    function runTermCmd(raw) {
      if (!termBox) return;
      const cmd = String(raw || '').trim().toLowerCase();
      if (!cmd) return;
      if (cmd === 'clear') {
        termBox.innerHTML = '';
        return;
      }
      const pCmd = document.createElement('p');
      pCmd.className = 'terminal__cmd';
      pCmd.textContent = '$ ' + cmd;
      const pOut = document.createElement('p');
      pOut.className = 'terminal__out';
      if (COMMANDS[cmd]) {
        pOut.textContent = COMMANDS[cmd][currentLang] || COMMANDS[cmd].fr;
      } else {
        pOut.textContent = currentLang === 'en'
          ? `Unknown command "${cmd}". Type "help".`
          : `Commande inconnue "${cmd}". Tape "help".`;
      }
      termBox.appendChild(pCmd);
      termBox.appendChild(pOut);
      termBox.scrollTop = termBox.scrollHeight;
    }

    if (termInput) {
      termInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          runTermCmd(termInput.value);
          termInput.value = '';
        }
      });
    }

    document.querySelectorAll('.term-chip').forEach(btn => {
      btn.addEventListener('click', () => runTermCmd(btn.getAttribute('data-cmd')));
    });

    if (termCopy && termBox) {
      termCopy.addEventListener('click', () => {
        copyToClipboard(termBox.innerText.trim(), currentLang === 'en' ? 'Terminal copied' : 'Terminal copié');
      });
    }

    /* ========================================================================
       7. ZOOM CV INTERACTIF
       ======================================================================== */
    const cvImg = document.getElementById('cv-image');
    const zoomIn = document.getElementById('zoom-in');
    const zoomOut = document.getElementById('zoom-out');
    const resetZoom = document.getElementById('reset-zoom');
    const zoomLbl = document.getElementById('zoom-level');

    if (cvImg && zoomIn && zoomOut && resetZoom) {
      let scale = 1;
      const updateCv = () => {
        cvImg.style.width = scale === 1 ? '100%' : Math.round(scale * 100) + '%';
        cvImg.classList.toggle('zoomed', scale > 1);
        zoomOut.disabled = scale <= 1;
        zoomIn.disabled = scale >= 2.5;
        if (zoomLbl) zoomLbl.textContent = Math.round(scale * 100) + '%';
      };
      updateCv();
      zoomIn.addEventListener('click', () => { scale = Math.min(2.5, +(scale + 0.25).toFixed(2)); updateCv(); });
      zoomOut.addEventListener('click', () => { scale = Math.max(1, +(scale - 0.25).toFixed(2)); updateCv(); });
      resetZoom.addEventListener('click', () => { scale = 1; updateCv(); });
      cvImg.addEventListener('click', () => { scale = scale === 1 ? 1.75 : 1; updateCv(); });
    }

    /* ========================================================================
       8. FILTRES & RECHERCHE COMPETENCES
       ======================================================================== */
    const skillCards = document.querySelectorAll('.skill-card');
    const filterTabs = document.querySelectorAll('.filter-tab');
    const skillSearch = document.getElementById('skill-search');

    if (skillCards.length > 0) {
      let activeBloc = 'all';
      const refreshSkills = () => {
        const q = (skillSearch ? skillSearch.value : '').trim().toLowerCase();
        skillCards.forEach(c => {
          const matchBloc = activeBloc === 'all' || c.getAttribute('data-bloc') === activeBloc;
          const matchText = !q || c.textContent.toLowerCase().includes(q);
          c.classList.toggle('is-hidden', !(matchBloc && matchText));
        });
      };
      filterTabs.forEach(t => {
        t.addEventListener('click', () => {
          filterTabs.forEach(x => x.classList.remove('is-active'));
          t.classList.add('is-active');
          activeBloc = t.getAttribute('data-filter') || 'all';
          refreshSkills();
        });
      });
      if (skillSearch) skillSearch.addEventListener('input', refreshSkills);
    }

    /* ========================================================================
       9. BOUTONS COPIER EMAIL
       ======================================================================== */
    document.querySelectorAll('[data-copy-text]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-copy-text');
        copyToClipboard(val, currentLang === 'en' ? 'Email copied!' : 'Adresse copiée !');
      });
    });
  });
})();
