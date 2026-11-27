export function element(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text != null) item.textContent = text;
  return item;
}

export function externalLink(label, url) {
  const link = element('a', '', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

export function renderHome(view, data, site) {
  const name = element('h1', '', site.name);
  name.id = 'gx-name';
  const chineseName = element('span', 'gx-cn', site.chineseName);
  chineseName.lang = 'zh-Hans';
  const names = element('div', 'gx-name');
  names.append(name, chineseName);

  const introduction = element('p', 'gx-intro');
  introduction.id = 'about-me';
  for (const segment of data.intro) {
    introduction.append(segment.emphasis
      ? element('strong', '', segment.text)
      : document.createTextNode(segment.text));
  }
  const links = element('div', 'gx-links');
  links.append(...site.links.map(({ label, href }) => externalLink(label, href)));
  const information = element('div');
  information.append(names, element('p', 'gx-position', site.position),
    element('p', 'gx-affiliation', site.affiliation), introduction, links);
  const portrait = element('img', 'gx-portrait');
  portrait.src = data.portrait.src;
  portrait.alt = data.portrait.alt;
  portrait.width = data.portrait.width;
  portrait.height = data.portrait.height;
  view.querySelector('#welcome').replaceChildren(information, portrait);

  for (const [key, headingId] of [['publications', 'gx-latest-pubs'], ['news', 'gx-latest-news']]) {
    const section = data[key];
    const heading = element('h2', '', section.title);
    heading.id = headingId;
    const link = element('a', '', section.linkLabel + ' ');
    link.href = section.href;
    const arrow = element('span', '', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    view.querySelector('[data-section-title="' + key + '"]').replaceChildren(heading, link);
  }
}

export function renderResearch(view, data) {
  const directions = view.querySelector('#research');
  directions.querySelector('h2').textContent = data.directions.heading;
  directions.querySelector('.gx-details-list').replaceChildren(...data.directions.entries.map((direction) => {
    const article = element('article', 'gx-topic');
    const papers = element('div', 'gx-paged-results');
    papers.dataset.topic = direction.topic;
    papers.setAttribute('aria-label', direction.papersLabel);
    const results = element('div', 'gx-topic-results');
    results.append(papers);
    article.append(element('h3', '', direction.title),
      element('p', 'gx-topic-description', direction.description), results);
    return article;
  }));

  const grants = view.querySelector('[data-section="grants"]');
  grants.querySelector('h2').textContent = data.grants.heading;
  grants.querySelector('.gx-details-list').replaceChildren(...data.grants.entries.map((grant) => {
    const article = element('article');
    if (grant.id) article.id = grant.id;
    const metadata = [grant.year, grant.program, grant.role, grant.funding].filter(Boolean).join(' · ');
    article.append(element('h3', '', grant.title), element('p', '', metadata));
    if (grant.description) article.append(element('p', '', grant.description));
    return article;
  }));

  const patents = view.querySelector('[data-section="patents"]');
  patents.querySelector('h2').textContent = data.patents.heading;
  patents.querySelector('.gx-details-list').replaceChildren(...data.patents.entries.map((patent) => {
    const item = element('li');
    const metadata = element('p', '', 'Filed ' + patent.filingYear + ' · ' + patent.number);
    if (patent.href) {
      metadata.append(document.createTextNode(' · '),
        externalLink('Patent record · ' + patent.publicationNumber, patent.href));
    }
    item.append(element('h3', '', patent.title), metadata);
    if (patent.description) item.append(element('p', '', patent.description));
    return item;
  }));
}

export function renderAbout(view, data) {
  for (const key of ['education', 'experience']) {
    const section = view.querySelector('[data-section="' + key + '"]');
    section.querySelector('h2').textContent = data[key].heading;
    section.querySelector('ol').replaceChildren(...data[key].entries.map((entry) => {
      const item = element('li');
      item.append(element('h3', '', entry.title),
        element('p', '', [entry.dates, entry.institution].filter(Boolean).join(' · ')));
      if (entry.description) item.append(element('p', '', entry.description));
      return item;
    }));
  }

  const service = view.querySelector('[data-section="service"]');
  service.replaceChildren(element('h2', '', data.service.heading), ...data.service.groups.map((group) => {
    const block = element('div', 'gx-service-group');
    const list = element('ul', 'gx-list gx-service-list');
    list.append(...group.records.map((record) => {
      const item = element('li');
      const date = element(record.year ? 'time' : 'span', 'gx-service-date', record.year || record.dates);
      if (record.year) date.dateTime = record.year;
      item.append(date);
      if (record.year || record.items.length !== 1) {
        const venues = element('ul', 'gx-list gx-venues');
        venues.append(...record.items.map((venue) => element('li', '', venue)));
        item.append(venues);
      } else {
        item.append(element('span', '', record.items[0]));
      }
      return item;
    }));
    block.append(element('h3', '', group.heading), list);
    return block;
  }));
}
