/**
 * CV Template Renderer & Automatic A4 Pagination Engine.
 * Supports 5 international corporate templates and pixel-accurate A4 pagination
 * without orphaned headings or split entries.
 */
(function () {
  const MM_TO_PX = 96 / 25.4; // CSS standard 96 DPI: 1mm = 3.7795275px
  const A4_HEIGHT_PX = 297 * MM_TO_PX; // ~1122.52px

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hexToRgb(hex) {
    const clean = (hex || '#1B365D').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 27, g: 54, b: 93 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function computeTint(hex) {
    const { r, g, b } = hexToRgb(hex);
    // Very subtle 5% tint mixed with pure white for clean corporate surfaces
    const mix = (c) => Math.round(255 * 0.945 + c * 0.055);
    return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  }

  function computeDarker(hex) {
    const { r, g, b } = hexToRgb(hex);
    const dark = (c) => Math.max(0, Math.round(c * 0.76));
    return `rgb(${dark(r)}, ${dark(g)}, ${dark(b)})`;
  }

  const ICONS = {
    phone:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    email:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    location:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    linkedin:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    github:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
    website:
      '<svg class="cv-contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  };

  function getContactList(personal) {
    const list = [];
    if (personal.phone && personal.phone.trim()) {
      list.push({ key: 'phone', label: 'Phone', value: personal.phone.trim(), href: `tel:${personal.phone.replace(/\s+/g, '')}` });
    }
    if (personal.email && personal.email.trim()) {
      list.push({ key: 'email', label: 'Email', value: personal.email.trim(), href: `mailto:${personal.email.trim()}` });
    }
    if (personal.location && personal.location.trim()) {
      list.push({ key: 'location', label: 'Location', value: personal.location.trim(), href: '' });
    }
    if (personal.linkedin && personal.linkedin.trim()) {
      list.push({
        key: 'linkedin',
        label: 'LinkedIn',
        value: personal.linkedin.trim(),
        href: personal.linkedinUrl ? personal.linkedinUrl.trim() : ''
      });
    }
    if (personal.github && personal.github.trim()) {
      list.push({
        key: 'github',
        label: 'GitHub',
        value: personal.github.trim(),
        href: personal.githubUrl ? personal.githubUrl.trim() : ''
      });
    }
    if (personal.website && personal.website.trim()) {
      list.push({
        key: 'website',
        label: 'Portfolio',
        value: personal.website.trim().replace(/^https?:\/\//i, ''),
        href: /^https?:\/\//i.test(personal.website.trim()) ? personal.website.trim() : `https://${personal.website.trim()}`
      });
    }
    return list;
  }

  function renderContactItems(contacts, withIcons) {
    return contacts
      .map((c) => {
        const iconHtml = withIcons ? ICONS[c.key] || '' : '';
        const textHtml = c.href
          ? `<a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.value)}</a>`
          : `<span>${esc(c.value)}</span>`;
        return `<span class="cv-contact-item">${iconHtml}${textHtml}</span>`;
      })
      .join('');
  }

  function renderPhoto(data, extraClass) {
    if (!data.settings.showPhoto || !data.personal.photo) return '';
    const shape = data.settings.photoShape || 'rounded';
    return `<div class="cv-photo-frame ${extraClass} shape-${esc(shape)}"><img src="${esc(data.personal.photo)}" alt="${esc(data.personal.fullName)} portrait" /></div>`;
  }

  function getFontPreset(presetId) {
    const presets = window.CV_CONFIG.FONT_PRESETS;
    return presets.find((p) => p.id === presetId) || presets[0];
  }

  function applySheetStyleVars(el, data) {
    const s = data.settings;
    const font = getFontPreset(s.fontPreset);
    const primary = s.themeColor || '#1B365D';
    el.style.setProperty('--cv-primary', primary);
    el.style.setProperty('--cv-primary-dark', computeDarker(primary));
    el.style.setProperty('--cv-tint', computeTint(primary));
    el.style.setProperty('--cv-font-heading', font.heading);
    el.style.setProperty('--cv-font-body', font.body);
    el.style.setProperty('--cv-font-size', `${s.fontSize}pt`);
    el.style.setProperty('--cv-line-height', String(s.lineHeight));
    el.style.setProperty('--cv-margin', `${s.pageMargin}mm`);
  }

  /* ------------------------------------------------------------------------
     Build Atomic Section Units (prevents orphaned headings & mid-item splits)
     Each unit is an HTML string representing a cohesive vertical block.
     ------------------------------------------------------------------------ */
  function buildSectionUnits(sec, data, templateId) {
    const isATS = templateId === 'minimalist-ats' || templateId === 'harvard-classic';
    const isTech = templateId === 'software-engineer';
    const isSwiss = templateId === 'swiss-clean-grid';
    const isNordic = templateId === 'nordic-timeline';
    const heading = isSwiss
      ? `<h2 class="sw-rail-heading">${esc(sec.title)}</h2>`
      : `<h2 class="cv-section-heading">${esc(sec.title)}</h2>`;

    function wrapBlock(showHead, innerHtml) {
      if (isSwiss) {
        return `<section class="cv-block${showHead ? '' : ' is-sec-cont'}">${
          showHead ? heading : '<span class="sw-rail-spacer" aria-hidden="true"></span>'
        }<div class="sw-content-col">${innerHtml}</div></section>`;
      }
      return `<section class="cv-block">${showHead ? heading : ''}${innerHtml}</section>`;
    }

    switch (sec.type) {
      case 'summary': {
        if (!data.summary || !data.summary.trim()) return [];
        return [wrapBlock(true, `<p class="cv-summary-text">${esc(data.summary.trim())}</p>`)];
      }

      case 'experience': {
        const items = (data.experience || []).filter((e) => e.role || e.company || (e.bullets && e.bullets.length));
        if (!items.length) return [];
        return items.map((item, idx) => {
          const bullets = (item.bullets || []).filter((b) => b && b.trim());
          const itemHtml = `
            <article class="cv-exp-item">
              <div class="cv-item-header">
                <div class="cv-item-title-group">
                  <span class="cv-item-role">${esc(item.role)}</span>
                  ${item.company ? `<span class="cv-item-sep">—</span><span class="cv-item-org">${esc(item.company)}</span>` : ''}
                </div>
                ${item.period ? `<span class="cv-item-period">${esc(item.period)}</span>` : ''}
              </div>
              ${item.location ? `<div class="cv-item-subline">${esc(item.location)}</div>` : ''}
              ${
                bullets.length
                  ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b.trim())}</li>`).join('')}</ul>`
                  : ''
              }
            </article>
          `;
          return wrapBlock(idx === 0, itemHtml);
        });
      }

      case 'technicalSkills': {
        const groups = (data.technicalSkills || []).filter((g) => g.category || (g.items && g.items.length));
        if (!groups.length) return [];
        const rowsHtml = groups
          .map((g) => {
            const cleanItems = (g.items || []).map((x) => x.trim()).filter(Boolean);
            let valsHtml = `<div class="cv-skill-vals">${esc(cleanItems.join(' • '))}</div>`;
            if (isTech) {
              valsHtml = `<div class="se-skill-pills">${cleanItems.map((it) => `<span class="se-pill">${esc(it)}</span>`).join('')}</div>`;
            } else if (isNordic) {
              valsHtml = `<div class="nt-skill-pills">${cleanItems.map((it) => `<span class="nt-pill">${esc(it)}</span>`).join('')}</div>`;
            }
            return `
              <div class="cv-skill-row">
                <div class="cv-skill-cat">${esc(g.category)}</div>
                ${valsHtml}
              </div>
            `;
          })
          .join('');
        return [wrapBlock(true, `<div class="cv-skill-matrix">${rowsHtml}</div>`)];
      }

      case 'professionalSkills': {
        const skills = (data.professionalSkills || []).map((s) => s.trim()).filter(Boolean);
        if (!skills.length) return [];
        if (isATS) {
          return [wrapBlock(true, `<p class="cv-prof-skills-inline">${esc(skills.join(' • '))}</p>`)];
        }
        return [
          wrapBlock(
            true,
            `<div class="cv-prof-skills-grid">${skills.map((sk) => `<div class="cv-prof-skill-item">${esc(sk)}</div>`).join('')}</div>`
          )
        ];
      }

      case 'projects': {
        const projects = (data.projects || []).filter((p) => p.title || p.description);
        if (!projects.length) return [];
        return projects.map((p, idx) => {
          const itemHtml = `
            <article class="cv-proj-item">
              <div class="cv-item-header">
                <div class="cv-item-title-group">
                  <span class="cv-item-role">${esc(p.title)}</span>
                  ${p.organization ? `<span class="cv-item-sep">|</span><span class="cv-item-org">${esc(p.organization)}</span>` : ''}
                </div>
                ${p.period ? `<span class="cv-item-period">${esc(p.period)}</span>` : ''}
              </div>
              ${p.technologies ? `<div class="cv-proj-tech">${esc(p.technologies)}</div>` : ''}
              ${p.description ? `<p class="cv-proj-desc">${esc(p.description)}</p>` : ''}
              ${p.link ? `<div class="cv-item-subline"><a href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.link)}</a></div>` : ''}
            </article>
          `;
          return wrapBlock(idx === 0, itemHtml);
        });
      }

      case 'education': {
        const items = (data.education || []).filter((e) => e.degree || e.institution);
        if (!items.length) return [];
        return items.map((e, idx) => {
          const itemHtml = `
            <article class="cv-edu-item">
              <div class="cv-item-header">
                <div class="cv-item-title-group">
                  <span class="cv-item-role">${esc(e.degree)}</span>
                  ${e.institution ? `<span class="cv-item-sep">—</span><span class="cv-item-org">${esc(e.institution)}</span>` : ''}
                </div>
                ${e.period ? `<span class="cv-item-period">${esc(e.period)}</span>` : ''}
              </div>
              ${e.details ? `<div class="cv-edu-detail">${esc(e.details)}</div>` : ''}
            </article>
          `;
          return wrapBlock(idx === 0, itemHtml);
        });
      }

      case 'certifications': {
        const items = (data.certifications || []).filter((c) => c.title || c.issuer);
        if (!items.length) return [];
        const listHtml = items
          .map(
            (c) => `
            <article class="cv-cert-item">
              <div class="cv-item-header">
                <div class="cv-item-title-group">
                  <span class="cv-item-role">${esc(c.title)}</span>
                  ${c.issuer ? `<span class="cv-item-sep">—</span><span class="cv-item-org">${esc(c.issuer)}</span>` : ''}
                </div>
                ${c.period ? `<span class="cv-item-period">${esc(c.period)}</span>` : ''}
              </div>
              ${c.details ? `<div class="cv-cert-detail">${esc(c.details)}</div>` : ''}
            </article>
          `
          )
          .join('');
        return [wrapBlock(true, listHtml)];
      }

      case 'languages': {
        const langs = (data.languages || []).filter((l) => l.name);
        if (!langs.length) return [];
        const showBars = data.settings.showLanguageBars && !isATS;
        const listHtml = langs
          .map((l) => {
            const pct = Math.max(10, Math.min(100, Number(l.level) || 80));
            if (isATS) {
              return `<div class="cv-lang-item"><span class="cv-lang-name">${esc(l.name)}</span>${l.proficiency ? `<span>&nbsp;— ${esc(l.proficiency)}</span>` : ''}</div>`;
            }
            return `
              <div class="cv-lang-item">
                <div class="cv-lang-top">
                  <span class="cv-lang-name">${esc(l.name)}</span>
                  ${l.proficiency ? `<span class="cv-lang-prof">${esc(l.proficiency)}</span>` : ''}
                </div>
                ${showBars ? `<div class="cv-lang-bar"><div class="cv-lang-bar-fill" style="width:${pct}%"></div></div>` : ''}
              </div>
            `;
          })
          .join('');
        return [wrapBlock(true, `<div class="cv-lang-grid">${listHtml}</div>`)];
      }

      case 'references': {
        const ref = data.references || { mode: 'on-request', note: 'Available upon request.', items: [] };
        if (ref.mode === 'list' && ref.items && ref.items.length) {
          const cards = ref.items
            .map(
              (r) => `
              <div class="cv-ref-card">
                <div class="cv-ref-name">${esc(r.name)}</div>
                ${r.title ? `<div class="cv-ref-meta">${esc(r.title)}</div>` : ''}
                ${r.contact ? `<div class="cv-ref-meta">${esc(r.contact)}</div>` : ''}
              </div>
            `
            )
            .join('');
          return [wrapBlock(true, `<div class="cv-ref-grid">${cards}</div>`)];
        }
        if (!ref.note || !ref.note.trim()) return [];
        return [wrapBlock(true, `<p class="cv-ref-note">${esc(ref.note.trim())}</p>`)];
      }

      case 'custom': {
        const custom = (data.customSections && data.customSections[sec.id]) || { content: '', bullets: [] };
        const hasText = custom.content && custom.content.trim();
        const bullets = (custom.bullets || []).filter((b) => b && b.trim());
        if (!hasText && !bullets.length) return [];
        return [
          wrapBlock(
            true,
            `${hasText ? `<div class="cv-custom-text">${esc(custom.content.trim())}</div>` : ''}
            ${bullets.length ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b.trim())}</li>`).join('')}</ul>` : ''}`
          )
        ];
      }

      default:
        return [];
    }
  }

  /* ------------------------------------------------------------------------
     Header Renderers per Single-Column Template
     ------------------------------------------------------------------------ */
  function renderSingleColumnHeader(data, templateId) {
    const p = data.personal;
    const contacts = getContactList(p);

    if (templateId === 'modern-corporate') {
      return `
        <header class="mc-header">
          <div class="mc-header-main">
            <h1 class="mc-name">${esc(p.fullName)}</h1>
            <p class="mc-role">${esc(p.jobTitle)}</p>
          </div>
          ${renderPhoto(data, 'mc-photo')}
        </header>
        <div class="mc-contact-bar">${renderContactItems(contacts, true)}</div>
      `;
    }

    if (templateId === 'minimalist-ats') {
      const contactLine = contacts
        .map((c) => {
          const prefix = c.key === 'linkedin' ? 'LinkedIn: ' : c.key === 'github' ? 'GitHub: ' : '';
          return `${prefix}${esc(c.value)}`;
        })
        .join('<span class="ats-contact-sep">|</span>');
      return `
        <header class="ats-header">
          <div class="ats-header-text">
            <h1 class="ats-name">${esc(p.fullName)}</h1>
            <p class="ats-role">${esc(p.jobTitle)}</p>
            <div class="ats-contact-line">${contactLine}</div>
          </div>
          ${renderPhoto(data, 'ats-photo')}
        </header>
      `;
    }

    if (templateId === 'software-engineer') {
      return `
        <header class="se-header">
          <div class="se-identity">
            <h1 class="se-name">${esc(p.fullName)}</h1>
            <p class="se-role">${esc(p.jobTitle)}</p>
            <div class="se-contact-grid">${renderContactItems(contacts, true)}</div>
          </div>
          ${renderPhoto(data, 'se-photo')}
        </header>
      `;
    }

    if (templateId === 'harvard-classic') {
      const hasPhoto = Boolean(data.settings.showPhoto && p.photo);
      const contactLine = contacts
        .map((c) => {
          const prefix = c.key === 'linkedin' ? 'LinkedIn: ' : c.key === 'github' ? 'GitHub: ' : '';
          return `${prefix}${esc(c.value)}`;
        })
        .join('<span class="hc-dot">•</span>');
      return `
        <header class="hc-header${hasPhoto ? ' has-photo' : ''}">
          <div class="hc-header-text">
            <h1 class="hc-name">${esc(p.fullName)}</h1>
            <p class="hc-role">${esc(p.jobTitle)}</p>
            <div class="hc-contact-line">${contactLine}</div>
          </div>
          ${renderPhoto(data, 'hc-photo')}
        </header>
      `;
    }

    if (templateId === 'swiss-clean-grid') {
      return `
        <header class="sw-header">
          <div class="sw-header-label">Curriculum<br/>Vitae</div>
          <div class="sw-identity">
            <h1 class="sw-name">${esc(p.fullName)}</h1>
            <p class="sw-role">${esc(p.jobTitle)}</p>
            <div class="sw-contact-grid">${renderContactItems(contacts, true)}</div>
          </div>
          ${renderPhoto(data, 'sw-photo')}
        </header>
      `;
    }

    if (templateId === 'nordic-timeline') {
      return `
        <header class="nt-header">
          <div class="nt-identity">
            <div class="nt-accent-bar"></div>
            <h1 class="nt-name">${esc(p.fullName)}</h1>
            <p class="nt-role">${esc(p.jobTitle)}</p>
            <div class="nt-contact-row">${renderContactItems(contacts, true)}</div>
          </div>
          ${renderPhoto(data, 'nt-photo')}
        </header>
      `;
    }

    // Executive Professional
    const hasPhoto = Boolean(data.settings.showPhoto && p.photo);
    return `
      <header class="ex-header ${hasPhoto ? '' : 'is-centered'}">
        <div class="ex-identity">
          <h1 class="ex-name">${esc(p.fullName)}</h1>
          <p class="ex-role">${esc(p.jobTitle)}</p>
          <div class="ex-contact-row">${renderContactItems(contacts, true)}</div>
        </div>
        ${renderPhoto(data, 'ex-photo')}
      </header>
      <div class="ex-header-rule"></div>
    `;
  }

  function renderFooterHtml(data, pageNum, totalPages) {
    if (!data.settings.showPageNumbers || totalPages <= 1) return '';
    const identity = [data.personal.fullName, data.personal.jobTitle].filter(Boolean).join(' — ');
    return `
      <footer class="cv-page-footer">
        <span class="cv-footer-title">${esc(identity)}</span>
        <span class="cv-page-count">Page ${pageNum} of ${totalPages}</span>
      </footer>`;
  }

  // Measure with the same font, margins and column layout as the finished page.
  function measureFooter(sheet, data, minimumMm) {
    const html = renderFooterHtml(data, 99, 99);
    if (!html) return 7 * MM_TO_PX;
    sheet.insertAdjacentHTML('beforeend', html);
    const footer = sheet.lastElementChild;
    const height = footer.getBoundingClientRect().height;
    footer.remove();
    return Math.max(minimumMm * MM_TO_PX, Math.ceil(height) + 2);
  }

  /* ------------------------------------------------------------------------
     Single-Column Exact A4 Pagination (Templates 1–4)
     ------------------------------------------------------------------------ */
  function paginateSingleColumn(data, templateId, sandbox) {
    const visibleSections = (data.sectionsOrder || []).filter((s) => s.visible);
    const units = [];
    visibleSections.forEach((sec) => {
      units.push(...buildSectionUnits(sec, data, templateId));
    });


    function createSheetShell(isContinuation) {
      const sheet = document.createElement('article');
      sheet.className = `cv-sheet tpl-${templateId}${isContinuation ? ' is-continuation' : ''}`;
      applySheetStyleVars(sheet, data);

      if (templateId === 'software-engineer') {
        const bar = document.createElement('div');
        bar.className = 'se-top-accent';
        sheet.appendChild(bar);
      }

      if (!isContinuation) {
        if (templateId === 'modern-corporate') {
          sheet.insertAdjacentHTML('beforeend', renderSingleColumnHeader(data, templateId));
        }
      } else {
        sheet.insertAdjacentHTML(
          'beforeend',
          `<div class="cv-running-header"><span class="cv-running-name">${esc(data.personal.fullName)}</span><span class="cv-running-role">${esc(data.personal.jobTitle)}</span></div>`
        );
      }

      const body = document.createElement('div');
      body.className = 'cv-page-body';
      if (!isContinuation && templateId !== 'modern-corporate') {
        body.insertAdjacentHTML('beforeend', renderSingleColumnHeader(data, templateId));
      }
      sheet.appendChild(body);
      return { sheet, body };
    }

    const pages = [];
    sandbox.innerHTML = '';

    let current = createSheetShell(false);
    current.sheet.classList.add('cv-measure-sheet');
    sandbox.appendChild(current.sheet);
    const footerReservePx = measureFooter(current.sheet, data, 16);
    let hasAddedBodyUnit = false;

    for (let i = 0; i < units.length; i++) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = units[i].trim();
      const node = wrapper.firstElementChild;
      if (!node) continue;

      current.body.appendChild(node);
      const measuredHeight = current.sheet.getBoundingClientRect().height;

      if (measuredHeight > A4_HEIGHT_PX - footerReservePx && hasAddedBodyUnit) {
        // Move this unit cleanly to a fresh A4 continuation page
        current.body.removeChild(node);
        current.sheet.classList.remove('cv-measure-sheet');
        pages.push(current.sheet);

        current = createSheetShell(true);
        current.sheet.classList.add('cv-measure-sheet');
        sandbox.appendChild(current.sheet);
        current.body.appendChild(node);
        hasAddedBodyUnit = true;
      } else {
        hasAddedBodyUnit = true;
      }
    }

    current.sheet.classList.remove('cv-measure-sheet');
    pages.push(current.sheet);

    const total = pages.length;
    pages.forEach((sheet, idx) => {
      const footerHtml = renderFooterHtml(data, idx + 1, total);
      if (footerHtml) {
        sheet.insertAdjacentHTML('beforeend', footerHtml);
      }
    });

    sandbox.innerHTML = '';
    return pages;
  }

  /* ------------------------------------------------------------------------
     Two-Column Exact A4 Pagination
     Supports: elegant-two-column, navy-sidebar, right-sidebar
     Independently paginates Sidebar and Main columns across A4 sheets.
     ------------------------------------------------------------------------ */
  function paginateTwoColumn(data, templateId, sandbox) {
    const visibleSections = (data.sectionsOrder || []).filter((s) => s.visible);
    const sidebarTypes = new Set(['technicalSkills', 'professionalSkills', 'education', 'certifications', 'languages', 'references']);

    const sideUnits = [];
    const mainUnits = [];

    visibleSections.forEach((sec) => {
      const target = sec.placement === 'sidebar' || (!sec.placement && sidebarTypes.has(sec.type)) ? 'sidebar' : 'main';
      const units = buildSectionUnits(sec, data, templateId);
      if (target === 'sidebar') sideUnits.push(...units);
      else mainUnits.push(...units);
    });

    const contacts = getContactList(data.personal);

    function createTwoColShell(isContinuation) {
      const sheet = document.createElement('article');
      sheet.className = `cv-sheet tpl-${templateId}${isContinuation ? ' is-continuation' : ''}`;
      applySheetStyleVars(sheet, data);

      const shell = document.createElement('div');
      shell.className = 'etc-shell';

      const sidebar = document.createElement('aside');
      sidebar.className = 'etc-sidebar';

      const main = document.createElement('div');
      main.className = 'etc-main';

      if (!isContinuation) {
        const photoHtml = renderPhoto(data, 'etc-photo');
        if (photoHtml) {
          sidebar.insertAdjacentHTML('beforeend', `<div class="etc-photo-wrap">${photoHtml}</div>`);
        }
        sidebar.insertAdjacentHTML(
          'beforeend',
          `<section class="cv-block"><h2 class="cv-section-heading">Contact</h2><div class="etc-side-contact">${renderContactItems(
            contacts,
            true
          )}</div></section>`
        );
        main.insertAdjacentHTML(
          'beforeend',
          `<header class="etc-name-block"><h1 class="etc-name">${esc(data.personal.fullName)}</h1><p class="etc-role">${esc(
            data.personal.jobTitle
          )}</p></header>`
        );
      } else {
        main.insertAdjacentHTML(
          'beforeend',
          `<div class="etc-cont-header"><span class="cv-running-name">${esc(data.personal.fullName)}</span><span class="cv-running-role">${esc(
            data.personal.jobTitle
          )}</span></div>`
        );
      }

      shell.appendChild(sidebar);
      shell.appendChild(main);
      sheet.appendChild(shell);
      return { sheet, sidebar, main };
    }

    // Measure sidebar pages independently & main pages independently
    sandbox.innerHTML = '';

    let footerReservePx;
    function paginateColumn(units, colKey) {
      const colPages = [];
      let shellObj = createTwoColShell(false);
      shellObj.sheet.classList.add('cv-measure-sheet');
      sandbox.appendChild(shellObj.sheet);
      footerReservePx ??= measureFooter(shellObj.sheet, data, 17);
      let colEl = shellObj[colKey];
      let currentNodes = [];
      let added = false;

      for (let i = 0; i < units.length; i++) {
        const wrap = document.createElement('div');
        wrap.innerHTML = units[i].trim();
        const node = wrap.firstElementChild;
        if (!node) continue;

        colEl.appendChild(node);
        const h = colEl.getBoundingClientRect().height;
        if (h > A4_HEIGHT_PX - footerReservePx && added) {
          colEl.removeChild(node);
          colPages.push(currentNodes);
          sandbox.removeChild(shellObj.sheet);

          shellObj = createTwoColShell(true);
          shellObj.sheet.classList.add('cv-measure-sheet');
          sandbox.appendChild(shellObj.sheet);
          colEl = shellObj[colKey];
          colEl.appendChild(node);
          currentNodes = [units[i]];
          added = true;
        } else {
          currentNodes.push(units[i]);
          added = true;
        }
      }

      colPages.push(currentNodes);
      sandbox.removeChild(shellObj.sheet);
      return colPages;
    }

    const sidePageChunks = paginateColumn(sideUnits, 'sidebar');
    const mainPageChunks = paginateColumn(mainUnits, 'main');
    const totalPages = Math.max(sidePageChunks.length, mainPageChunks.length, 1);

    const pages = [];
    for (let p = 0; p < totalPages; p++) {
      const { sheet, sidebar, main } = createTwoColShell(p > 0);
      (sidePageChunks[p] || []).forEach((html) => sidebar.insertAdjacentHTML('beforeend', html));
      (mainPageChunks[p] || []).forEach((html) => main.insertAdjacentHTML('beforeend', html));
      const footerHtml = renderFooterHtml(data, p + 1, totalPages);
      if (footerHtml) sheet.insertAdjacentHTML('beforeend', footerHtml);
      pages.push(sheet);
    }

    sandbox.innerHTML = '';
    return pages;
  }

  const TWO_COL_TEMPLATES = new Set(['elegant-two-column', 'navy-sidebar', 'right-sidebar']);

  function renderCVPages(data, containerEl, sandboxEl) {
    const templateId = data.settings.template || 'modern-corporate';
    const pages = TWO_COL_TEMPLATES.has(templateId)
      ? paginateTwoColumn(data, templateId, sandboxEl)
      : paginateSingleColumn(data, templateId, sandboxEl);

    containerEl.innerHTML = '';
    pages.forEach((sheet) => containerEl.appendChild(sheet));
    return pages.length;
  }

  window.CVTemplates = {
    renderCVPages,
    getContactList,
    getFontPreset,
    hexToRgb,
    computeTint,
    esc
  };
})();

export {};
