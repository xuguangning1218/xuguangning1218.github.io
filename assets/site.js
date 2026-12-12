import { element, externalLink, renderAbout, renderHome, renderResearch } from './page-content.js';

(() => {
  'use strict';

  const view = document.querySelector('#gx-preview main [data-view]');
  if (view && window.location.hostname === 'xuguangning1218.github.io') {
    const measurementId = 'G-TEEXQM742D';
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    const analytics = document.createElement('script');
    analytics.async = true;
    analytics.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(analytics);
  }

  const headerReady = loadHeader().catch((error) => {
    console.error('Could not load navigation', error);
  });
  const site = readData('site', 'object');
  site.then(renderSite).catch((error) => {
    console.error('Could not load site information', error);
  });
  if (!view) return;

  const list = (name) => view.querySelector('[data-list="' + name + '"]');
  const pager = (name) => view.querySelector('[data-pager="' + name + '"]');
  const paths = {
    home: '/',
    research: '/research/',
    publications: '/publications/',
    teaching: '/teaching/',
    news: '/allnews.html',
    about: '/about/'
  };
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });

  async function loadHeader() {
    const header = document.querySelector('[data-site-header]');
    if (!header) return;

    const response = await fetch('/assets/header.html');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    header.innerHTML = await response.text();

    const page = view?.dataset.view;
    const activeLink = [...header.querySelectorAll('nav a[data-page]')]
      .find((link) => link.dataset.page === page);
    activeLink?.setAttribute('aria-current', 'page');
  }

  async function renderSite(profile) {
    document.querySelector('[data-site-footer]').textContent = [profile.name, profile.footerAffiliation].filter(Boolean).join(' · ');
    document.querySelector('[data-site-location]').textContent = profile.location;

    const page = view?.dataset.view;
    const fullName = [profile.name, profile.chineseName].filter(Boolean).join(' ');
    document.title = page === 'home' ? fullName : document.title + ' | ' + profile.name;
    const description = document.querySelector('meta[name="description"]');
    if (description && profile.descriptions?.[page]) description.content = profile.descriptions[page];

    await headerReady;
    const brand = document.querySelector('[data-site-brand]');
    if (brand) {
      brand.querySelector('[data-site-name]').textContent = profile.name;
      brand.setAttribute('aria-label', profile.name + ' home');
    }
  }

  function pageLink(label, page, anchor) {
    const link = element('a', '', label);
    link.href = paths[page] + (anchor ? '#' + encodeURIComponent(anchor) : '');
    return link;
  }

  function message(target, text) {
    const tag = /^(UL|OL)$/.test(target.tagName) ? 'li' : 'p';
    return element(tag, 'gx-content-note', text);
  }

  async function readData(dataset, type) {
    const response = await fetch('/assets/data/' + dataset + '.json');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    const valid = type === 'object'
      ? data && typeof data === 'object' && !Array.isArray(data)
      : Array.isArray(data);
    if (!valid) throw new Error('Unexpected data format: ' + dataset);
    return data;
  }

  async function populate(targets, dataset, render, type = 'list') {
    const availableTargets = targets.filter(Boolean);
    if (!availableTargets.length) return;

    try {
      await render(await readData(dataset, type));
    } catch (error) {
      for (const target of availableTargets) {
        const notice = message(target, 'Could not load ' + dataset + '. Please try again later.');
        notice.setAttribute('role', 'status');
        if (target === view) target.prepend(notice);
        else target.replaceChildren(notice);
      }
      console.error('Could not load ' + dataset, error);
    }
  }

  function paperYear(paper) {
    return String(paper.acceptance?.year || paper.year || paper.conference?.year || '');
  }

  function paperDate(paper) {
    return paper.acceptance?.date || paper.acceptance?.announcementDate || paper.date
      || paper.conference?.startDate || paperYear(paper);
  }

  function sortPapers(papers) {
    return [...papers].sort((left, right) =>
      Number(paperYear(right)) - Number(paperYear(left)) || paperDate(right).localeCompare(paperDate(left))
    );
  }

  function sortNews(news) {
    return [...news].sort((left, right) => Date.parse(right.date) - Date.parse(left.date));
  }

  function paperActions(paper) {
    const links = element('div', 'gx-links');
    if (paper.paper) {
      links.append(externalLink('Paper', paper.paper));
    } else {
      const unavailable = element('span', 'gx-paper-unavailable', 'Paper');
      unavailable.setAttribute('role', 'link');
      unavailable.setAttribute('aria-disabled', 'true');
      unavailable.title = 'Paper link not yet available';
      links.append(unavailable);
    }
    if (paper.code) links.append(externalLink('Code', paper.code));
    if (paper.slides) links.append(externalLink('Slides', paper.slides));
    if (paper.talk) links.append(externalLink('Talk', paper.talk));
    if (!paper.bib) return links;

    const citation = element('details', 'gx-cite');
    const summary = element('summary', '', 'Cite');
    const bib = element('pre', '', paper.bib);
    const copy = element('button', '', 'Copy BibTeX');
    copy.type = 'button';
    const status = element('span', 'gx-content-note');
    status.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(paper.bib);
        status.textContent = ' Copied';
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(bib);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        status.textContent = ' Use your copy shortcut to copy the citation.';
      }
    });
    citation.append(summary, bib, copy, status);
    links.append(citation);
    return links;
  }

  function paperMeta(paper, className) {
    const meta = element('p', className);
    const venue = [paper.venue, paper.conference?.year, paper.conference?.track].filter(Boolean).join(' ');
    const accepted = Boolean(paper.acceptance?.year);
    const year = paperYear(paper);
    meta.textContent = venue;
    if (year) {
      const yearLabel = element('time', '', year);
      yearLabel.dateTime = year;
      meta.append(document.createTextNode(accepted ? ' · Accepted ' : ' · '), yearLabel);
    }
    if (paper.status && !(accepted && paper.status === 'Accepted')) {
      meta.append(document.createTextNode(' · ' + paper.status));
    }
    return meta;
  }

  function paperFigure(paper, compact) {
    const figure = element('figure', 'gx-figure');
    const image = element('img');
    image.loading = compact ? 'eager' : 'lazy';
    const showPlaceholder = () => {
      figure.classList.add('gx-figure--document');
      figure.setAttribute('aria-hidden', 'true');
      image.alt = '';
      image.src = '/assets/paper-placeholder.png';
    };

    if (paper.image) {
      image.alt = 'Method figure for ' + (paper.short || paper.title);
      image.addEventListener('error', showPlaceholder, { once: true });
      image.src = paper.image;
    } else {
      showPlaceholder();
    }
    figure.append(image);
    return figure;
  }

  function paperCard(paper, compact, legacyAnchor, publicationName) {
    const row = element('article', 'gx-work');
    if (!compact) row.id = paper.id;

    const body = element('div', 'gx-work-body');
    if (legacyAnchor) {
      const marker = element('span');
      marker.id = legacyAnchor;
      marker.setAttribute('aria-hidden', 'true');
      marker.style.display = 'block';
      body.append(marker);
    }
    body.append(element('h3', '', paper.title), paperMeta(paper, 'gx-meta'));
    if (!compact) {
      const authors = element('p', 'gx-authors');
      const corresponding = new Set(paper.correspondingAuthors ?? []);
      paper.authors.split(',').forEach((author, index) => {
        const name = author.trim();
        if (index > 0) authors.append(', ');
        authors.append(name === publicationName ? element('strong', '', name) : name);
        if (corresponding.has(name)) {
          const marker = element('sup', '', '*');
          marker.title = 'Corresponding author';
          authors.append(marker);
        }
      });
      body.append(authors);
    }
    body.append(element('p', 'gx-summary', paper.summary), paperActions(paper));
    row.append(paperFigure(paper, compact), body);
    return row;
  }

  function renderPublications(target, papers, publicationName) {
    const yearGroups = new Map();
    const legacyAnchors = new Set(['journal', 'conference']);
    for (const paper of sortPapers(papers)) {
      const year = paperYear(paper);
      if (!yearGroups.has(year)) {
        const group = element('section', 'gx-year-group');
        const heading = element('h2', 'gx-year-label', year || 'Year pending');
        const cards = element('div', 'gx-year-papers');
        heading.id = 'gx-year-' + (year || 'pending');
        group.setAttribute('aria-labelledby', heading.id);
        group.append(heading, cards);
        yearGroups.set(year, { group, cards });
      }
      const anchor = legacyAnchors.delete(paper.kind) ? paper.kind : undefined;
      yearGroups.get(year).cards.append(paperCard(paper, false, anchor, publicationName));
    }

    const groups = [...yearGroups.values()].map(({ group }) => group);
    target.replaceChildren(...(groups.length ? groups : [message(target, 'No publications yet.')]));

    scrollToHash(target);
  }

  async function scrollToHash(target) {
    // The shared header can change the target's position while it loads.
    await headerReady;
    if (!window.location.hash) return;
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    const destination = document.getElementById(id);
    if (destination && target.contains(destination)) destination.scrollIntoView();
  }

  function researchPaper(paper) {
    const row = element('li');
    row.append(pageLink(paper.title, 'publications', paper.id), paperMeta(paper, 'gx-topic-meta'));
    return row;
  }

  function newsRow(item) {
    const row = element('li', 'gx-news-item');
    const date = new Date(item.date);
    const dateLabel = Number.isNaN(date.getTime()) ? item.date : dateFormatter.format(date);
    const time = element('time', '', dateLabel);
    time.dateTime = item.date;
    const paragraph = element('p');
    const page = item.page || (item.paper ? 'publications' : item.anchor && 'research');
    if (item.label && page && Object.hasOwn(paths, page)) {
      paragraph.append(pageLink(item.label, page, item.paper || item.anchor), document.createTextNode(item.text));
    } else {
      paragraph.textContent = item.text;
    }
    const references = item.references ?? (item.reference
      ? [{ label: item.referenceLabel || 'Read more', href: item.reference }]
      : []);
    references.forEach(({ label, href }, index) => {
      paragraph.append(document.createTextNode(index === 0 ? ' ' : ' · '), externalLink(label, href));
    });
    row.append(time, paragraph);
    return row;
  }

  function teachingRow(record) {
    const entry = element('article');
    const term = [record.term, record.role, record.level, record.institution].filter(Boolean).join(' · ');
    entry.append(element('h3', '', record.course), element('p', 'gx-content-note', term));
    if (record.role !== 'Instructor') return entry;

    const metrics = element('dl', 'gx-teaching-metrics');
    const responseRate = record.responses == null || !record.students
      ? null
      : (record.responses / record.students * 100).toFixed(2) + '%';
    const rating = record.rating == null ? null : record.rating.toFixed(2) + ' / 5.00';
    for (const [label, value] of [
      ['Students', record.students],
      ['Evaluation responses', record.responses],
      ['Response rate', responseRate],
      ['Rating', rating]
    ]) {
      const item = element('div');
      item.append(element('dt', '', label), element('dd', value == null ? 'gx-placeholder' : '', value ?? 'Pending'));
      metrics.append(item);
    }
    entry.append(metrics);
    return entry;
  }

  function teachingSections(records) {
    const sections = new Map();
    for (const record of records) {
      if (!sections.has(record.role)) {
        const section = element('section', 'gx-teaching-group');
        const heading = record.role === 'Instructor' ? 'Courses Taught' : 'Teaching Assistantships';
        section.append(element('h2', '', heading), element('div', 'gx-details-list'));
        sections.set(record.role, section);
      }
      sections.get(record.role).lastElementChild.append(teachingRow(record));
    }
    return [...sections.values()];
  }

  function paginate(target, controls, entries, { size, render, tag = 'div', classes = '', empty }) {
    const pageViews = [];
    // The stacked grid keeps the tallest page in the layout at the current width.
    for (let start = 0; start < Math.max(1, entries.length); start += size) {
      const page = element(tag, ('gx-page-view ' + classes).trim());
      page.append(...(entries.length ? render(entries.slice(start, start + size)) : [message(page, empty)]));
      pageViews.push(page);
    }
    target.replaceChildren(...pageViews);

    const previous = controls?.querySelector('[data-step="-1"]');
    const next = controls?.querySelector('[data-step="1"]');
    const status = controls?.querySelector('[data-page-status]');
    let active = 0;
    function showPage(index) {
      active = Math.max(0, Math.min(index, pageViews.length - 1));
      pageViews.forEach((page, index) => {
        const inactive = index !== active;
        page.toggleAttribute('inert', inactive);
        page.setAttribute('aria-hidden', String(inactive));
      });
      if (status) status.textContent = 'Page ' + (active + 1) + ' of ' + pageViews.length;
      if (previous) previous.disabled = active === 0;
      if (next) next.disabled = active === pageViews.length - 1;
    }

    previous?.addEventListener('click', () => {
      showPage(active - 1);
      if (previous.disabled && next && !next.disabled) next.focus({ preventScroll: true });
    });
    next?.addEventListener('click', () => {
      showPage(active + 1);
      if (next.disabled && previous && !previous.disabled) previous.focus({ preventScroll: true });
    });
    showPage(0);
  }

  function setupResearch() {
    const targets = [...view.querySelectorAll('[data-topic]')];
    const template = view.querySelector('#gx-topic-pager');
    return populate(targets, 'publications', (papers) => {
      const sorted = sortPapers(papers);
      for (const target of targets) {
        const topic = target.dataset.topic;
        let controls = pager(topic);
        if (!controls && template?.content.firstElementChild) {
          controls = template.content.firstElementChild.cloneNode(true);
          controls.dataset.pager = topic;
          const label = target.getAttribute('aria-label');
          if (label) controls.setAttribute('aria-label', 'Pages for ' + label.toLowerCase());
          target.after(controls);
        }
        target.setAttribute('role', 'group');
        paginate(target, controls, sorted.filter((paper) => paper.topic === topic), {
          size: 3,
          render: (papers) => papers.map(researchPaper),
          tag: 'ul',
          classes: 'gx-list gx-topic-papers',
          empty: 'No related publications yet.'
        });
      }
    });
  }

  function renderLatest(target, entries, render, empty) {
    const latest = entries.slice(0, 3).map(render);
    target.replaceChildren(...(latest.length ? latest : [message(target, empty)]));
  }

  switch (view.dataset.view) {
    case 'home': {
      const papers = list('latest-papers');
      const news = list('latest-news');
      Promise.all([
        populate([view], 'home', async (data) => renderHome(view, data, await site), 'object'),
        populate([papers], 'publications', (entries) => {
          renderLatest(papers, sortPapers(entries), (paper) => paperCard(paper, true), 'No publications yet.');
        }),
        populate([news], 'news', (entries) => {
          renderLatest(news, sortNews(entries), newsRow, 'No news yet.');
        })
      ]).then(() => scrollToHash(view));
      break;
    }
    case 'research':
      populate([view], 'research', async (data) => {
        renderResearch(view, data);
        await setupResearch();
        scrollToHash(view);
      }, 'object');
      break;
    case 'publications': {
      const papers = list('papers');
      populate([papers], 'publications', async (entries) => {
        const profile = await site.catch(() => null);
        renderPublications(papers, entries, profile?.publicationName);
      });
      break;
    }
    case 'teaching': {
      const teaching = list('teaching');
      populate([teaching], 'teaching', (entries) => paginate(teaching, pager('teaching'), entries, {
        size: 20,
        render: teachingSections,
        empty: 'No teaching records yet.'
      }));
      break;
    }
    case 'news': {
      const news = list('news');
      populate([news], 'news', (entries) => paginate(news, pager('news'), sortNews(entries), {
        size: 10,
        render: (entries) => entries.map(newsRow),
        tag: 'ul',
        classes: 'gx-list',
        empty: 'No news yet.'
      }));
      break;
    }
    case 'about':
      populate([view], 'about', (data) => {
        renderAbout(view, data);
        scrollToHash(view);
      }, 'object');
      break;
  }
})();
