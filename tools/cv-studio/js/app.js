/**
 * Executive CV Studio — Interactive Controller
 * Manages state, localStorage persistence, live A4 preview pagination,
 * drag-and-drop section ordering, photo upload, JSON backup, PDF/DOCX/Print export.
 */
(function () {
  const STORAGE_KEY = 'executive_cv_studio_data_v2';
  const SNAPSHOT_KEY = 'executive_cv_studio_manual_snapshot_v2';

  let state = loadState();
  let openSectionId = 'experience';
  let currentZoom = 1;
  let renderTimer = null;
  let dragSrcIndex = null;

  // DOM Elements
  const els = {
    topbarTemplates: document.getElementById('topbar-template-switcher'),
    saveStatus: document.getElementById('save-status'),
    btnSaveNow: document.getElementById('btn-save-now'),
    btnPrint: document.getElementById('btn-print'),
    btnExportPdf: document.getElementById('btn-export-pdf'),
    btnExportDocx: document.getElementById('btn-export-docx'),
    workspace: document.getElementById('studio-workspace'),
    editorTabs: Array.from(document.querySelectorAll('.editor-tab')),
    mobileTabs: Array.from(document.querySelectorAll('.mobile-tab')),
    paneProfile: document.getElementById('pane-profile'),
    paneSections: document.getElementById('pane-sections'),
    paneDesign: document.getElementById('pane-design'),
    btnToggleSidebar: document.getElementById('btn-toggle-sidebar'),
    pageCountBadge: document.getElementById('page-count-badge'),
    atsStatusBadge: document.getElementById('ats-status-badge'),
    btnZoomOut: document.getElementById('btn-zoom-out'),
    btnZoomIn: document.getElementById('btn-zoom-in'),
    btnZoomFit: document.getElementById('btn-zoom-fit'),
    zoomLabel: document.getElementById('zoom-label'),
    previewViewport: document.getElementById('preview-viewport'),
    previewScaleWrapper: document.getElementById('preview-scale-wrapper'),
    cvPagesStack: document.getElementById('cv-pages-stack'),
    measureSandbox: document.getElementById('cv-measure-sandbox'),
    inputPhotoUpload: document.getElementById('input-photo-upload'),
    inputJsonImport: document.getElementById('input-json-import'),
    toastContainer: document.getElementById('toast-container')
  };

  function esc(val) {
    return window.CVTemplates.esc(val);
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function deepMergeDefaults(saved) {
    const def = window.CV_CONFIG.createDefaultData();
    if (!saved || typeof saved !== 'object') return def;
    return {
      ...def,
      ...saved,
      settings: { ...def.settings, ...(saved.settings || {}) },
      personal: { ...def.personal, ...(saved.personal || {}) },
      references: { ...def.references, ...(saved.references || {}) },
      customSections: { ...(saved.customSections || {}) },
      sectionsOrder: Array.isArray(saved.sectionsOrder) && saved.sectionsOrder.length ? saved.sectionsOrder : def.sectionsOrder
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return deepMergeDefaults(JSON.parse(raw));
    } catch (err) {
      console.warn('Could not read saved CV from localStorage:', err);
    }
    return window.CV_CONFIG.createDefaultData();
  }

  function persistState(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const now = new Date();
      const t = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      els.saveStatus.textContent = `Saved locally • ${t}`;
      els.saveStatus.classList.add('is-saved');
    } catch (err) {
      els.saveStatus.textContent = 'Storage quota exceeded';
      els.saveStatus.classList.remove('is-saved');
      if (!silent) showToast('Could not save to browser storage (photo may be too large).', 'error');
    }
  }

  function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast${type ? ` toast-${type}` : ''}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  function schedulePreviewRender() {
    persistState(true);
    if (renderTimer) cancelAnimationFrame(renderTimer);
    renderTimer = requestAnimationFrame(() => {
      renderPreview();
      renderTimer = null;
    });
  }

  /* ------------------------------------------------------------------------
     Topbar 10-Template Picker & Preview Status
     ------------------------------------------------------------------------ */
  let isTemplatePopoverOpen = false;

  function renderTopbarTemplates() {
    const templates = window.CV_CONFIG.TEMPLATES;
    const active = templates.find((t) => t.id === state.settings.template) || templates[0];
    const gridHtml = templates
      .map(
        (t) => `
      <button type="button" class="tpl-mini-card ${state.settings.template === t.id ? 'active' : ''}" data-select-template="${t.id}">
        <span class="tpl-thumb layout-${esc(t.layout || 'single')}" aria-hidden="true"></span>
        <span class="tpl-mini-copy">
          <span class="tpl-mini-top">
            <span class="tpl-mini-name">${esc(t.name)}</span>
            <span class="template-option-badge">${esc(t.badge)}</span>
          </span>
          <span class="tpl-mini-desc">${esc(t.description)}</span>
        </span>
      </button>
    `
      )
      .join('');

    els.topbarTemplates.innerHTML = `
      <button type="button" class="tpl-cycle-btn" data-cycle-template="-1" title="Previous template" aria-label="Previous template">‹</button>
      <button type="button" class="tpl-picker-trigger" id="btn-tpl-popover" aria-expanded="${isTemplatePopoverOpen}" aria-haspopup="true">
        <span>${esc(active.name)}</span>
        <span class="tpl-trigger-count">${templates.length} Templates ▾</span>
      </button>
      <button type="button" class="tpl-cycle-btn" data-cycle-template="1" title="Next template" aria-label="Next template">›</button>
      <div class="tpl-popover ${isTemplatePopoverOpen ? 'is-open' : ''}" id="tpl-popover" role="menu">
        <div class="tpl-popover-head">
          <span class="tpl-popover-title">Select CV Template (${templates.length} Popular Layouts)</span>
          <span class="tpl-popover-sub">A4 Print, PDF &amp; Word Ready</span>
        </div>
        <div class="tpl-popover-grid">${gridHtml}</div>
      </div>
    `;
  }

  function renderPreview() {
    const pageCount = window.CVTemplates.renderCVPages(state, els.cvPagesStack, els.measureSandbox);
    els.pageCountBadge.textContent = `A4 (210 × 297 mm) • ${pageCount} ${pageCount === 1 ? 'Page' : 'Pages'}`;

    const tpl = state.settings.template;
    if (tpl === 'minimalist-ats' || tpl === 'harvard-classic') {
      els.atsStatusBadge.textContent = '100% ATS Single-Column';
    } else if (tpl === 'elegant-two-column' || tpl === 'navy-sidebar' || tpl === 'right-sidebar') {
      els.atsStatusBadge.textContent = 'Executive Two-Column';
    } else if (tpl === 'swiss-clean-grid') {
      els.atsStatusBadge.textContent = 'Swiss Typographic Grid';
    } else if (tpl === 'nordic-timeline') {
      els.atsStatusBadge.textContent = 'Nordic Timeline Minimal';
    } else {
      els.atsStatusBadge.textContent = 'ATS-Readable Layout';
    }

    applyZoom();
  }

  function applyZoom() {
    els.previewScaleWrapper.style.transform = `scale(${currentZoom})`;
    els.zoomLabel.textContent = `${Math.round(currentZoom * 100)}%`;
  }

  function fitPreviewToViewport() {
    const availW = els.previewViewport.clientWidth - 48;
    const sheetW = 794; // 210mm at 96dpi
    const ratio = Math.min(1.05, Math.max(0.45, availW / sheetW));
    currentZoom = Math.round(ratio * 20) / 20;
    applyZoom();
  }

  /* ------------------------------------------------------------------------
     TAB 1: PROFILE EDITOR
     ------------------------------------------------------------------------ */
  function renderProfilePane() {
    const p = state.personal;
    const s = state.settings;
    els.paneProfile.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-card-title">Profile Photo</h3>
        <div class="photo-editor-row">
          <div class="photo-thumb-box">
            ${p.photo ? `<img src="${esc(p.photo)}" alt="Profile preview" />` : '<span>No photo</span>'}
          </div>
          <div class="photo-controls">
            <div class="photo-btn-row">
              <button type="button" class="btn btn-primary btn-xs" id="btn-upload-photo">Upload Photo</button>
              <button type="button" class="btn btn-secondary btn-xs" id="btn-restore-photo">Default</button>
              ${p.photo ? '<button type="button" class="btn btn-danger-ghost btn-xs" id="btn-remove-photo">Remove</button>' : ''}
            </div>
            <div class="field-grid">
              <label class="toggle-row" style="padding:2px 0;">
                <span>Show Photo</span>
                <input type="checkbox" data-setting-bool="showPhoto" ${s.showPhoto ? 'checked' : ''} />
              </label>
              <select class="field-select" data-setting-val="photoShape" aria-label="Photo Frame Shape" style="padding:4px 7px;font-size:11.5px;">
                <option value="rounded" ${s.photoShape === 'rounded' ? 'selected' : ''}>Rounded</option>
                <option value="circle" ${s.photoShape === 'circle' ? 'selected' : ''}>Circle</option>
                <option value="square" ${s.photoShape === 'square' ? 'selected' : ''}>Square</option>
              </select>
            </div>
          </div>
        </div>
        <p class="field-hint">Optional on every template. Turn off for pure text-only ATS submissions.</p>
      </div>

      <div class="panel-card">
        <h3 class="panel-card-title">Personal &amp; Contact Information</h3>
        <div class="field-group">
          <label class="field-label" for="f-fullName">Full Name (English or Khmer)</label>
          <input id="f-fullName" type="text" class="field-input" data-personal="fullName" value="${esc(p.fullName)}" placeholder="e.g., Alex Morgan" />
        </div>
        <div class="field-group">
          <label class="field-label" for="f-jobTitle">Professional Job Title</label>
          <input id="f-jobTitle" type="text" class="field-input" data-personal="jobTitle" value="${esc(p.jobTitle)}" placeholder="e.g., Senior Web Developer" />
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label class="field-label" for="f-phone">Phone</label>
            <input id="f-phone" type="text" class="field-input" data-personal="phone" value="${esc(p.phone)}" placeholder="+855 ..." />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-location">Location</label>
            <input id="f-location" type="text" class="field-input" data-personal="location" value="${esc(p.location)}" placeholder="City, Country" />
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="f-email">Email Address</label>
          <input id="f-email" type="email" class="field-input" data-personal="email" value="${esc(p.email)}" placeholder="name@example.com" />
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label class="field-label" for="f-linkedin">LinkedIn Name / Handle</label>
            <input id="f-linkedin" type="text" class="field-input" data-personal="linkedin" value="${esc(p.linkedin)}" placeholder="linkedin.com/in/alexmorgan" />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-linkedinUrl">LinkedIn URL (optional)</label>
            <input id="f-linkedinUrl" type="url" class="field-input" data-personal="linkedinUrl" value="${esc(p.linkedinUrl)}" placeholder="https://linkedin.com/in/..." />
          </div>
        </div>
        <div class="field-grid">
          <div class="field-group">
            <label class="field-label" for="f-github">GitHub Username</label>
            <input id="f-github" type="text" class="field-input" data-personal="github" value="${esc(p.github)}" placeholder="github.com/username" />
          </div>
          <div class="field-group">
            <label class="field-label" for="f-website">Portfolio / Website</label>
            <input id="f-website" type="text" class="field-input" data-personal="website" value="${esc(p.website)}" placeholder="yourportfolio.com" />
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     TAB 2: SECTIONS EDITOR (Drag-and-Drop, Add, Edit, Remove, Reorder)
     ------------------------------------------------------------------------ */
  function renderSectionBodyEditor(sec) {
    const placementControl = `
      <div class="field-grid" style="margin-bottom:10px;padding-bottom:9px;border-bottom:1px solid var(--ui-border);">
        <div class="field-group" style="margin:0;">
          <label class="field-label">Section Title (EN / ខ្មែរ)</label>
          <input type="text" class="field-input" data-sec-title="${esc(sec.id)}" value="${esc(sec.title)}" />
        </div>
        <div class="field-group" style="margin:0;">
          <label class="field-label">Two-Column Placement</label>
          <select class="field-select" data-sec-placement="${esc(sec.id)}">
            <option value="main" ${sec.placement !== 'sidebar' ? 'selected' : ''}>Main Column</option>
            <option value="sidebar" ${sec.placement === 'sidebar' ? 'selected' : ''}>Left Sidebar</option>
          </select>
        </div>
      </div>
    `;

    switch (sec.type) {
      case 'summary':
        return `${placementControl}
          <div class="field-group">
            <label class="field-label">Career Summary</label>
            <textarea class="field-textarea" rows="5" data-summary-input>${esc(state.summary)}</textarea>
          </div>`;

      case 'experience': {
        const itemsHtml = (state.experience || [])
          .map(
            (item, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(item.role || 'Position')} ${item.company ? `— ${esc(item.company)}` : ''}</span>
              <div class="sec-card-actions">
                <button type="button" class="mini-icon-btn" data-item-move="experience:${idx}:-1" title="Move Up">↑</button>
                <button type="button" class="mini-icon-btn" data-item-move="experience:${idx}:1" title="Move Down">↓</button>
                <button type="button" class="mini-icon-btn danger" data-item-del="experience:${idx}" title="Remove">✕</button>
              </div>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Job Title</label>
                <input type="text" class="field-input" data-exp="${idx}:role" value="${esc(item.role)}" />
              </div>
              <div class="field-group">
                <label class="field-label">Company / Organization</label>
                <input type="text" class="field-input" data-exp="${idx}:company" value="${esc(item.company)}" />
              </div>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Period</label>
                <input type="text" class="field-input" data-exp="${idx}:period" value="${esc(item.period)}" placeholder="Jun 2023 – Present" />
              </div>
              <div class="field-group">
                <label class="field-label">Location (optional)</label>
                <input type="text" class="field-input" data-exp="${idx}:location" value="${esc(item.location)}" placeholder="Phnom Penh" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Key Responsibilities &amp; Impact (one bullet per line)</label>
              <textarea class="field-textarea" rows="5" data-exp-bullets="${idx}">${esc((item.bullets || []).join('\n'))}</textarea>
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="experience">+ Add Experience</button>`;
      }

      case 'technicalSkills': {
        const itemsHtml = (state.technicalSkills || [])
          .map(
            (g, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(g.category || 'Skill Category')}</span>
              <div class="sec-card-actions">
                <button type="button" class="mini-icon-btn" data-item-move="technicalSkills:${idx}:-1" title="Move Up">↑</button>
                <button type="button" class="mini-icon-btn" data-item-move="technicalSkills:${idx}:1" title="Move Down">↓</button>
                <button type="button" class="mini-icon-btn danger" data-item-del="technicalSkills:${idx}" title="Remove">✕</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Category Name</label>
              <input type="text" class="field-input" data-ts-cat="${idx}" value="${esc(g.category)}" />
            </div>
            <div class="field-group">
              <label class="field-label">Skills (comma-separated)</label>
              <input type="text" class="field-input" data-ts-items="${idx}" value="${esc((g.items || []).join(', '))}" />
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="technicalSkills">+ Add Skill Category</button>`;
      }

      case 'professionalSkills':
        return `${placementControl}
          <div class="field-group">
            <label class="field-label">Core Professional Skills (one per line)</label>
            <textarea class="field-textarea" rows="6" data-prof-skills>${esc((state.professionalSkills || []).join('\n'))}</textarea>
          </div>`;

      case 'projects': {
        const itemsHtml = (state.projects || [])
          .map(
            (p, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(p.title || 'Project')}</span>
              <div class="sec-card-actions">
                <button type="button" class="mini-icon-btn" data-item-move="projects:${idx}:-1" title="Move Up">↑</button>
                <button type="button" class="mini-icon-btn" data-item-move="projects:${idx}:1" title="Move Down">↓</button>
                <button type="button" class="mini-icon-btn danger" data-item-del="projects:${idx}" title="Remove">✕</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Project / Achievement Title</label>
              <input type="text" class="field-input" data-proj="${idx}:title" value="${esc(p.title)}" />
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Organization / Context</label>
                <input type="text" class="field-input" data-proj="${idx}:organization" value="${esc(p.organization)}" />
              </div>
              <div class="field-group">
                <label class="field-label">Period</label>
                <input type="text" class="field-input" data-proj="${idx}:period" value="${esc(p.period)}" />
              </div>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Technologies / Stack</label>
                <input type="text" class="field-input" data-proj="${idx}:technologies" value="${esc(p.technologies)}" />
              </div>
              <div class="field-group">
                <label class="field-label">URL (optional)</label>
                <input type="text" class="field-input" data-proj="${idx}:link" value="${esc(p.link)}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Description</label>
              <textarea class="field-textarea" rows="3" data-proj="${idx}:description">${esc(p.description)}</textarea>
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="projects">+ Add Project / Achievement</button>`;
      }

      case 'education': {
        const itemsHtml = (state.education || [])
          .map(
            (e, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(e.degree || 'Education')}</span>
              <div class="sec-card-actions">
                <button type="button" class="mini-icon-btn" data-item-move="education:${idx}:-1" title="Move Up">↑</button>
                <button type="button" class="mini-icon-btn" data-item-move="education:${idx}:1" title="Move Down">↓</button>
                <button type="button" class="mini-icon-btn danger" data-item-del="education:${idx}" title="Remove">✕</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Degree / Qualification</label>
              <input type="text" class="field-input" data-edu="${idx}:degree" value="${esc(e.degree)}" />
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Institution</label>
                <input type="text" class="field-input" data-edu="${idx}:institution" value="${esc(e.institution)}" />
              </div>
              <div class="field-group">
                <label class="field-label">Period</label>
                <input type="text" class="field-input" data-edu="${idx}:period" value="${esc(e.period)}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Details (optional)</label>
              <input type="text" class="field-input" data-edu="${idx}:details" value="${esc(e.details)}" />
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="education">+ Add Education</button>`;
      }

      case 'certifications': {
        const itemsHtml = (state.certifications || [])
          .map(
            (c, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(c.title || 'Certification')}</span>
              <div class="sec-card-actions">
                <button type="button" class="mini-icon-btn" data-item-move="certifications:${idx}:-1" title="Move Up">↑</button>
                <button type="button" class="mini-icon-btn" data-item-move="certifications:${idx}:1" title="Move Down">↓</button>
                <button type="button" class="mini-icon-btn danger" data-item-del="certifications:${idx}" title="Remove">✕</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Course / Certification Title</label>
              <input type="text" class="field-input" data-cert="${idx}:title" value="${esc(c.title)}" />
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Issuer / Training Provider</label>
                <input type="text" class="field-input" data-cert="${idx}:issuer" value="${esc(c.issuer)}" />
              </div>
              <div class="field-group">
                <label class="field-label">Period / Date</label>
                <input type="text" class="field-input" data-cert="${idx}:period" value="${esc(c.period)}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Details (optional)</label>
              <input type="text" class="field-input" data-cert="${idx}:details" value="${esc(c.details)}" />
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="certifications">+ Add Certification / Training</button>`;
      }

      case 'languages': {
        const itemsHtml = (state.languages || [])
          .map(
            (l, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(l.name || 'Language')}</span>
              <button type="button" class="mini-icon-btn danger" data-item-del="languages:${idx}" title="Remove">✕</button>
            </div>
            <div class="field-grid">
              <div class="field-group">
                <label class="field-label">Language</label>
                <input type="text" class="field-input" data-lang="${idx}:name" value="${esc(l.name)}" />
              </div>
              <div class="field-group">
                <label class="field-label">Proficiency</label>
                <input type="text" class="field-input" data-lang="${idx}:proficiency" value="${esc(l.proficiency)}" />
              </div>
            </div>
            <div class="field-group">
              <label class="field-label">Visual Level (${l.level || 80}%)</label>
              <input type="range" min="20" max="100" step="5" data-lang-level="${idx}" value="${l.level || 80}" />
            </div>
          </div>`
          )
          .join('');
        return `${placementControl}${itemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="languages">+ Add Language</button>`;
      }

      case 'references': {
        const ref = state.references || { mode: 'on-request', note: 'Available upon request.', items: [] };
        const refItemsHtml = (ref.items || [])
          .map(
            (r, idx) => `
          <div class="item-card">
            <div class="item-card-top">
              <span class="item-card-label">${esc(r.name || 'Reference')}</span>
              <button type="button" class="mini-icon-btn danger" data-ref-del="${idx}" title="Remove">✕</button>
            </div>
            <div class="field-group">
              <label class="field-label">Full Name</label>
              <input type="text" class="field-input" data-ref="${idx}:name" value="${esc(r.name)}" />
            </div>
            <div class="field-group">
              <label class="field-label">Position &amp; Organization</label>
              <input type="text" class="field-input" data-ref="${idx}:title" value="${esc(r.title)}" />
            </div>
            <div class="field-group">
              <label class="field-label">Phone / Email</label>
              <input type="text" class="field-input" data-ref="${idx}:contact" value="${esc(r.contact)}" />
            </div>
          </div>`
          )
          .join('');

        return `${placementControl}
          <div class="field-group">
            <label class="field-label">Display Mode</label>
            <select class="field-select" data-ref-mode>
              <option value="on-request" ${ref.mode !== 'list' ? 'selected' : ''}>Show "Available upon request" note</option>
              <option value="list" ${ref.mode === 'list' ? 'selected' : ''}>List named references</option>
            </select>
          </div>
          ${
            ref.mode !== 'list'
              ? `<div class="field-group"><label class="field-label">Note Text</label><input type="text" class="field-input" data-ref-note value="${esc(
                  ref.note
                )}" /></div>`
              : `${refItemsHtml}<button type="button" class="btn btn-secondary btn-xs" data-item-add="references">+ Add Reference</button>`
          }`;
      }

      case 'custom': {
        const custom = (state.customSections && state.customSections[sec.id]) || { content: '', bullets: [] };
        return `${placementControl}
          <div class="field-group">
            <label class="field-label">Paragraph Content (optional)</label>
            <textarea class="field-textarea" rows="3" data-custom-content="${esc(sec.id)}">${esc(custom.content || '')}</textarea>
          </div>
          <div class="field-group">
            <label class="field-label">Bullet Points (one per line, optional)</label>
            <textarea class="field-textarea" rows="4" data-custom-bullets="${esc(sec.id)}">${esc((custom.bullets || []).join('\n'))}</textarea>
          </div>`;
      }

      default:
        return placementControl;
    }
  }

  function renderSectionsPane() {
    const cardsHtml = (state.sectionsOrder || [])
      .map((sec, idx) => {
        const isOpen = openSectionId === sec.id;
        return `
        <div class="sec-card ${isOpen ? 'is-open' : ''} ${sec.visible ? '' : 'is-hidden-sec'}" draggable="true" data-sec-idx="${idx}" data-sec-id="${esc(
          sec.id
        )}">
          <div class="sec-card-header" data-sec-toggle="${esc(sec.id)}">
            <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
            <span class="sec-card-title">${esc(sec.title)}</span>
            <div class="sec-card-actions" onclick="event.stopPropagation()">
              <button type="button" class="mini-icon-btn" data-sec-vis="${esc(sec.id)}" title="${sec.visible ? 'Hide section' : 'Show section'}">${
          sec.visible ? '👁' : '◌'
        }</button>
              <button type="button" class="mini-icon-btn" data-sec-move="${idx}:-1" title="Move section up">↑</button>
              <button type="button" class="mini-icon-btn" data-sec-move="${idx}:1" title="Move section down">↓</button>
              ${
                sec.type === 'custom'
                  ? `<button type="button" class="mini-icon-btn danger" data-sec-delete="${esc(sec.id)}" title="Delete custom section">✕</button>`
                  : ''
              }
            </div>
          </div>
          <div class="sec-card-body">
            ${isOpen ? renderSectionBodyEditor(sec) : ''}
          </div>
        </div>
      `;
      })
      .join('');

    els.paneSections.innerHTML = `
      <div class="section-list-header">
        <span class="section-list-note">Drag ⋮⋮ or use arrows to reorder sections</span>
        <button type="button" class="btn btn-primary btn-xs" id="btn-add-custom-section">+ Add Section</button>
      </div>
      <div id="sections-sortable-list">${cardsHtml}</div>
    `;

    bindSectionDragEvents();
  }

  function bindSectionDragEvents() {
    const cards = Array.from(els.paneSections.querySelectorAll('.sec-card'));
    cards.forEach((card) => {
      card.addEventListener('dragstart', (e) => {
        dragSrcIndex = Number(card.dataset.secIdx);
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragSrcIndex));
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        cards.forEach((c) => c.classList.remove('drag-over'));
        dragSrcIndex = null;
      });
      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        card.classList.add('drag-over');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('drag-over');
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('drag-over');
        const targetIndex = Number(card.dataset.secIdx);
        if (dragSrcIndex !== null && dragSrcIndex !== targetIndex) {
          const [moved] = state.sectionsOrder.splice(dragSrcIndex, 1);
          state.sectionsOrder.splice(targetIndex, 0, moved);
          renderSectionsPane();
          schedulePreviewRender();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 3: DESIGN & STORAGE EDITOR
     ------------------------------------------------------------------------ */
  function renderDesignPane() {
    const s = state.settings;
    const templatesHtml = window.CV_CONFIG.TEMPLATES.map(
      (t) => `
      <button type="button" class="tpl-mini-card ${s.template === t.id ? 'active' : ''}" data-select-template="${t.id}">
        <span class="tpl-thumb layout-${esc(t.layout || 'single')}" aria-hidden="true"></span>
        <span class="tpl-mini-copy">
          <span class="tpl-mini-top">
            <span class="tpl-mini-name">${esc(t.name)}</span>
            <span class="template-option-badge">${esc(t.badge)}</span>
          </span>
          <span class="tpl-mini-desc">${esc(t.description)}</span>
        </span>
      </button>
    `
    ).join('');

    const swatchesHtml = window.CV_CONFIG.THEME_PRESETS.map(
      (c) => `
      <button type="button" class="color-swatch ${s.themeColor.toUpperCase() === c.primary.toUpperCase() ? 'active' : ''}"
        style="background:${c.primary}" data-theme-color="${c.primary}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>
    `
    ).join('');

    const fontsHtml = window.CV_CONFIG.FONT_PRESETS.map(
      (f) => `<option value="${f.id}" ${s.fontPreset === f.id ? 'selected' : ''}>${esc(f.label)}</option>`
    ).join('');

    els.paneDesign.innerHTML = `
      <div class="panel-card">
        <h3 class="panel-card-title">Professional CV Templates</h3>
        <div class="template-option-list">${templatesHtml}</div>
      </div>

      <div class="panel-card">
        <h3 class="panel-card-title">Theme Color Palette</h3>
        <div class="color-swatch-row">
          ${swatchesHtml}
          <label class="color-picker-wrap">
            <input type="color" id="input-custom-color" value="${esc(s.themeColor)}" aria-label="Custom Theme Color" />
            <span>Custom</span>
          </label>
        </div>
      </div>

      <div class="panel-card">
        <h3 class="panel-card-title">Typography &amp; A4 Layout</h3>
        <div class="field-group">
          <label class="field-label" for="f-fontPreset">Font Pairing (English + Khmer Unicode)</label>
          <select id="f-fontPreset" class="field-select" data-setting-val="fontPreset">${fontsHtml}</select>
        </div>
        <div class="field-group">
          <label class="field-label">Base Font Size</label>
          <div class="range-row">
            <input type="range" min="8.6" max="11.4" step="0.2" data-setting-num="fontSize" value="${s.fontSize}" />
            <span class="range-val" id="val-fontSize">${s.fontSize} pt</span>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label">Line Spacing</label>
          <div class="range-row">
            <input type="range" min="1.28" max="1.68" step="0.02" data-setting-num="lineHeight" value="${s.lineHeight}" />
            <span class="range-val" id="val-lineHeight">${s.lineHeight}</span>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label">A4 Page Margins</label>
          <div class="range-row">
            <input type="range" min="10" max="20" step="1" data-setting-num="pageMargin" value="${s.pageMargin}" />
            <span class="range-val" id="val-pageMargin">${s.pageMargin} mm</span>
          </div>
        </div>
        <label class="toggle-row">
          <span>Show Profile Photo</span>
          <input type="checkbox" data-setting-bool="showPhoto" ${s.showPhoto ? 'checked' : ''} />
        </label>
        <label class="toggle-row">
          <span>Show Language Proficiency Bars</span>
          <input type="checkbox" data-setting-bool="showLanguageBars" ${s.showLanguageBars ? 'checked' : ''} />
        </label>
        <label class="toggle-row">
          <span>Show Page Numbers (Multi-Page)</span>
          <input type="checkbox" data-setting-bool="showPageNumbers" ${s.showPageNumbers ? 'checked' : ''} />
        </label>
      </div>

      <div class="panel-card">
        <h3 class="panel-card-title">Save, Restore &amp; Backup</h3>
        <div class="photo-btn-row">
          <button type="button" class="btn btn-secondary btn-xs" id="btn-restore-snapshot">Restore Saved Snapshot</button>
          <button type="button" class="btn btn-secondary btn-xs" id="btn-export-json">Export JSON</button>
          <button type="button" class="btn btn-secondary btn-xs" id="btn-import-json">Import JSON</button>
          <button type="button" class="btn btn-danger-ghost btn-xs" id="btn-reset-default">Reset Default CV</button>
        </div>
        <p class="field-hint">All edits auto-save locally in your browser. Export JSON to transfer across devices.</p>
      </div>
    `;
  }

  function trackEvent(eventName, params) {
    if (window.ToolHubAnalytics && typeof window.ToolHubAnalytics.track === 'function') {
      window.ToolHubAnalytics.track(eventName, params);
    }
  }

  function selectTemplate(templateId) {
    state.settings.template = templateId;
    isTemplatePopoverOpen = false;
    renderTopbarTemplates();
    renderDesignPane();
    schedulePreviewRender();
    trackEvent('select_template', { template_id: templateId });
  }

  /* ------------------------------------------------------------------------
     Event Delegation for All Editor Controls
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Topbar 10-template picker & quick prev/next cycle
    els.topbarTemplates.addEventListener('click', (e) => {
      e.stopPropagation();
      const selBtn = e.target.closest('[data-select-template]');
      if (selBtn) {
        selectTemplate(selBtn.dataset.selectTemplate);
        return;
      }
      const cycleBtn = e.target.closest('[data-cycle-template]');
      if (cycleBtn) {
        const list = window.CV_CONFIG.TEMPLATES;
        const idx = list.findIndex((t) => t.id === state.settings.template);
        const nextIdx = (idx + Number(cycleBtn.dataset.cycleTemplate) + list.length) % list.length;
        selectTemplate(list[nextIdx].id);
        return;
      }
      if (e.target.closest('#btn-tpl-popover')) {
        isTemplatePopoverOpen = !isTemplatePopoverOpen;
        renderTopbarTemplates();
      }
    });

    document.addEventListener('click', () => {
      if (isTemplatePopoverOpen) {
        isTemplatePopoverOpen = false;
        renderTopbarTemplates();
      }
    });

    // Editor Tabs
    els.editorTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        els.editorTabs.forEach((t) => {
          const active = t.dataset.tab === target;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        [
          ['profile', els.paneProfile],
          ['sections', els.paneSections],
          ['design', els.paneDesign]
        ].forEach(([name, pane]) => pane.classList.toggle('active', name === target));
      });
    });

    // Mobile Edit / Preview Switcher
    els.mobileTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.mobileView;
        els.workspace.dataset.mobileView = mode;
        els.mobileTabs.forEach((t) => {
          const active = t.dataset.mobileView === mode;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        if (mode === 'preview') setTimeout(fitPreviewToViewport, 50);
      });
    });

    // Sidebar Toggle & Zoom Controls
    els.btnToggleSidebar.addEventListener('click', () => {
      els.workspace.classList.toggle('sidebar-collapsed');
      setTimeout(fitPreviewToViewport, 80);
    });

    els.btnZoomOut.addEventListener('click', () => {
      currentZoom = Math.max(0.45, Math.round((currentZoom - 0.1) * 100) / 100);
      applyZoom();
    });

    els.btnZoomIn.addEventListener('click', () => {
      currentZoom = Math.min(1.4, Math.round((currentZoom + 0.1) * 100) / 100);
      applyZoom();
    });

    els.btnZoomFit.addEventListener('click', fitPreviewToViewport);

    // Topbar Save / Print / Export PDF / Export DOCX
    els.btnSaveNow.addEventListener('click', () => {
      try {
        localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(state));
        persistState(false);
        showToast('CV snapshot saved locally.', 'success');
        trackEvent('save_snapshot', { template_id: state.settings.template });
      } catch (err) {
        showToast('Unable to save snapshot in local storage.', 'error');
      }
    });

    els.btnPrint.addEventListener('click', () => {
      trackEvent('print_a4', { template_id: state.settings.template });
      window.print();
    });

    els.btnExportPdf.addEventListener('click', async () => {
      const btn = els.btnExportPdf;
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Generating PDF…';
      try {
        const file = await window.CVPdfExporter.exportToPdf(state, els.cvPagesStack);
        if (file) {
          showToast(`Exported ${file}`, 'success');
          const pages = els.cvPagesStack.querySelectorAll('.cv-sheet').length;
          trackEvent('export_pdf', { template_id: state.settings.template, page_count: pages });
        }
      } catch (err) {
        console.error(err);
        showToast('PDF export failed. Try Print A4 -> Save as PDF.', 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });

    els.btnExportDocx.addEventListener('click', async () => {
      const btn = els.btnExportDocx;
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Generating Word…';
      try {
        const file = await window.CVDocxExporter.exportToDocx(state);
        showToast(`Exported ${file}`, 'success');
        trackEvent('export_docx', { template_id: state.settings.template });
      } catch (err) {
        console.error(err);
        showToast('Word (.docx) export failed.', 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });

    // PROFILE PANE EVENTS
    els.paneProfile.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.personal) {
        state.personal[el.dataset.personal] = el.value;
        schedulePreviewRender();
      }
    });

    els.paneProfile.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.settingBool) {
        state.settings[el.dataset.settingBool] = el.checked;
        renderDesignPane();
        schedulePreviewRender();
      } else if (el.dataset.settingVal) {
        state.settings[el.dataset.settingVal] = el.value;
        schedulePreviewRender();
      }
    });

    els.paneProfile.addEventListener('click', (e) => {
      if (e.target.id === 'btn-upload-photo') {
        els.inputPhotoUpload.click();
      } else if (e.target.id === 'btn-restore-photo') {
        state.personal.photo = window.DEFAULT_PROFILE_PHOTO || '';
        state.settings.showPhoto = true;
        renderProfilePane();
        renderDesignPane();
        schedulePreviewRender();
        showToast('Restored default profile photo.', 'success');
      } else if (e.target.id === 'btn-remove-photo') {
        state.personal.photo = '';
        renderProfilePane();
        schedulePreviewRender();
        showToast('Profile photo removed.');
        trackEvent('remove_photo');
      }
    });

    // Photo file upload (auto-compressed cleanly to avoid storage overflow)
    els.inputPhotoUpload.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 560;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          state.personal.photo = canvas.toDataURL('image/jpeg', 0.9);
          state.settings.showPhoto = true;
          renderProfilePane();
          renderDesignPane();
          schedulePreviewRender();
          showToast('Profile photo updated.', 'success');
          trackEvent('upload_photo');
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // SECTIONS PANE EVENTS
    els.paneSections.addEventListener('click', (e) => {
      const target = e.target;

      if (target.id === 'btn-add-custom-section') {
        const id = uid('custom');
        state.customSections[id] = {
          content: '',
          bullets: ['Add your custom highlight or achievement here.']
        };
        state.sectionsOrder.push({
          id,
          type: 'custom',
          title: 'Additional Information',
          visible: true,
          placement: 'main'
        });
        openSectionId = id;
        renderSectionsPane();
        schedulePreviewRender();
        showToast('Added new custom section.', 'success');
        trackEvent('add_custom_section');
        return;
      }

      const toggleHdr = target.closest('[data-sec-toggle]');
      if (toggleHdr) {
        const id = toggleHdr.dataset.secToggle;
        openSectionId = openSectionId === id ? null : id;
        renderSectionsPane();
        return;
      }

      const visBtn = target.closest('[data-sec-vis]');
      if (visBtn) {
        const sec = state.sectionsOrder.find((s) => s.id === visBtn.dataset.secVis);
        if (sec) {
          sec.visible = !sec.visible;
          renderSectionsPane();
          schedulePreviewRender();
        }
        return;
      }

      const moveBtn = target.closest('[data-sec-move]');
      if (moveBtn) {
        const [idxStr, deltaStr] = moveBtn.dataset.secMove.split(':');
        const idx = Number(idxStr);
        const next = idx + Number(deltaStr);
        if (next >= 0 && next < state.sectionsOrder.length) {
          const [item] = state.sectionsOrder.splice(idx, 1);
          state.sectionsOrder.splice(next, 0, item);
          renderSectionsPane();
          schedulePreviewRender();
        }
        return;
      }

      const delSecBtn = target.closest('[data-sec-delete]');
      if (delSecBtn) {
        const id = delSecBtn.dataset.secDelete;
        state.sectionsOrder = state.sectionsOrder.filter((s) => s.id !== id);
        delete state.customSections[id];
        if (openSectionId === id) openSectionId = null;
        renderSectionsPane();
        schedulePreviewRender();
        showToast('Custom section removed.');
        return;
      }

      const addItemBtn = target.closest('[data-item-add]');
      if (addItemBtn) {
        const kind = addItemBtn.dataset.itemAdd;
        if (kind === 'experience') {
          state.experience.push({ id: uid('exp'), role: 'New Role', company: 'Organization', period: '2025 – Present', location: '', bullets: ['Describe key responsibilities and impact.'] });
        } else if (kind === 'technicalSkills') {
          state.technicalSkills.push({ id: uid('ts'), category: 'New Category', items: ['Skill 1', 'Skill 2'] });
        } else if (kind === 'projects') {
          state.projects.push({ id: uid('proj'), title: 'New Project', organization: '', period: '', technologies: '', link: '', description: '' });
        } else if (kind === 'education') {
          state.education.push({ id: uid('edu'), degree: 'Degree / Diploma', institution: 'Institution', period: '', details: '' });
        } else if (kind === 'certifications') {
          state.certifications.push({ id: uid('cert'), title: 'Certification / Course', issuer: '', period: '', details: '' });
        } else if (kind === 'languages') {
          state.languages.push({ id: uid('lang'), name: 'Language', proficiency: 'Conversational', level: 65 });
        } else if (kind === 'references') {
          state.references.items.push({ id: uid('ref'), name: 'Reference Name', title: 'Job Title, Company', contact: 'Phone / Email' });
        }
        renderSectionsPane();
        schedulePreviewRender();
        return;
      }

      const moveItemBtn = target.closest('[data-item-move]');
      if (moveItemBtn) {
        const [arrKey, idxStr, deltaStr] = moveItemBtn.dataset.itemMove.split(':');
        const arr = state[arrKey];
        const idx = Number(idxStr);
        const next = idx + Number(deltaStr);
        if (Array.isArray(arr) && next >= 0 && next < arr.length) {
          const [it] = arr.splice(idx, 1);
          arr.splice(next, 0, it);
          renderSectionsPane();
          schedulePreviewRender();
        }
        return;
      }

      const delItemBtn = target.closest('[data-item-del]');
      if (delItemBtn) {
        const [arrKey, idxStr] = delItemBtn.dataset.itemDel.split(':');
        const arr = state[arrKey];
        if (Array.isArray(arr)) {
          arr.splice(Number(idxStr), 1);
          renderSectionsPane();
          schedulePreviewRender();
        }
        return;
      }

      const delRefBtn = target.closest('[data-ref-del]');
      if (delRefBtn) {
        state.references.items.splice(Number(delRefBtn.dataset.refDel), 1);
        renderSectionsPane();
        schedulePreviewRender();
      }
    });

    els.paneSections.addEventListener('input', (e) => {
      const el = e.target;

      if (el.dataset.secTitle) {
        const sec = state.sectionsOrder.find((s) => s.id === el.dataset.secTitle);
        if (sec) {
          sec.title = el.value;
          const card = el.closest('.sec-card');
          const titleEl = card && card.querySelector('.sec-card-title');
          if (titleEl) titleEl.textContent = el.value || 'Untitled Section';
          schedulePreviewRender();
        }
        return;
      }

      if (el.hasAttribute('data-summary-input')) {
        state.summary = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.exp) {
        const [idx, field] = el.dataset.exp.split(':');
        state.experience[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.expBullets !== undefined) {
        state.experience[Number(el.dataset.expBullets)].bullets = el.value.split(/\r?\n/);
        schedulePreviewRender();
        return;
      }

      if (el.dataset.tsCat !== undefined) {
        state.technicalSkills[Number(el.dataset.tsCat)].category = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.tsItems !== undefined) {
        state.technicalSkills[Number(el.dataset.tsItems)].items = el.value.split(',').map((s) => s.trim());
        schedulePreviewRender();
        return;
      }

      if (el.hasAttribute('data-prof-skills')) {
        state.professionalSkills = el.value.split(/\r?\n/);
        schedulePreviewRender();
        return;
      }

      if (el.dataset.proj) {
        const [idx, field] = el.dataset.proj.split(':');
        state.projects[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.edu) {
        const [idx, field] = el.dataset.edu.split(':');
        state.education[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.cert) {
        const [idx, field] = el.dataset.cert.split(':');
        state.certifications[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.lang) {
        const [idx, field] = el.dataset.lang.split(':');
        state.languages[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.langLevel !== undefined) {
        const idx = Number(el.dataset.langLevel);
        state.languages[idx].level = Number(el.value);
        const lbl = el.previousElementSibling;
        if (lbl) lbl.textContent = `Visual Level (${el.value}%)`;
        schedulePreviewRender();
        return;
      }

      if (el.hasAttribute('data-ref-note')) {
        state.references.note = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.ref) {
        const [idx, field] = el.dataset.ref.split(':');
        state.references.items[Number(idx)][field] = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.customContent) {
        const id = el.dataset.customContent;
        if (!state.customSections[id]) state.customSections[id] = { content: '', bullets: [] };
        state.customSections[id].content = el.value;
        schedulePreviewRender();
        return;
      }

      if (el.dataset.customBullets) {
        const id = el.dataset.customBullets;
        if (!state.customSections[id]) state.customSections[id] = { content: '', bullets: [] };
        state.customSections[id].bullets = el.value.split(/\r?\n/);
        schedulePreviewRender();
      }
    });

    els.paneSections.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.secPlacement) {
        const sec = state.sectionsOrder.find((s) => s.id === el.dataset.secPlacement);
        if (sec) {
          sec.placement = el.value;
          schedulePreviewRender();
        }
      } else if (el.hasAttribute('data-ref-mode')) {
        state.references.mode = el.value;
        renderSectionsPane();
        schedulePreviewRender();
      }
    });

    // DESIGN PANE EVENTS
    els.paneDesign.addEventListener('click', (e) => {
      const tplBtn = e.target.closest('[data-select-template]');
      if (tplBtn) {
        selectTemplate(tplBtn.dataset.selectTemplate);
        return;
      }

      const swatch = e.target.closest('[data-theme-color]');
      if (swatch) {
        state.settings.themeColor = swatch.dataset.themeColor;
        renderDesignPane();
        schedulePreviewRender();
        trackEvent('select_theme_color', { color: swatch.dataset.themeColor });
        return;
      }

      if (e.target.id === 'btn-restore-snapshot') {
        const raw = localStorage.getItem(SNAPSHOT_KEY);
        if (!raw) {
          showToast('No manual snapshot saved yet. Click Save first.', 'error');
          return;
        }
        state = deepMergeDefaults(JSON.parse(raw));
        refreshAll();
        showToast('Restored last saved snapshot.', 'success');
        return;
      }

      if (e.target.id === 'btn-export-json') {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(state.personal.fullName || 'cv').replace(/\s+/g, '_')}_backup.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Exported JSON backup.', 'success');
        trackEvent('export_json');
        return;
      }

      if (e.target.id === 'btn-import-json') {
        els.inputJsonImport.click();
        return;
      }

      if (e.target.id === 'btn-reset-default') {
        const confirmMsg =
          window.CVStudioI18n && window.CVStudioI18n.t
            ? window.CVStudioI18n.t('confirmReset', 'Reset all fields and design settings back to the default sample CV?')
            : 'Reset all fields and design settings back to the default sample CV?';
        if (window.confirm(confirmMsg)) {
          state = window.CV_CONFIG.createDefaultData();
          persistState(true);
          refreshAll();
          showToast(
            window.CVStudioI18n ? window.CVStudioI18n.t('toastReset', 'CV reset to default profile.') : 'CV reset to default profile.',
            'success'
          );
          trackEvent('reset_default');
        }
      }
    });

    els.paneDesign.addEventListener('input', (e) => {
      const el = e.target;
      if (el.id === 'input-custom-color') {
        state.settings.themeColor = el.value;
        schedulePreviewRender();
      } else if (el.dataset.settingNum) {
        const key = el.dataset.settingNum;
        state.settings[key] = Number(el.value);
        const valEl = document.getElementById(`val-${key}`);
        if (valEl) {
          const unit = key === 'fontSize' ? ' pt' : key === 'pageMargin' ? ' mm' : '';
          valEl.textContent = `${el.value}${unit}`;
        }
        schedulePreviewRender();
      }
    });

    els.paneDesign.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.settingVal) {
        state.settings[el.dataset.settingVal] = el.value;
        schedulePreviewRender();
      } else if (el.dataset.settingBool) {
        state.settings[el.dataset.settingBool] = el.checked;
        if (el.dataset.settingBool === 'showPhoto') renderProfilePane();
        schedulePreviewRender();
      }
    });

    // JSON Import
    els.inputJsonImport.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = deepMergeDefaults(parsed);
          persistState(true);
          refreshAll();
          showToast('CV backup imported successfully.', 'success');
          trackEvent('import_json');
        } catch (err) {
          showToast('Invalid JSON backup file.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) fitPreviewToViewport();
    });
  }

  function refreshAll() {
    renderTopbarTemplates();
    renderProfilePane();
    renderSectionsPane();
    renderDesignPane();
    renderPreview();
  }

  // Expose tiny debug hook for automated QA verification
  window.__CV_STUDIO__ = {
    getState: () => state,
    selectTemplate,
    renderPreview
  };

  function init() {
    bindEvents();
    refreshAll();
    fitPreviewToViewport();

    // Re-paginate once web fonts finish loading so glyph heights are 100% exact
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderPreview();
      });
    }
  }

  init();
})();
