(() => {
  'use strict';

  if (window.location.hostname === 'xuguangning1218.github.io') {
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

  const view = document.querySelector('#gx-preview main [data-view]');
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

  function element(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text != null) item.textContent = text;
    return item;
  }

  function externalLink(label, url) {
    const link = element('a', '', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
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

  async function populate(targets, dataset, render) {
    const availableTargets = targets.filter(Boolean);
    if (!availableTargets.length) return;

    try {
      const response = await fetch('/assets/data/' + dataset + '.json');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const entries = await response.json();
      if (!Array.isArray(entries)) throw new Error('Expected an array of entries');
      render(entries);
    } catch (error) {
      for (const target of availableTargets) {
        const notice = message(target, 'Could not load ' + dataset + '. Please try again later.');
        notice.setAttribute('role', 'status');
        target.replaceChildren(notice);
      }
      console.error('Could not load ' + dataset, error);
    }
  }

  function sortPapers(papers) {
    return [...papers].sort((left, right) =>
      Number(right.year) - Number(left.year) ||
      String(right.date || right.year).localeCompare(String(left.date || left.year))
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
    const year = element('time', '', paper.year);
    year.dateTime = paper.year;
    meta.append(document.createTextNode(paper.venue + ' · '), year);
    if (paper.status) meta.append(document.createTextNode(' · ' + paper.status));
    return meta;
  }

  function paperFigure(paper, compact) {
    const figure = element('figure', 'gx-figure');
    const showPlaceholder = () => {
      figure.classList.add('gx-figure--document');
      figure.setAttribute('aria-hidden', 'true');
      const documentPreview = element('span', 'gx-document-preview');
      documentPreview.append(element('span', 'gx-document-rule'));
      figure.replaceChildren(documentPreview);
    };

    if (paper.image) {
      const image = element('img');
      image.alt = 'Method figure for ' + (paper.short || paper.title);
      image.loading = compact ? 'eager' : 'lazy';
      image.addEventListener('error', showPlaceholder, { once: true });
      image.src = paper.image;
      figure.append(image);
    } else {
      showPlaceholder();
    }
    return figure;
  }

  function paperCard(paper, compact, legacyAnchor) {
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
      const parts = paper.authors.split('Guangning Xu');
      parts.forEach((part, index) => {
        if (index > 0) authors.append(element('strong', '', 'Guangning Xu'));
        authors.append(document.createTextNode(part));
      });
      body.append(authors);
    }
    body.append(element('p', 'gx-summary', paper.summary), paperActions(paper));
    row.append(paperFigure(paper, compact), body);
    return row;
  }

  function renderPublications(target, papers) {
    const yearGroups = new Map();
    const legacyAnchors = new Set(['journal', 'conference']);
    for (const paper of sortPapers(papers)) {
      if (!yearGroups.has(paper.year)) {
        const group = element('section', 'gx-year-group');
        const heading = element('h2', 'gx-year-label', paper.year);
        const cards = element('div', 'gx-year-papers');
        heading.id = 'gx-year-' + paper.year;
        group.setAttribute('aria-labelledby', heading.id);
        group.append(heading, cards);
        yearGroups.set(paper.year, { group, cards });
      }
      const anchor = legacyAnchors.delete(paper.kind) ? paper.kind : undefined;
      yearGroups.get(paper.year).cards.append(paperCard(paper, false, anchor));
    }

    const groups = [...yearGroups.values()].map(({ group }) => group);
    target.replaceChildren(...(groups.length ? groups : [message(target, 'No publications yet.')]));

    // A direct link can reach the page before its publication cards are loaded.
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
    if (item.reference) {
      paragraph.append(document.createTextNode(' '), externalLink(item.referenceLabel || 'Read more', item.reference));
    }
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
    populate(targets, 'publications', (papers) => {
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
      populate([papers], 'publications', (entries) => {
        renderLatest(papers, sortPapers(entries), (paper) => paperCard(paper, true), 'No publications yet.');
      });
      populate([news], 'news', (entries) => {
        renderLatest(news, sortNews(entries), newsRow, 'No news yet.');
      });
      break;
    }
    case 'research':
      setupResearch();
      break;
    case 'publications': {
      const papers = list('papers');
      populate([papers], 'publications', (entries) => renderPublications(papers, entries));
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
  }
})();
