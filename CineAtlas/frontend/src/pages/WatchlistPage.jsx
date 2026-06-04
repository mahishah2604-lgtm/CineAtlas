import { useEffect, useMemo, useState } from 'react'
import { BookmarkPlus, FolderPlus, Trash2 } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import MoviePoster from '../components/MoviePoster'
import PageHeader from '../components/ui/PageHeader'
import SectionHeader from '../components/ui/SectionHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext.jsx'
import { communityApi, movieApi } from '../services/api.js'

const entryDefaults = {
  movie_id: '',
  status: 'watchlist',
  watched: false,
  priority: 3,
  folder: 'Inbox',
  tags: [],
  list_ids: [],
}

export default function WatchlistPage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [folderFilter, setFolderFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [sortBy, setSortBy] = useState('priority')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showListModal, setShowListModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [formState, setFormState] = useState(entryDefaults)
  const [listForm, setListForm] = useState({ name: '', description: '', visibility: 'private', tags: '' })

  const loadWatchlist = async () => {
    if (!token) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const response = await movieApi.myWatchlist()
      setData(response)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWatchlist()
  }, [token])

  useEffect(() => {
    let ignore = false
    if (!showAddModal || !searchQuery.trim()) {
      setSearchResults([])
      return undefined
    }
    const timer = window.setTimeout(() => {
      movieApi.search(searchQuery).then((response) => {
        if (!ignore) setSearchResults(response.items || [])
      }).catch(() => {
        if (!ignore) setSearchResults([])
      })
    }, 200)
    return () => {
      ignore = true
      window.clearTimeout(timer)
    }
  }, [searchQuery, showAddModal])
const stats = useMemo(() => {
  const entries = data?.entries || []

  return {
    total: entries.length,
    averageRating:
      entries.length > 0
        ? (
            entries.reduce(
              (sum, entry) => sum + Number(entry.movie?.rating || 0),
              0
            ) / entries.length
          ).toFixed(1)
        : 0,
    watched: entries.filter((entry) => entry.watched).length,
    favorites: entries.filter((entry) => entry.status === 'favorite').length,
  }
}, [data])
  const filteredEntries = useMemo(() => {
    const entries = data?.entries || []
    const items = entries.filter((entry) => {
      const title = entry.movie?.title?.toLowerCase() || ''
      const tags = entry.tags || []
      if (query && !title.includes(query.toLowerCase())) return false
      if (statusFilter !== 'all' && entry.status !== statusFilter) return false
      if (folderFilter !== 'all' && entry.folder !== folderFilter) return false
      if (tagFilter !== 'all' && !tags.includes(tagFilter)) return false
      return true
    })
    const sorted = [...items]
    sorted.sort((left, right) => {
      if (sortBy === 'title') return (left.movie?.title || '').localeCompare(right.movie?.title || '')
      if (sortBy === 'year') return (right.movie?.year || 0) - (left.movie?.year || 0)
      if (sortBy === 'rating') return (right.movie?.rating || 0) - (left.movie?.rating || 0)
      if (sortBy === 'recent') return new Date(right.updated_at) - new Date(left.updated_at)
      return (right.priority || 0) - (left.priority || 0)
    })
    return sorted
  }, [data, folderFilter, query, sortBy, statusFilter, tagFilter])

  const syncLists = async (movieId, previousListIds = [], nextListIds = []) => {
    const toAdd = nextListIds.filter((listId) => !previousListIds.includes(listId))
    const toRemove = previousListIds.filter((listId) => !nextListIds.includes(listId))
    await Promise.all([
      ...toAdd.map((listId) => communityApi.addMovieToList(listId, movieId)),
      ...toRemove.map((listId) => communityApi.removeMovieFromList(listId, movieId)),
    ])
  }

  const updateEntry = async (entry, overrides = {}) => {
    const nextListIds = overrides.list_ids ?? entry.list_ids
    await movieApi.watchlist({
      movie_id: entry.movie_id,
      status: overrides.status || entry.status,
      watched: overrides.watched ?? entry.watched,
      priority: overrides.priority ?? entry.priority,
      folder: overrides.folder ?? entry.folder,
      tags: overrides.tags ?? entry.tags,
      list_ids: nextListIds,
    })
    await syncLists(entry.movie_id, entry.list_ids || [], nextListIds || [])
    await loadWatchlist()
  }

  const removeEntry = async (movieId) => {
    await movieApi.removeWatchlist(movieId)
    await loadWatchlist()
  }

  const submitAddMovie = async (event) => {
    event.preventDefault()
    await movieApi.watchlist(formState)
    await syncLists(formState.movie_id, [], formState.list_ids || [])
    setShowAddModal(false)
    setFormState(entryDefaults)
    setSearchQuery('')
    setSearchResults([])
    await loadWatchlist()
  }

  const submitList = async (event) => {
    event.preventDefault()
    await communityApi.createList({
      name: listForm.name,
      description: listForm.description,
      visibility: listForm.visibility,
      tags: listForm.tags.split(',').map((item) => item.trim()).filter(Boolean),
      movie_ids: [],
    })
    setShowListModal(false)
    setListForm({ name: '', description: '', visibility: 'private', tags: '' })
    await loadWatchlist()
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Watchlist"
        title="Saved titles, queues, folders, and custom lists"
        description="Everything here is synced to your account with live sorting, filtering, watched state, tags, folders, and priority controls."
        action={token ? (
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" icon={FolderPlus} onClick={() => setShowListModal(true)}>New List</Button>
            <Button icon={BookmarkPlus} onClick={() => setShowAddModal(true)}>Add Movie</Button>
          </div>
        ) : null}
      />

      {!token ? (
        <EmptyState
          title="Sign in to build a persistent watchlist"
          description="Your watchlist, folders, tags, custom lists, and watch history live on your profile once you’re signed in."
          actionLabel="Open Profile"
          actionTo="/profile"
        />
      ) : loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      ) : (
        <>
  <div className="mb-6 grid gap-4 md:grid-cols-4">
    <Card hover={false}>
      <p className="text-sm text-muted">Total Movies</p>
      <h3 className="mt-2 text-3xl font-display">{stats.total}</h3>
    </Card>

    <Card hover={false}>
      <p className="text-sm text-muted">Average Rating</p>
      <h3 className="mt-2 text-3xl font-display">{stats.averageRating}</h3>
    </Card>

    <Card hover={false}>
      <p className="text-sm text-muted">Watched</p>
      <h3 className="mt-2 text-3xl font-display">{stats.watched}</h3>
    </Card>

    <Card hover={false}>
      <p className="text-sm text-muted">Favorites</p>
      <h3 className="mt-2 text-3xl font-display">{stats.favorites}</h3>
    </Card>
  </div>

  <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card hover={false} className="space-y-4">
              <SectionHeader eyebrow="Filters" title="Refine your queue" description="Slice your saved titles by status, folder, tags, and sort order." />
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search saved titles"
                  className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none placeholder:text-muted"
                />
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none">
                  <option value="all">All statuses</option>
                  <option value="watchlist">Watchlist</option>
                  <option value="favorite">Favorite</option>
                  <option value="watched">Watched</option>
                </select>
                <select value={folderFilter} onChange={(event) => setFolderFilter(event.target.value)} className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none">
                  <option value="all">All folders</option>
                  {(data?.folders || []).map((folder) => <option key={folder} value={folder}>{folder}</option>)}
                </select>
                <select value={tagFilter} onChange={(event) => setTagFilter(event.target.value)} className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none">
                  <option value="all">All tags</option>
                  {(data?.tags || []).map((tag) => <option key={tag} value={tag}>{tag}</option>)}
                </select>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none">
                  <option value="priority">Priority</option>
                  <option value="recent">Recently updated</option>
                  <option value="rating">Highest rated</option>
                  <option value="year">Newest release</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>
            </Card>

            <Card hover={false} className="space-y-4">
              <SectionHeader eyebrow="Custom Lists" title="Collections" description="Public and private list containers connected to saved titles." />
              <div className="space-y-3">
                {(data?.lists || []).map((list) => (
                  <div key={list.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                    <p className="font-medium text-text">{list.name}</p>
                    <p className="mt-1 text-sm text-muted">{list.visibility} • {list.movie_ids?.length || 0} titles</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {filteredEntries.length ? (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredEntries.map((entry) => (
                <Card key={entry.movie_id} hover={false} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
                    <MoviePoster src={entry.movie?.poster} alt={`${entry.movie?.title || 'Movie'} poster`} className="rounded-[1.5rem]" />
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-2xl text-text">{entry.movie?.title}</h3>
                          <p className="mt-1 text-sm text-muted">{entry.movie?.year} • {(entry.movie?.genres || []).slice(0, 3).join(' • ')}</p>
                        </div>
                        <button type="button" onClick={() => removeEntry(entry.movie_id)} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition-colors duration-300 hover:text-primary">
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <select value={entry.status} onChange={(event) => updateEntry(entry, { status: event.target.value })} className="h-11 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none">
                          <option value="watchlist">Watchlist</option>
                          <option value="favorite">Favorite</option>
                          <option value="watched">Watched</option>
                        </select>
                        <input
                          list={`folders-${entry.movie_id}`}
                          defaultValue={entry.folder}
                          onBlur={(event) => updateEntry(entry, { folder: event.target.value || 'Inbox' })}
                          className="h-11 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none"
                        />
                        <datalist id={`folders-${entry.movie_id}`}>
                          {(data?.folders || ['Inbox']).map((folder) => <option key={folder} value={folder} />)}
                        </datalist>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={entry.priority}
                          onChange={(event) => updateEntry(entry, { priority: Number(event.target.value) })}
                          className="h-11 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none"
                        />
                        <label className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text">
                          <input
                            type="checkbox"
                            checked={entry.watched}
                            onChange={(event) => updateEntry(entry, { watched: event.target.checked, status: event.target.checked ? 'watched' : entry.status })}
                          />
                          Watched
                        </label>
                      </div>

                      <input
                        defaultValue={(entry.tags || []).join(', ')}
                        onBlur={(event) => updateEntry(entry, { tags: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) })}
                        placeholder="Tags, separated by commas"
                        className="h-11 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none placeholder:text-muted"
                      />

                      {(data?.lists || []).length ? (
                        <div className="rounded-[1.5rem] border border-white/8 bg-black/20 p-4">
                          <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">Custom Lists</p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {(data.lists || []).map((list) => {
                              const checked = (entry.list_ids || []).includes(list.id)
                              return (
                                <label key={list.id} className="flex items-center gap-3 rounded-[1.25rem] bg-white/[0.03] px-3 py-2 text-sm text-text">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(event) => {
                                      const next = event.target.checked
                                        ? [...new Set([...(entry.list_ids || []), list.id])]
                                        : (entry.list_ids || []).filter((listId) => listId !== list.id)
                                      updateEntry(entry, { list_ids: next })
                                    }}
                                  />
                                  {list.name}
                                </label>
                              )
                            })}
                          </div>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap gap-2">
                        {(entry.tags || []).map((tag) => <span key={tag} className="pill">{tag}</span>)}
                        <span className="pill pill-active">Priority {entry.priority}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No saved titles match these filters"
              description="Try clearing a filter or add a few new movies into a folder to begin shaping the queue."
              actionLabel="Add Movie"
              actionTo="/search"
            />
          )}
        </>
      )}

      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add Movie" description="Search the live catalog, then choose status, folder, tags, list membership, and priority.">
        <form onSubmit={submitAddMovie} className="space-y-5 p-5 sm:p-6">
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search titles"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          <div className="max-h-[320px] space-y-2 overflow-y-auto rounded-[1.75rem] border border-white/8 bg-black/20 p-3">
            {searchResults.map((movie) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => setFormState((current) => ({ ...current, movie_id: movie.id }))}
                className={`flex w-full items-center justify-between rounded-[1.25rem] px-3 py-2 text-left transition-colors duration-200 ${formState.movie_id === movie.id ? 'bg-primary/12 text-primary' : 'hover:bg-white/[0.05]'}`}
              >
                <div>
                  <p className="font-medium text-text">{movie.title}</p>
                  <p className="text-sm text-muted">{movie.year} • {(movie.genres || []).slice(0, 2).join(' • ')}</p>
                </div>
                <span className="pill">{movie.rating}</span>
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <select value={formState.status} onChange={(event) => setFormState((current) => ({ ...current, status: event.target.value }))} className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none">
              <option value="watchlist">Watchlist</option>
              <option value="favorite">Favorite</option>
              <option value="watched">Watched</option>
            </select>
            <input
              list="watchlist-folders"
              value={formState.folder}
              onChange={(event) => setFormState((current) => ({ ...current, folder: event.target.value }))}
              className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none"
            />
            <datalist id="watchlist-folders">
              {Array.from(new Set([...(data?.folders || []), 'Inbox', 'Priority'])).map((folder) => <option key={folder} value={folder} />)}
            </datalist>
            <input
              type="number"
              min="1"
              max="5"
              value={formState.priority}
              onChange={(event) => setFormState((current) => ({ ...current, priority: Number(event.target.value) }))}
              className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none"
            />
            <label className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text">
              <input
                type="checkbox"
                checked={formState.watched}
                onChange={(event) => setFormState((current) => ({ ...current, watched: event.target.checked }))}
              />
              Mark as watched
            </label>
          </div>
          <input
            onChange={(event) => setFormState((current) => ({ ...current, tags: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) }))}
            placeholder="Tags, separated by commas"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          {(data?.lists || []).length ? (
            <div className="rounded-[1.75rem] border border-white/8 bg-black/20 p-4">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">Attach To Lists</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(data.lists || []).map((list) => {
                  const checked = (formState.list_ids || []).includes(list.id)
                  return (
                    <label key={list.id} className="flex items-center gap-3 rounded-[1.25rem] bg-white/[0.03] px-3 py-2 text-sm text-text">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => setFormState((current) => ({
                          ...current,
                          list_ids: event.target.checked
                            ? [...new Set([...(current.list_ids || []), list.id])]
                            : (current.list_ids || []).filter((listId) => listId !== list.id),
                        }))}
                      />
                      {list.name}
                    </label>
                  )
                })}
              </div>
            </div>
          ) : null}
          <Button type="submit" className="w-full" disabled={!formState.movie_id}>Save To Watchlist</Button>
        </form>
      </Modal>

      <Modal open={showListModal} onClose={() => setShowListModal(false)} title="Create Custom List" description="Lists can be private folders for you or public collections for the wider community.">
        <form onSubmit={submitList} className="space-y-5 p-5 sm:p-6">
          <input
            value={listForm.name}
            onChange={(event) => setListForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="List name"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          <textarea
            value={listForm.description}
            onChange={(event) => setListForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Short description"
            rows={4}
            className="w-full rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-4 py-4 text-text outline-none placeholder:text-muted"
          />
          <select value={listForm.visibility} onChange={(event) => setListForm((current) => ({ ...current, visibility: event.target.value }))} className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none">
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
          <input
            value={listForm.tags}
            onChange={(event) => setListForm((current) => ({ ...current, tags: event.target.value }))}
            placeholder="Tags, separated by commas"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          <Button type="submit" className="w-full" disabled={!listForm.name.trim()}>Create List</Button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
