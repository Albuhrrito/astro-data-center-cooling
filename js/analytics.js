// Visit counts through PostHog: self-hosted, no cookies, only on astrocoolinglab.com.
// It counts page views, the rough place each visit comes from and the few actions below. Nothing typed into the contact form is ever sent.
import posthog from './vendor/posthog-1.467.17.slim.js';

// The project key is public by design: it can only add events, never read them.
const KEY = 'phc_ApFVUQkiY9DyoQ9wLBK8iw82y7wkfnsua9RT5ZGrA8QU';
const live = /(^|\.)astrocoolinglab\.com$/.test(location.hostname);

if (live) {
  posthog.init(KEY, {
    api_host: 'https://us.i.posthog.com', defaults: '2025-05-24',
    cookieless_mode: 'always', person_profiles: 'never', respect_dnt: true,
    capture_pageview: true, capture_pageleave: true, capture_performance: { web_vitals: false },
    autocapture: false, rageclick: false, capture_dead_clicks: false, capture_heatmaps: false, capture_exceptions: false,
    disable_session_recording: true, disable_surveys: true, advanced_disable_flags: true, disable_external_dependency_loading: true,
  });
  const send = (name, props = {}) => posthog.capture(name, props, { transport: 'sendBeacon' });

  // Once per visit, record the rough place (city, region, country) for the traffic globe. See tools/place.js.
  const arriving = () => { try { return new URL(document.referrer).hostname !== location.hostname; } catch { return true; } };
  if (navigator.doNotTrack !== '1' && arriving()) fetch('/api/place').then((r) => (r.status === 200 ? r.json() : null)).then((p) => { if (p) send('visitor_place', p); }).catch(() => {});

  const part = (el) => el.closest('section[id], article[id]')?.id;
  const tried = new Set();

  document.addEventListener('click', (e) => {
    const model = e.target.closest?.('.model');
    if (model && !tried.has(model) && e.target.closest('button, input')) { tried.add(model); send('model_used', { part: part(model) }); }
    const a = e.target.closest?.('a[href]'); if (!a) return;
    const href = a.getAttribute('href');
    if (/^specs\/.+\.pdf$/.test(href)) send('spec_pdf_opened', { part: href.slice(6, -4) });
    else if (href.startsWith('mailto:')) send('contact_clicked', { page: location.pathname });
    else if (/#contact$/.test(href)) send('contact_button', { page: location.pathname });
    else if (/^https:\/\/astrotestlab\.com/.test(href)) send('main_site_opened');
  }, true);

  // The form opens the visitor's own email app. Count that it happened, not what they wrote.
  const form = document.getElementById('form');
  form?.addEventListener('submit', () => setTimeout(() => {
    if (!form.querySelector('[aria-invalid="true"]')) send('contact_email_opened');
  }));
}
