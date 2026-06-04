import { useEffect, useState } from 'react'
import { Heart, MessageSquare, Star } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import SectionHeader from '../components/ui/SectionHeader'
import { MovieCardSkeleton } from '../components/ui/Skeleton'
import { useAuth } from '../context/AuthContext.jsx'
import { communityApi, movieApi } from '../services/api.js'

const reviewDraft = {
  movie_id: '',
  content: '',
  rating: 8,
  spoiler: false,
}

const discussionDraft = {
  title: '',
  content: '',
  movie_id: '',
  tags: '',
}

const listDraft = {
  name: '',
  description: '',
  visibility: 'public',
  tags: '',
}

function MovieSearchField({ label, onSelect, selectedMovieId, value }) {
  const [results, setResults] = useState([])

  useEffect(() => {
    let ignore = false
    if (!value.trim()) {
      setResults([])
      return undefined
    }
    const timer = window.setTimeout(() => {
      movieApi.search(value).then((data) => {
        if (!ignore) setResults(data.items || [])
      }).catch(() => {
        if (!ignore) setResults([])
      })
    }, 200)
    return () => {
      ignore = true
      window.clearTimeout(timer)
    }
  }, [value])

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-text">{label}</label>
      <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-3">
        {results.length ? (
          <div className="space-y-2">
            {results.slice(0, 6).map((movie) => (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelect(movie)}
                className={`flex w-full items-center justify-between rounded-[1.25rem] px-3 py-2 text-left transition-colors duration-200 ${selectedMovieId === movie.id ? 'bg-primary/12 text-primary' : 'hover:bg-white/[0.05]'}`}
              >
                <div>
                  <p className="font-medium text-text">{movie.title}</p>
                  <p className="text-sm text-muted">{movie.year} • {(movie.genres || []).slice(0, 2).join(' • ')}</p>
                </div>
                <span className="pill">{movie.kind === 'series' ? 'TV' : 'Movie'}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Search results will appear here.</p>
        )}
      </div>
    </div>
  )
}

export default function CommunityPage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [showDiscussionModal, setShowDiscussionModal] = useState(false)
  const [showListModal, setShowListModal] = useState(false)
  const [reviewForm, setReviewForm] = useState(reviewDraft)
  const [reviewQuery, setReviewQuery] = useState('')
  const [discussionForm, setDiscussionForm] = useState(discussionDraft)
  const [discussionQuery, setDiscussionQuery] = useState('')
  const [listForm, setListForm] = useState(listDraft)
  const [commentDrafts, setCommentDrafts] = useState({})

  const loadCommunity = async () => {
    setLoading(true)
    setError('')
    try {
      const overview = await communityApi.overview()
      setData(overview)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Unable to load community right now.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCommunity()
  }, [])

  const submitReview = async (event) => {
    event.preventDefault()
    await movieApi.review(reviewForm.movie_id, {
      ...reviewForm,
      rating: Number(reviewForm.rating),
    })
    setShowReviewModal(false)
    setReviewForm(reviewDraft)
    setReviewQuery('')
    await loadCommunity()
  }

  const submitDiscussion = async (event) => {
    event.preventDefault()
    await communityApi.createDiscussion({
      ...discussionForm,
      movie_id: discussionForm.movie_id || null,
      tags: discussionForm.tags.split(',').map((item) => item.trim()).filter(Boolean),
    })
    setShowDiscussionModal(false)
    setDiscussionForm(discussionDraft)
    setDiscussionQuery('')
    await loadCommunity()
  }

  const submitList = async (event) => {
    event.preventDefault()
    await communityApi.createList({
      ...listForm,
      tags: listForm.tags.split(',').map((item) => item.trim()).filter(Boolean),
      movie_ids: [],
    })
    setShowListModal(false)
    setListForm(listDraft)
    await loadCommunity()
  }

  const submitReviewComment = async (reviewId) => {
    const content = commentDrafts[reviewId]?.trim()
    if (!content) return
    await communityApi.commentReview(reviewId, content)
    setCommentDrafts((current) => ({ ...current, [reviewId]: '' }))
    await loadCommunity()
  }

  const submitDiscussionComment = async (discussionId) => {
    const content = commentDrafts[discussionId]?.trim()
    if (!content) return
    await communityApi.commentDiscussion(discussionId, content)
    setCommentDrafts((current) => ({ ...current, [discussionId]: '' }))
    await loadCommunity()
  }

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Community"
        title="Reviews, lists, and live discussion"
        description="Every review, rating, like, comment, and list is backed by persisted account data across the CineAtlas social layer."
        action={token ? (
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setShowReviewModal(true)}>Write Review</Button>
            <Button variant="secondary" onClick={() => setShowDiscussionModal(true)}>Start Discussion</Button>
            <Button onClick={() => setShowListModal(true)}>Create List</Button>
          </div>
        ) : null}
      />

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => <MovieCardSkeleton key={index} />)}
        </div>
      ) : error ? (
        <EmptyState title="Community data is unavailable" description={error} actionLabel="Reload Discover" actionTo="/" />
      ) : !data ? null : (
        <>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_0.9fr]">
            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Trending Reviews" title="Most engaged reactions" description="Live reviews ordered by recency, rating signal, and community response." />
              <div className="space-y-4">
                {(data.trending_reviews || []).map((review) => (
                  <div key={review.id} className="rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-text">{review.user_name}</p>
                        <p className="text-sm text-muted">{review.movie_title}</p>
                      </div>
                      <span className="pill pill-active">
                        <Star size={12} className="fill-current" />
                        {review.rating}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-text">{review.content}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
                      <button type="button" onClick={() => communityApi.likeReview(review.id).then(loadCommunity)} className="inline-flex items-center gap-2 hover:text-primary">
                        <Heart size={15} className={review.likes_count ? 'fill-primary text-primary' : ''} />
                        {review.likes_count || 0} likes
                      </button>
                      <span className="inline-flex items-center gap-2">
                        <MessageSquare size={15} />
                        {(review.comments || []).length} comments
                      </span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {(review.comments || []).slice(-2).map((comment) => (
                        <div key={comment.id} className="rounded-[1.25rem] bg-black/30 px-4 py-3 text-sm text-muted">
                          <span className="font-medium text-text">{comment.user_name}</span> {comment.content}
                        </div>
                      ))}
                      {token ? (
                        <div className="flex gap-3">
                          <input
                            value={commentDrafts[review.id] || ''}
                            onChange={(event) => setCommentDrafts((current) => ({ ...current, [review.id]: event.target.value }))}
                            placeholder="Add a comment"
                            className="h-11 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none placeholder:text-muted"
                          />
                          <Button size="sm" variant="secondary" onClick={() => submitReviewComment(review.id)}>Post</Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="space-y-5">
              <Card hover={false} className="space-y-4">
                <SectionHeader eyebrow="Popular Lists" title="Shared watch curation" description="Public lists people are engaging with most right now." />
                <div className="space-y-3">
                  {(data.popular_lists || []).map((list) => (
                    <div key={list.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-text">{list.name}</p>
                          <p className="text-sm text-muted">by {list.user_name}</p>
                        </div>
                        <button type="button" onClick={() => communityApi.likeList(list.id).then(loadCommunity)} className="pill">
                          <Heart size={12} className={list.likes_count ? 'fill-primary text-primary' : ''} />
                          {list.likes_count || 0}
                        </button>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted">{list.description}</p>
                      <p className="mt-3 text-sm text-text">{(list.movies || []).slice(0, 3).map((movie) => movie.title).join(' • ') || 'No titles yet'}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card hover={false} className="space-y-4">
                <SectionHeader eyebrow="Popular Reviewers" title="Most active voices" description="Writers with the strongest recent reviewing footprint." />
                <div className="space-y-3">
                  {(data.reviewers || []).map((reviewer) => (
                    <div key={reviewer.name} className="flex items-center justify-between rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3">
                      <div>
                        <p className="font-medium text-text">{reviewer.name}</p>
                        <p className="text-sm text-muted">{reviewer.reviews} reviews</p>
                      </div>
                      <span className="pill">{reviewer.avg} avg</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_0.95fr]">
            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Movie Discussions" title="Threads with momentum" description="Fresh conversations with live likes and replies." />
              <div className="space-y-4">
                {(data.discussions || []).map((discussion) => (
                  <div key={discussion.id} className="rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-text">{discussion.title}</p>
                        <p className="text-sm text-muted">by {discussion.user_name}</p>
                      </div>
                      <button type="button" onClick={() => communityApi.likeDiscussion(discussion.id).then(loadCommunity)} className="pill">
                        <Heart size={12} className={discussion.likes_count ? 'fill-primary text-primary' : ''} />
                        {discussion.likes_count || 0}
                      </button>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-text">{discussion.content}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(discussion.tags || []).map((tag) => <span key={tag} className="pill">{tag}</span>)}
                    </div>
                    <div className="mt-4 space-y-3">
                      {(discussion.comments || []).slice(-3).map((comment) => (
                        <div key={comment.id} className="rounded-[1.25rem] bg-black/30 px-4 py-3 text-sm text-muted">
                          <span className="font-medium text-text">{comment.user_name}</span> {comment.content}
                        </div>
                      ))}
                      {token ? (
                        <div className="flex gap-3">
                          <input
                            value={commentDrafts[discussion.id] || ''}
                            onChange={(event) => setCommentDrafts((current) => ({ ...current, [discussion.id]: event.target.value }))}
                            placeholder="Reply to discussion"
                            className="h-11 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text outline-none placeholder:text-muted"
                          />
                          <Button size="sm" variant="secondary" onClick={() => submitDiscussionComment(discussion.id)}>Reply</Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card hover={false} className="space-y-5">
              <SectionHeader eyebrow="Activity Feed" title="What cinephiles are doing now" description="A rolling feed of ratings, reviews, saves, follows, and list activity." />
              <div className="space-y-3">
                {(data.activity_feed || []).map((activity) => (
                  <div key={activity.id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3">
                    <p className="text-sm font-medium text-text">{activity.user_name}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{activity.message}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      <Modal open={showReviewModal} onClose={() => setShowReviewModal(false)} title="Write Review" description="Pick a title from the live catalog and publish a review.">
        <form onSubmit={submitReview} className="space-y-5 p-5 sm:p-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-text">Find a movie</label>
            <input
              value={reviewQuery}
              onChange={(event) => setReviewQuery(event.target.value)}
              placeholder="Search titles"
              className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
            />
          </div>
          <MovieSearchField
            label="Search results"
            value={reviewQuery}
            selectedMovieId={reviewForm.movie_id}
            onSelect={(movie) => {
              setReviewForm((current) => ({ ...current, movie_id: movie.id }))
              setReviewQuery(movie.title)
            }}
          />
          <textarea
            value={reviewForm.content}
            onChange={(event) => setReviewForm((current) => ({ ...current, content: event.target.value }))}
            placeholder="What stood out?"
            rows={5}
            className="w-full rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-4 py-4 text-text outline-none placeholder:text-muted"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={reviewForm.rating}
              onChange={(event) => setReviewForm((current) => ({ ...current, rating: event.target.value }))}
              className="h-12 rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none"
            />
            <label className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm text-text">
              <input
                type="checkbox"
                checked={reviewForm.spoiler}
                onChange={(event) => setReviewForm((current) => ({ ...current, spoiler: event.target.checked }))}
              />
              Contains spoilers
            </label>
          </div>
          <Button type="submit" className="w-full" disabled={!reviewForm.movie_id || !reviewForm.content.trim()}>Publish Review</Button>
        </form>
      </Modal>

      <Modal open={showDiscussionModal} onClose={() => setShowDiscussionModal(false)} title="Start Discussion" description="Open a movie thread with tags and optional title context.">
        <form onSubmit={submitDiscussion} className="space-y-5 p-5 sm:p-6">
          <input
            value={discussionForm.title}
            onChange={(event) => setDiscussionForm((current) => ({ ...current, title: event.target.value }))}
            placeholder="Discussion title"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          <textarea
            value={discussionForm.content}
            onChange={(event) => setDiscussionForm((current) => ({ ...current, content: event.target.value }))}
            placeholder="Kick off the conversation"
            rows={5}
            className="w-full rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-4 py-4 text-text outline-none placeholder:text-muted"
          />
          <input
            value={discussionForm.tags}
            onChange={(event) => setDiscussionForm((current) => ({ ...current, tags: event.target.value }))}
            placeholder="Tags, separated by commas"
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
          />
          <div className="space-y-3">
            <label className="text-sm font-medium text-text">Optional movie context</label>
            <input
              value={discussionQuery}
              onChange={(event) => setDiscussionQuery(event.target.value)}
              placeholder="Search movie or series"
              className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none placeholder:text-muted"
            />
          </div>
          <MovieSearchField
            label="Attach a title"
            value={discussionQuery}
            selectedMovieId={discussionForm.movie_id}
            onSelect={(movie) => {
              setDiscussionForm((current) => ({ ...current, movie_id: movie.id }))
              setDiscussionQuery(movie.title)
            }}
          />
          <Button type="submit" className="w-full" disabled={!discussionForm.title.trim() || !discussionForm.content.trim()}>Publish Discussion</Button>
        </form>
      </Modal>

      <Modal open={showListModal} onClose={() => setShowListModal(false)} title="Create List" description="Build a public or private collection that can keep growing from your watchlist.">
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
            placeholder="Why this list exists"
            rows={4}
            className="w-full rounded-[1.75rem] border border-white/10 bg-white/[0.04] px-4 py-4 text-text outline-none placeholder:text-muted"
          />
          <select
            value={listForm.visibility}
            onChange={(event) => setListForm((current) => ({ ...current, visibility: event.target.value }))}
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 text-text outline-none"
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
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
