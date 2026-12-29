import { useCallback, useEffect, useState } from 'react';
import api from "../../api.js";
import { useNavigate, Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';

import DashboardShell from '../../components/DashboardShell';
import StatCard from '../../components/StatCard';
import StudentNavbar from "../../components/StudentNavbar";
import ProfileCompletion from '../../components/ProfileCompletion';
import CreatePost from '../../components/community/CreatePost';
import PostCard from '../../components/community/PostCard';

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState('Student');
  const [dashboardLoadedAt] = useState(() => Date.now());
  const [profile, setProfile] = useState({});
  const [profileLoading, setProfileLoading] = useState(true);
  const [opportunities, setOpportunities] = useState([]);
  const [alumniMentors, setAlumniMentors] = useState([]);
  const [alumniCount, setAlumniCount] = useState(0);
  const [referralRequests, setReferralRequests] = useState([]);
  const [mentorshipRequests, setMentorshipRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');

  // Community posts state on student dashboard
  const [recentPosts, setRecentPosts] = useState([]);
  const [communityLoading, setCommunityLoading] = useState(true);
  const [comments, setComments] = useState({});
  const [commentsOpen, setCommentsOpen] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentHasMore, setCommentHasMore] = useState({});
  const [likeLoading, setLikeLoading] = useState({});
  const [followLoading, setFollowLoading] = useState({});

  const getAuthConfig = useCallback(() => {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('userJwtToken') ||
      '';
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  const fetchDashboardSummary = useCallback(async () => {
    setSummaryLoading(true);
    setSummaryError('');
    try {
      const [opportunitiesRes, alumniRes, referralsRes, mentorshipRes, bookingsRes] = await Promise.all([
        api.get('/api/opportunities', getAuthConfig()),
        api.get('/api/alumni?page=1&limit=3', getAuthConfig()),
        api.get('/api/referrals', getAuthConfig()),
        api.get('/api/mentorship-requests', getAuthConfig()),
        api.get('/api/bookings/my-bookings', getAuthConfig()),
      ]);
      setOpportunities(Array.isArray(opportunitiesRes.data?.data) ? opportunitiesRes.data.data : []);
      setAlumniMentors(Array.isArray(alumniRes.data?.data) ? alumniRes.data.data : []);
      setAlumniCount(Number(alumniRes.data?.pagination?.total) || 0);
      setReferralRequests(Array.isArray(referralsRes.data?.data) ? referralsRes.data.data : []);
      setMentorshipRequests(Array.isArray(mentorshipRes.data?.data) ? mentorshipRes.data.data : []);
      setBookings(Array.isArray(bookingsRes.data?.data) ? bookingsRes.data.data : []);
    } catch (error) {
      console.error('Unable to load student dashboard summary:', error.response?.data || error.message);
      setSummaryError(error.response?.data?.message || 'Some dashboard information could not be loaded.');
    } finally {
      setSummaryLoading(false);
    }
  }, [getAuthConfig]);

  // Get the logged-in student's name from localStorage.
  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('user') || 'null'
      ) || {};

      const userData = JSON.parse(
        localStorage.getItem('userData') || 'null'
      ) || {};

      const storedName =
        localStorage.getItem('name') ||
        user.name ||
        user.fullName ||
        userData.name ||
        userData.fullName ||
        userData.user?.name ||
        userData.user?.fullName;

      if (typeof storedName === 'string' && storedName.trim()) {
        setStudentName(storedName.trim());
      }
    } catch (error) {
      console.error(
        'Unable to read student information:',
        error
      );
    }
  }, []);

  // Fetch the saved profile from the API
  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);

    try {
      const token =
        localStorage.getItem('userJwtToken') ||
        localStorage.getItem('token');

      if (!token) {
        setProfile({});
        return;
      }

      const response = await api.get(
        `/api/student/profile/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseData = response.data;

      const savedProfile =
        responseData?.profile ||
        responseData?.student ||
        responseData?.data?.profile ||
        responseData?.data?.student ||
        responseData?.data ||
        responseData;

      const profileData =
        savedProfile &&
        typeof savedProfile === 'object' &&
        !Array.isArray(savedProfile)
          ? savedProfile
          : {};

      setProfile(profileData);

      // Keep localStorage verificationStatus in sync
      if (profileData?.verificationStatus) {
        try {
          const current = JSON.parse(localStorage.getItem('userData') || '{}');
          current.verificationStatus = profileData.verificationStatus;
          localStorage.setItem('userData', JSON.stringify(current));
        } catch {}
      }
    } catch (error) {
      console.error(
        'Unable to fetch student profile:',
        error.response?.data || error.message
      );

      setProfile({});
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Fetch recent community posts for the student dashboard
  const fetchRecentPosts = useCallback(async () => {
    setCommunityLoading(true);
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('userJwtToken') ||
        '';

      if (!token) {
        setRecentPosts([]);
        return;
      }

      const response = await api.get(`/api/community/posts`, {
        ...getAuthConfig(),
        params: { limit: 3, page: 1 },
      });

      const list = response.data?.data || response.data?.posts || [];
      setRecentPosts(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Failed to load recent community posts:', error);
    } finally {
      setCommunityLoading(false);
    }
  }, [getAuthConfig]);

  // Fetch on page load and refresh when the user returns to the tab.
  useEffect(() => {
    fetchProfile();
    fetchRecentPosts();
    fetchDashboardSummary();

    const handleFocus = () => {
      fetchProfile();
      fetchRecentPosts();
      fetchDashboardSummary();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchProfile, fetchRecentPosts, fetchDashboardSummary]);

  // Current logged in user info for posts and comments
  const localUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('userData') || '{}');
    } catch {
      return {};
    }
  })();
  const userRole = (
    localStorage.getItem('role') ||
    localUser.role ||
    'student'
  ).toLowerCase();

  const currentUser = {
    _id: localUser._id || localUser.id || localStorage.getItem('userId'),
    id: localUser._id || localUser.id || localStorage.getItem('userId'),
    name: studentName,
    profilePhoto:
      profile.photo ||
      profile.profilePhoto ||
      localUser.profilePhoto ||
      '',
  };

  const canCreatePost =
    userRole === 'admin' ||
    localUser.verificationStatus === 'verified' ||
    localUser.verified === true ||
    profile.verificationStatus === 'verified';

  const openOpportunities = opportunities.filter((item) => item.status === 'open');
  const pendingReferrals = referralRequests.filter((item) => item.status === 'pending').length;
  const pendingMentorship = mentorshipRequests.filter((item) => item.status === 'pending').length;
  const upcomingBookings = bookings
    .filter((booking) =>
      booking.bookingStatus === 'Confirmed' &&
      new Date(`${booking.bookingDate}T${booking.bookingTime}:00`).getTime() > dashboardLoadedAt,
    )
    .sort((a, b) =>
      new Date(`${a.bookingDate}T${a.bookingTime}:00`).getTime() -
      new Date(`${b.bookingDate}T${b.bookingTime}:00`).getTime(),
    );
  const recentRequests = [
    ...referralRequests.map((item) => ({
      id: `referral-${item._id}`,
      title: item.opportunity?.title || 'Referral request',
      context: item.alumni?.name ? `With ${item.alumni.name}` : 'Referral',
      status: item.status,
      createdAt: item.createdAt,
      path: '/student/referrals',
    })),
    ...mentorshipRequests.map((item) => ({
      id: `mentorship-${item._id}`,
      title: item.topic || 'Mentorship request',
      context: item.mentor?.name ? `With ${item.mentor.name}` : 'Mentorship',
      status: item.status,
      createdAt: item.createdAt,
      path: '/student/mentorship',
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4);

  // Handler when a post is published from the Student Dashboard
  const handlePostCreated = (newPost) => {
    setRecentPosts((prev) => [newPost, ...prev.filter((p) => p._id !== newPost._id)]);
    toast.success('Your post is live on the Update Post page! 🎉');
  };

  // Like / Unlike handler
  const handleLike = async (post) => {
    if (likeLoading[post._id]) return;
    const likedByMe = !post.likedByMe;
    setLikeLoading((prev) => ({ ...prev, [post._id]: true }));

    setRecentPosts((prev) =>
      prev.map((p) =>
        p._id === post._id
          ? {
              ...p,
              likedByMe,
              likeCount: Math.max(0, p.likeCount + (likedByMe ? 1 : -1)),
            }
          : p
      )
    );

    try {
      if (likedByMe) {
        await api.post(
          `/api/community/posts/${post._id}/like`,
          {},
          getAuthConfig()
        );
      } else {
        await api.delete(
          `/api/community/posts/${post._id}/like`,
          getAuthConfig()
        );
      }
    } catch (error) {
      // Revert optimistic update
      setRecentPosts((prev) =>
        prev.map((p) =>
          p._id === post._id
            ? { ...p, likedByMe: post.likedByMe, likeCount: post.likeCount }
            : p
        )
      );
      toast.error(error.response?.data?.message || 'Unable to update like');
    } finally {
      setLikeLoading((prev) => ({ ...prev, [post._id]: false }));
    }
  };

  // Toggle comments
  const toggleComments = async (post) => {
    const opening = !commentsOpen[post._id];
    setCommentsOpen((prev) => ({ ...prev, [post._id]: opening }));
    if (!opening || comments[post._id]) return;

    setCommentLoading((prev) => ({ ...prev, [post._id]: true }));
    try {
      const { data } = await api.get(
        `/api/community/posts/${post._id}/comments`,
        { ...getAuthConfig(), params: { limit: 20 } }
      );
      setComments((prev) => ({ ...prev, [post._id]: data.data || [] }));
      setCommentHasMore((prev) => ({
        ...prev,
        [post._id]: Boolean(data.pagination?.hasMore),
      }));
    } catch (error) {
      toast.error('Unable to load comments');
      setCommentsOpen((prev) => ({ ...prev, [post._id]: false }));
    } finally {
      setCommentLoading((prev) => ({ ...prev, [post._id]: false }));
    }
  };

  const loadMoreComments = async (post) => {
    const list = comments[post._id] || [];
    setCommentLoading((prev) => ({ ...prev, [post._id]: true }));
    try {
      const { data } = await api.get(
        `/api/community/posts/${post._id}/comments`,
        {
          ...getAuthConfig(),
          params: { page: Math.floor(list.length / 20) + 1, limit: 20 },
        }
      );
      setComments((prev) => ({
        ...prev,
        [post._id]: [...(data.data || []), ...list],
      }));
      setCommentHasMore((prev) => ({
        ...prev,
        [post._id]: Boolean(data.pagination?.hasMore),
      }));
    } catch (error) {
      toast.error('Unable to load more comments');
    } finally {
      setCommentLoading((prev) => ({ ...prev, [post._id]: false }));
    }
  };

  const handleCommentAdded = (post, comment) => {
    setComments((prev) => ({
      ...prev,
      [post._id]: [...(prev[post._id] || []), comment],
    }));
    setRecentPosts((prev) =>
      prev.map((p) =>
        p._id === post._id ? { ...p, commentCount: p.commentCount + 1 } : p
      )
    );
  };

  const handleCommentDeleted = (post, comment) => {
    setComments((prev) => ({
      ...prev,
      [post._id]: (prev[post._id] || []).filter((c) => c._id !== comment._id),
    }));
    setRecentPosts((prev) =>
      prev.map((p) =>
        p._id === post._id
          ? { ...p, commentCount: Math.max(0, p.commentCount - 1) }
          : p
      )
    );
  };

  // Follow / Unfollow handler
  const handleFollow = async (post) => {
    const authorId = post.author?._id;
    if (!authorId || followLoading[authorId]) return;

    const following = !post.followingAuthor;
    setFollowLoading((prev) => ({ ...prev, [authorId]: true }));

    setRecentPosts((prev) =>
      prev.map((p) =>
        p.author?._id === authorId
          ? {
              ...p,
              followingAuthor: following,
              author: {
                ...p.author,
                followerCount: Math.max(
                  0,
                  (p.author.followerCount || 0) + (following ? 1 : -1)
                ),
              },
            }
          : p
      )
    );

    try {
      if (following) {
        await api.post(
          `/api/community/users/${authorId}/follow`,
          {},
          getAuthConfig()
        );
      } else {
        await api.delete(
          `/api/community/users/${authorId}/follow`,
          getAuthConfig()
        );
      }
      toast.success(
        following ? 'Following this member.' : 'Unfollowed member.'
      );
    } catch (error) {
      // Revert optimistic update
      setRecentPosts((prev) =>
        prev.map((p) =>
          p.author?._id === authorId
            ? {
                ...p,
                followingAuthor: !following,
                author: {
                  ...p.author,
                  followerCount: Math.max(
                    0,
                    (p.author.followerCount || 0) + (following ? -1 : 1)
                  ),
                },
              }
            : p
        )
      );
      toast.error(error.response?.data?.message || 'Unable to update follow');
    } finally {
      setFollowLoading((prev) => ({ ...prev, [authorId]: false }));
    }
  };

  const handleDeletePost = async (post) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(
        `/api/community/posts/${post._id}`,
        getAuthConfig()
      );
      setRecentPosts((prev) => prev.filter((p) => p._id !== post._id));
      toast.success('Post deleted');
    } catch (error) {
      toast.error('Unable to delete post');
    }
  };

  const handleEditSave = (updatedPost) => {
    setRecentPosts((prev) =>
      prev.map((p) => (p._id === updatedPost._id ? updatedPost : p))
    );
  };

  return (
    <>
      <StudentNavbar />
      <Toaster position="top-right" />

      <DashboardShell
        role="student"
        pageTitle={`Welcome back, ${studentName}`}
      >
        <div className="space-y-6">
          {/* Shared profile completion component */}
          <ProfileCompletion
            profile={profile}
            loading={profileLoading}
          />

          <section className="an-opportunity-hero">
            <div className="an-opportunity-copy">
              <p>Career opportunities</p>
              <h2>Make your next move with your alumni network.</h2>
              <span>Explore internships and roles shared by people who know your college community.</span>
              <div className="an-opportunity-actions">
                <Link to="/student/opportunities" className="an-hero-primary">Explore opportunities <span aria-hidden="true">→</span></Link>
                <Link to="/student/alumni" className="an-hero-secondary">Meet alumni</Link>
              </div>
            </div>
            <div className="an-hero-art" aria-hidden="true">
              <span>✦</span><span>↗</span><i />
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-3xl border border-sky-100 bg-gradient-to-r from-sky-50 to-indigo-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                Alumni mentorship
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Explore mentorship sessions
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Find published sessions and learn directly from alumni.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/student/sessions"
                className="rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Browse sessions
              </Link>
              <Link
                to="/student/bookings"
                className="rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
              >
                My bookings
              </Link>
            </div>
          </section>

          {summaryError && (
            <p role="status" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {summaryError}
            </p>
          )}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {summaryLoading ? (
              [0, 1, 2, 3, 4].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)
            ) : (
              [
                { label: 'Open opportunities', value: openOpportunities.length, detail: 'Available in your network', icon: '↗' },
                { label: 'Alumni mentors', value: alumniCount || alumniMentors.length, detail: 'Members in your alumni network', icon: '✦' },
                { label: 'Upcoming sessions', value: upcomingBookings.length, detail: 'Confirmed mentorship sessions', icon: '◷' },
                { label: 'Mentorship requests', value: mentorshipRequests.length, detail: `${pendingMentorship} awaiting a response`, icon: '◎' },
                { label: 'Referral requests', value: referralRequests.length, detail: `${pendingReferrals} under review`, icon: '↗' },
              ].map((stat) => <StatCard key={stat.label} {...stat} />)
            )}
          </section>

          {/* ═════════════════════════════════════════════════════════════════════
              COMMUNITY POSTS SECTION (Connected to Common Posts page & backend)
          ═════════════════════════════════════════════════════════════════════ */}
          <section className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">
                  College Network
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">Update Post</h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  Publish updates, achievements, or opportunities visible to all students and alumni on the Update Post page.
                </p>
              </div>

              <Link
                to="/community/posts"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50"
              >
                <span>Open Update Post page</span>
                <span>→</span>
              </Link>
            </div>

            {/* Post Composer connected to ImageKit & /api/community/posts */}
            <CreatePost
              onPostCreated={handlePostCreated}
              currentUser={currentUser}
              canCreate={canCreatePost}
              canAnnounce={userRole === 'admin'}
              getAuthConfig={getAuthConfig}
            />

            {/* Live Feed Preview */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-semibold text-slate-800">
                  Recent Updates & Posts
                </h4>
                <button
                  type="button"
                  onClick={fetchRecentPosts}
                  disabled={communityLoading}
                  className="text-xs font-medium text-slate-500 hover:text-sky-600 disabled:opacity-50"
                >
                  {communityLoading ? 'Refreshing…' : '↻ Refresh'}
                </button>
              </div>

              {communityLoading ? (
                <div className="space-y-3">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="h-32 animate-pulse rounded-2xl bg-white border border-slate-200"
                    />
                  ))}
                </div>
              ) : recentPosts.length > 0 ? (
                <div className="space-y-4">
                  {recentPosts.slice(0, 3).map((post) => (
                    <PostCard
                      key={post._id}
                      post={post}
                      currentUser={currentUser}
                      userRole={userRole}
                      comments={comments[post._id] || []}
                      commentHasMore={commentHasMore[post._id] || false}
                      commentLoading={commentLoading[post._id] || false}
                      commentsOpen={commentsOpen[post._id] || false}
                      onToggleComments={() => toggleComments(post)}
                      onLoadMoreComments={() => loadMoreComments(post)}
                      onCommentAdded={(c) => handleCommentAdded(post, c)}
                      onCommentDeleted={(c) => handleCommentDeleted(post, c)}
                      onLike={() => handleLike(post)}
                      onFollow={() => handleFollow(post)}
                      onDelete={() => handleDeletePost(post)}
                      onEditSave={handleEditSave}
                      likeLoading={likeLoading[post._id] || false}
                      followLoading={followLoading[post.author?._id] || false}
                      getAuthConfig={getAuthConfig}
                    />
                  ))}

                  <div className="pt-2 text-center">
                    <Link
                      to="/community/posts"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-sky-700 shadow-sm transition hover:bg-sky-50"
                    >
                      <span>View all on Update Post page</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <div className="text-3xl">💬</div>
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    No posts yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Be the first to share an update with your college network!
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Live opportunities and upcoming sessions */}
          <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-900">
                  Recently posted opportunities
                </h3>

                <button
                  type="button"
                  onClick={() => navigate('/student/opportunities')}
                  className="text-sm font-medium text-sky-600"
                >
                  View all
                </button>
              </div>

              {summaryLoading ? (
                <div className="space-y-3">{[0, 1, 2].map((item) => <div key={item} className="h-20 animate-pulse rounded-2xl bg-slate-100" />)}</div>
              ) : openOpportunities.length ? (
                <div className="space-y-4">
                {openOpportunities.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div>
                      <p className="text-lg font-semibold text-slate-900">
                        {item.title}
                      </p>

                      <p className="text-sm text-slate-600">{item.company} · {item.type} · {item.location}</p>
                    </div>
                    <button type="button" onClick={() => navigate('/student/opportunities')} className="shrink-0 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50">Explore</button>
                  </div>
                ))}
                </div>
              ) : (
                <div className="an-empty-state">No open opportunities are available right now.</div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-900">
                  Upcoming mentorship sessions
                </h3>

                <button
                  type="button"
                  onClick={() => navigate('/student/bookings')}
                  className="text-sm font-medium text-sky-600"
                >
                  View bookings
                </button>
              </div>

              {summaryLoading ? (
                <div className="space-y-3">{[0, 1, 2].map((item) => <div key={item} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)}</div>
              ) : upcomingBookings.length ? (
                <div className="space-y-3">
                {upcomingBookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking._id}
                    className="rounded-2xl bg-slate-50 p-3"
                  >
                    <p className="font-medium text-slate-800">{booking.sessionId?.title || 'Mentorship session'}</p>
                    <p className="mt-1 text-sm text-slate-600">With {booking.alumniId?.name || 'your alumni mentor'}</p>
                    <p className="mt-2 text-xs font-medium text-sky-700">
                      {new Date(`${booking.bookingDate}T00:00:00`).toLocaleDateString()} · {booking.bookingTime}
                    </p>
                  </div>
                ))}
                </div>
              ) : (
                <div className="an-empty-state">Confirmed sessions will appear here once they are booked.</div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-slate-900">Recent requests</h3>
              <button type="button" onClick={() => navigate('/student/mentorship')} className="text-sm font-medium text-sky-600">View requests</button>
            </div>
            {summaryLoading ? (
              <div className="grid gap-3 sm:grid-cols-2">{[0, 1].map((item) => <div key={item} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)}</div>
            ) : recentRequests.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {recentRequests.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-slate-50 p-3">
                    <p className="font-medium text-slate-800">{item.title}</p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-sm text-slate-600">
                      <span>{item.context}</span>
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700">{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="an-empty-state">Your mentorship and referral activity will appear here.</div>
            )}
          </section>

          {/* Alumni recommendations and quick actions */}
          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-900">
                  Recommended alumni
                </h3>

                <button
                  type="button"
                  onClick={() => navigate('/student/alumni')}
                  className="text-sm font-medium text-sky-600"
                >
                  Explore
                </button>
              </div>

              {summaryLoading ? (
                <div className="space-y-3">{[0, 1, 2].map((item) => <div key={item} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)}</div>
              ) : alumniMentors.length ? (
                <div className="space-y-4">
                {alumniMentors.map((alumni) => (
                  <div
                    key={alumni._id}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {alumni.profilePhoto ? (
                        <img src={alumni.profilePhoto} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="an-avatar an-avatar-initials">{(alumni.name || 'A').charAt(0).toUpperCase()}</span>
                      )}
                      <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {alumni.name}
                      </p>

                      <p className="text-sm text-slate-600">
                        {alumni.jobTitle || 'Alumni'} · {alumni.company || 'Your college network'}
                      </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/student/alumni')}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100"
                    >
                      Explore
                    </button>
                  </div>
                ))}
                </div>
              ) : (
                <div className="an-empty-state">No alumni profiles are available yet.</div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-slate-900">
                  Quick actions
                </h3>

                <button
                  type="button"
                  onClick={() => navigate('/student/alumni')}
                  className="text-sm font-medium text-sky-600"
                >
                  Open alumni hub
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    label: 'Find alumni',
                    path: '/student/alumni',
                  },
                  {
                    label: 'Browse opportunities',
                    path: '/student/opportunities',
                  },
                  {
                    label: 'Request referral',
                    path: '/student/referrals',
                  },
                ].map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => navigate(action.path)}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-sm font-medium text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </DashboardShell>
    </>
  );
};

export default StudentDashboard;
