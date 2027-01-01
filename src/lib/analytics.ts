import type { Locale } from '@/config/site';
import type { TemplateId } from '@/features/cv-builder/types/cv';
import type { ThemeMode } from './storage/preferences';

type Action =
  | ['cv_template_select', TemplateId]
  | ['theme_change', ThemeMode]
  | ['language_change', Locale]
  | ['cv_pdf_export' | 'cv_word_export' | 'cv_print'];

type Send = (name: string, fields: Record<string, string>) => void;
let send: Send | undefined;

// No arbitrary event names, parameter bags or values from the document.
export function track(...[name, value]: Action) {
  try {
    if (!send) return;
    switch (name) {
      case 'cv_template_select':
        if (templateIds.has(value)) send(name, { template_id: value });
        break;
      case 'theme_change':
        if (value === 'light' || value === 'dark' || value === 'system')
          send(name, { theme: value });
        break;
      case 'language_change':
        if (value === 'en' || value === 'km') send(name, { language: value });
        break;
      case 'cv_print':
      case 'cv_pdf_export':
      case 'cv_word_export':
        send(name, {
          export_format: name === 'cv_print' ? 'print' : name === 'cv_pdf_export' ? 'pdf' : 'docx'
        });
    }
  } catch {
    // Measurement must never affect editing, downloads or navigation.
  }
}

const templateIds = new Set<string>();
const key = 'pt-analytics-v1';
const origin = 'https://pstools.pages.dev';
type TagWindow = Window & { gtag: (...args: unknown[]) => void };

function preference() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function initAnalytics(panel: HTMLElement) {
  const { measurement: id, path, templates } = panel.dataset;
  if (
    !import.meta.env.PROD ||
    location.origin !== origin ||
    window !== window.top ||
    !id ||
    !/^G-[A-Z0-9]{10}$/.test(id) ||
    !path ||
    !/^\/(en|km)\/[a-z0-9/-]*$/.test(path) ||
    panel.dataset.ready
  )
    return;
  panel.dataset.ready = 'true';
  // Only build-time registry IDs and canonical paths, never location.href or document.title.
  templates?.split(',').forEach((t) => templateIds.add(t));
  const root = document.documentElement;
  root.dataset.analytics = 'available';
  const editor = root.dataset.pageType === 'cv-editor';
  const guide = root.dataset.pageType === 'guide';
  const language = () => (root.lang === 'km' ? 'km' : 'en');
  const context = () => ({
    page_location: origin + (editor ? '/' + language() + '/tools/cv-builder/' : path),
    page_title: 'PS Tools ' + path,
    page_referrer: '',
    language: language()
  });
  let frame: HTMLIFrameElement | undefined;
  let viewed = false;
  const cookieNames = ['_ga', '_ga_' + id.slice(2)];

  function stop() {
    send = undefined;
    const old = frame;
    frame = undefined;
    if (old?.contentWindow) Reflect.set(old.contentWindow, 'ga-disable-' + id, true);
    old?.remove();
    try {
      for (const name of cookieNames) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      }
    } catch {
      /* Cookies blocked */
    }
  }

  function start() {
    if (frame || preference() !== 'yes') return;
    // Give enhanced measurement an empty document with no forms, links, search,
    // user content, history changes, query string or incoming referrer.
    const child = document.createElement('iframe');
    child.hidden = true;
    child.title = 'Google Analytics';
    child.dataset.html2canvasIgnore = 'true';
    child.referrerPolicy = 'no-referrer';
    child.src = '/metrics/';
    frame = child;
    const pending: [string, Record<string, string>][] = [];
    send = (name, fields) => {
      if (pending.length < 32 && preference() === 'yes')
        pending.push([name, { ...context(), ...fields }]);
    };
    child.onload = () => {
      child.onload = null;
      if (frame !== child || preference() !== 'yes') return;
      try {
        const win = child.contentWindow as TagWindow;
        const tag = win.gtag;
        tag('consent', 'default', {
          analytics_storage: 'granted',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
        tag('js', new Date());
        tag('config', id, {
          ...context(),
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          cookie_domain: 'none',
          cookie_expires: 31536000,
          cookie_flags: 'SameSite=Lax;Secure'
        });
        send = (name, fields) => {
          if (frame === child && preference() === 'yes')
            tag('event', name, { ...context(), ...fields, send_to: id });
        };
        if (!viewed) {
          viewed = true;
          send('page_view', {});
          if (editor) send('tool_open', { tool_id: 'cv-builder' });
          if (guide) send('guide_view', {});
        }
        for (const [name, fields] of pending) send(name, fields);
        pending.length = 0;
        const script = win.document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        win.document.head.append(script);
      } catch {
        stop();
      }
    };
    document.body.append(child);
  }

  const details = panel.querySelector('details')!;
  const withdraw = panel.querySelector<HTMLElement>('[data-withdraw]')!;
  const close = panel.querySelector<HTMLButtonElement>('[data-close]')!;
  const status = panel.querySelector<HTMLElement>('[role=status]')!;

  function saveChoice(choice: 'yes' | 'no', hideOnError = false) {
    try {
      localStorage.setItem(key, choice);
      status.hidden = true;
    } catch {
      stop();
      try {
        localStorage.removeItem(key);
      } catch {
        /* Storage blocked */
      }
      if (hideOnError) {
        panel.hidden = true;
      } else {
        status.hidden = false;
      }
      return;
    }
    sync();
  }

  close.onclick = () => {
    const current = preference();
    if (current !== 'yes' && current !== 'no') {
      // Dismissing an undecided banner keeps analytics off and remembers the choice.
      saveChoice('no', true);
      return;
    }
    panel.hidden = true;
  };

  function sync() {
    const choice = preference();
    // Never interrupt the CV Builder editor automatically; Manage Preferences stays accessible in Design.
    panel.hidden = editor || choice === 'yes' || choice === 'no';
    withdraw.hidden = choice !== 'yes';
    if (choice === 'yes') start();
    else stop();
  }

  panel.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((button) => {
    button.onclick = () => {
      const choice = button.dataset.choice === 'yes' ? 'yes' : 'no';
      saveChoice(choice);
    };
  });
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-manage-analytics]')) {
      panel.hidden = false;
      details.open = true;
      panel.focus();
    }
    const link = event.target.closest<HTMLAnchorElement>('a[lang]');
    if (link && link.lang !== language() && (link.lang === 'km' || link.lang === 'en'))
      track('language_change', link.lang);
  });
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === key) sync();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) sync();
  });
  sync();
}
