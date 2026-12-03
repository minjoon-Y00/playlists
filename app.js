const composers = [
  {key: 'vivaldi', name: 'Antonio Vivaldi', born: 1678, aliases: ['Vivaldi']},
  {key: 'rameau', name: 'Jean-Philippe Rameau', born: 1683, aliases: ['Rameau']},
  {key: 'bach', name: 'Johann Sebastian Bach', born: 1685, aliases: ['J.S.Bach']},
  {key: 'handel', name: 'George Frideric Handel', born: 1685, aliases: ['Handel']},
  {key: 'scarlatti', name: 'Domenico Scarlatti', born: 1685, aliases: ['D.Scarlatti']},
  {key: 'haydn', name: 'Joseph Haydn', born: 1732, aliases: ['Haydn']},
  {key: 'mozart', name: 'Wolfgang Amadeus Mozart', born: 1756, aliases: ['Mozart']},
  {key: 'beethoven', name: 'Ludwig van Beethoven', born: 1770, aliases: ['Beethoven']},
  {key: 'weber', name: 'Carl Maria von Weber', born: 1786, aliases: ['Weber']},
  {key: 'schubert', name: 'Franz Schubert', born: 1797, aliases: ['Schubert']},
  {key: 'berlioz', name: 'Hector Berlioz', born: 1803, aliases: ['Berlioz']},
  {key: 'mendelssohn', name: 'Felix Mendelssohn', born: 1809, aliases: ['Mendelssohn', 'Mendenssohn']},
  {key: 'chopin', name: 'Frédéric Chopin', born: 1810, aliases: ['Chopin']},
  {key: 'schumann', name: 'Robert Schumann', born: 1810, aliases: ['Schumann']},
  {key: 'liszt', name: 'Franz Liszt', born: 1811, aliases: ['Liszt']},
  {key: 'brahms', name: 'Johannes Brahms', born: 1833, aliases: ['Brahms']},
  {key: 'saint-saens', name: 'Camille Saint-Saëns', born: 1835, aliases: ['Saint-Saëns']},
  {key: 'bizet', name: 'Georges Bizet', born: 1838, aliases: ['Bizet']},
  {key: 'tchaikovsky', name: 'Pyotr Ilyich Tchaikovsky', born: 1840, aliases: ['Tchaikovsky']},
  {key: 'sarasate', name: 'Pablo de Sarasate', born: 1844, aliases: ['Sarasate']},
  {key: 'faure', name: 'Gabriel Fauré', born: 1845, aliases: ['Fauré']},
  {key: 'albeniz', name: 'Isaac Albéniz', born: 1860, aliases: ['Albéniz']},
  {key: 'debussy', name: 'Claude Debussy', born: 1862, aliases: ['Debussy']},
  {key: 'scriabin', name: 'Alexander Scriabin', born: 1872, aliases: ['Scriabin']},
  {key: 'rachmaninoff', name: 'Sergei Rachmaninoff', born: 1873, aliases: ['Rachmaninoff']},
  {key: 'ravel', name: 'Maurice Ravel', born: 1875, aliases: ['Ravel']},
  {key: 'prokofiev', name: 'Sergei Prokofiev', born: 1891, aliases: ['Prokofiev']},
  {key: 'shostakovich', name: 'Dmitri Shostakovich', born: 1906, aliases: ['Shostakovich']},
]

const state = {
  playlists: [],
  composerGroups: [],
  themes: [],
  query: '',
  filter: 'all',
}

const elements = {
  playlistCount: document.querySelector('#playlist-count'),
  composerCount: document.querySelector('#composer-count'),
  themeCount: document.querySelector('#theme-count'),
  search: document.querySelector('#playlist-search'),
  filterButtons: [...document.querySelectorAll('[data-filter]')],
  composerSection: document.querySelector('#composer-section'),
  composerGrid: document.querySelector('#composer-grid'),
  composerEmpty: document.querySelector('#composer-empty'),
  themeSection: document.querySelector('#theme-section'),
  themeGrid: document.querySelector('#theme-grid'),
  themeEmpty: document.querySelector('#theme-empty'),
  loadError: document.querySelector('#load-error'),
}

function parsePlaylists(source) {
  const entries = []
  const pattern = /Playlist thumbnail:\s*(.+)\r?\n(https:\/\/www\.youtube\.com\/playlist\?list=[^\s]+)/g
  let match = null

  while ((match = pattern.exec(source)) !== null) {
    entries.push({
      title: match[1].trim(),
      url: match[2].trim(),
      sourceOrder: entries.length,
    })
  }
  return entries
}

function composerForTitle(title) {
  const normalizedTitle = title.toLocaleLowerCase()
  return composers.find((composer) => composer.aliases.some((alias) =>
    normalizedTitle.startsWith(alias.toLocaleLowerCase()),
  ))
}

function shortPlaylistTitle(title, composer) {
  for (const alias of composer.aliases) {
    if (title.toLocaleLowerCase().startsWith(alias.toLocaleLowerCase())) {
      return title
        .slice(alias.length)
        .replace(/^\s*:\s*/, '')
        .replace(/^Masterpices$/i, 'Masterpieces')
        .replace(/^Symphonoies$/i, 'Symphonies')
        .replace(/^48 Song Without Words$/i, '48 Songs Without Words')
        .trim()
    }
  }
  return title
}

function groupPlaylists(playlists) {
  const composerGroups = composers
    .map((composer) => {
      const matches = playlists
        .filter((playlist) => composerForTitle(playlist.title)?.key === composer.key)
        .map((playlist) => ({
          ...playlist,
          displayTitle: shortPlaylistTitle(playlist.title, composer),
        }))
      const masterpiece = matches.find((playlist) => /masterpi/i.test(playlist.title)) || null

      return {
        ...composer,
        playlists: matches,
        masterpiece,
        children: matches.filter((playlist) => playlist !== masterpiece),
      }
    })
    .filter((composer) => composer.playlists.length > 0)
    .sort((a, b) => a.born - b.born || a.name.localeCompare(b.name))

  const themes = playlists
    .filter((playlist) => !composerForTitle(playlist.title))
    .sort((a, b) => a.sourceOrder - b.sourceOrder)

  return {composerGroups, themes}
}

function createElement(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function createPlaylistLink(playlist, className) {
  const link = createElement('a', className)
  link.href = playlist.url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.setAttribute('aria-label', `Open ${playlist.displayTitle || playlist.title} on YouTube`)
  return link
}

function createComposerCard(group) {
  const card = createElement('article', 'composer-card')
  const header = createElement('header', 'composer-header')
  const identity = createElement('div')
  identity.append(createElement('span', 'birth-year', String(group.born)))
  identity.append(createElement('h3', '', group.name))
  header.append(identity, createElement('span', 'playlist-count', String(group.playlists.length)))
  card.append(header)

  if (group.masterpiece) {
    const link = createPlaylistLink(group.masterpiece, 'masterpiece-link')
    const copy = createElement('span', 'masterpiece-copy')
    copy.append(createElement('small', '', 'ESSENTIAL COLLECTION'))
    copy.append(createElement('strong', '', group.masterpiece.displayTitle))
    link.append(createElement('span', 'play-mark'), copy)
    card.append(link)
  }

  if (group.children.length) {
    const list = createElement('div', `nested-playlists${group.masterpiece ? '' : ' without-masterpiece'}`)
    group.children.forEach((playlist) => {
      const link = createPlaylistLink(playlist)
      link.append(createElement('span', '', playlist.displayTitle))
      link.append(createElement('span', 'mini-play', '▶'))
      list.append(link)
    })
    card.append(list)
  }

  return card
}

function createThemeCard(playlist) {
  const link = createPlaylistLink(playlist, 'theme-card')
  link.append(createElement('strong', '', playlist.title))
  link.append(createElement('span', 'play-mark'))
  return link
}

function matchesQuery(text) {
  return text.toLocaleLowerCase().includes(state.query)
}

function render() {
  const composerGroups = state.query
    ? state.composerGroups.filter((group) =>
        matchesQuery(group.name)
        || group.playlists.some((playlist) => matchesQuery(playlist.title)),
      )
    : state.composerGroups
  const themes = state.query
    ? state.themes.filter((playlist) => matchesQuery(playlist.title))
    : state.themes

  elements.composerSection.hidden = state.filter === 'themes'
  elements.themeSection.hidden = state.filter === 'composers'

  elements.composerGrid.replaceChildren(...composerGroups.map(createComposerCard))
  elements.themeGrid.replaceChildren(...themes.map(createThemeCard))
  elements.composerEmpty.hidden = composerGroups.length > 0
  elements.themeEmpty.hidden = themes.length > 0
}

function setFilter(filter) {
  state.filter = filter
  elements.filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', String(active))
  })
  render()
}

async function initialize() {
  try {
    const response = await fetch('./playlists', {cache: 'no-store'})
    if (!response.ok) throw new Error(`Playlist request failed: ${response.status}`)

    state.playlists = parsePlaylists(await response.text())
    const grouped = groupPlaylists(state.playlists)
    state.composerGroups = grouped.composerGroups
    state.themes = grouped.themes

    elements.playlistCount.textContent = String(state.playlists.length)
    elements.composerCount.textContent = String(state.composerGroups.length)
    elements.themeCount.textContent = String(state.themes.length)
    render()
  }
  catch (error) {
    console.error(error)
    elements.loadError.hidden = false
    elements.composerSection.hidden = true
    elements.themeSection.hidden = true
  }
}

elements.search.addEventListener('input', (event) => {
  state.query = event.target.value.trim().toLocaleLowerCase()
  render()
})

elements.filterButtons.forEach((button) => {
  button.addEventListener('click', () => setFilter(button.dataset.filter))
})

initialize()
