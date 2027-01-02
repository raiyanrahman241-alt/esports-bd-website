/**
 * E-SPORTS BANGLADESH (ESBD) — SHARED HUBS CONTROLLER (/partners & /campus)
 * Wires sponsor & university inquiry forms directly to POST /api/contact
 * and powers 1-click PDF Media Kit export.
 */
(function () {
  'use strict';

  function bindInquiryForm(formId, statusId, defaultSubject) {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const origText = btn ? btn.textContent : '';
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Submitting...';
      }
      status.className = 'hub-status';
      status.textContent = '';

      const fd = new FormData(form);
      const tier = fd.get('tier') || '';
      const title = fd.get('gameTitle') || '';
      const rawMessage = String(fd.get('message') || '').trim();
      const extraMeta = [tier && `Package/Format: ${tier}`, title && `Titles: ${title}`]
        .filter(Boolean)
        .join(' | ');

      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        company: String(fd.get('company') || '').trim(),
        subject: String(fd.get('subject') || defaultSubject),
        message: extraMeta ? `[${extraMeta}]\n${rawMessage}` : rawMessage,
      };

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.error) {
          throw new Error(data.error || 'Could not submit right now.');
        }
        status.className = 'hub-status ok';
        status.textContent =
          data.message || 'Inquiry received! The ESBD partnerships team will reach out shortly.';
        form.reset();
      } catch (err) {
        status.className = 'hub-status err';
        status.textContent =
          'Submission failed right now. Please email sumit@e-sportsbd.com or call +8801828617744.';
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = origText;
        }
      }
    });
  }

  async function syncLivePartners() {
    const grid = document.querySelector('.hub-logo-grid');
    if (!grid) return;
    try {
      const res = await fetch('/api/partners?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.partners) || !data.partners.length) return;
      const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      grid.innerHTML = data.partners
        .map((p) => {
          const inner = p.logoUrl
            ? `<img src="${esc(p.logoUrl)}" alt="${esc(p.name)}" title="${esc(p.name)}${p.tier ? ' · ' + esc(p.tier) : ''}" />`
            : `<span style="font-family:var(--esbd-font-mono);font-size:0.72rem;font-weight:700;">${esc(p.name)}</span>`;
          return p.website
            ? `<a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer" class="hub-logo-tile" title="${esc(p.name)}">${inner}</a>`
            : `<div class="hub-logo-tile" title="${esc(p.name)}">${inner}</div>`;
        })
        .join('');
    } catch (_) {}
  }

  function init() {
    const yearEl = document.getElementById('hub-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    document.querySelectorAll('[data-print-deck]').forEach((btn) => {
      btn.addEventListener('click', () => window.print());
    });

    bindInquiryForm('partner-inquiry-form', 'partner-form-status', 'Brand Sponsorship Inquiry');
    bindInquiryForm('campus-inquiry-form', 'campus-form-status', 'University Campus Tournament Request');
    syncLivePartners();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
