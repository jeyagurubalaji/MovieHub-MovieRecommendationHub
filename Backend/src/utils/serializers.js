export function serializeUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    email: user.email,
    displayName: user.displayName,
    profilePictureUrl: user.profilePictureUrl ?? null,
    darkMode: user.darkMode ?? true,
    roles: user.roles ?? ['USER'],
    bio: user.bio ?? null,
    publicProfile: user.publicProfile ?? true,
    publicWatchlist: user.publicWatchlist ?? false,
    language: user.language ?? 'en',
    highContrastMode: user.highContrastMode ?? false,
    fontSizeScale: user.fontSizeScale ?? 'normal',
  };
}

export function serializeLibraryItem(item) {
  if (!item) return null;
  return {
    id: String(item._id),
    movieId: item.movieId,
    mediaType: item.mediaType ?? 'movie',
    title: item.title ?? null,
    posterPath: item.posterPath ?? null,
    releaseDate: item.releaseDate ?? null,
    voteAverage: item.voteAverage ?? null,
    type: item.type,
    personalRating: item.personalRating ?? null,
    progressMinutes: item.progressMinutes ?? null,
    totalRuntimeMinutes: item.totalRuntimeMinutes ?? null,
    addedAt: item.addedAt ?? null,
  };
}

export function serializeReview(review, currentUserId = null) {
  const likedIds = Array.isArray(review.likedByUserIds) ? review.likedByUserIds : [];
  return {
    id: String(review._id),
    movieId: review.movieId,
    userId: review.userId,
    userDisplayName: review.userDisplayName,
    userProfilePictureUrl: review.userProfilePictureUrl ?? null,
    rating: review.rating,
    text: review.text,
    spoiler: Boolean(review.spoiler),
    likeCount: likedIds.length,
    likedByCurrentUser: Boolean(currentUserId && likedIds.includes(String(currentUserId))),
    replies: (review.replies || []).map((rep) => ({
      id: rep.id,
      userId: rep.userId,
      userDisplayName: rep.userDisplayName,
      text: rep.text,
      createdAt: rep.createdAt,
    })),
    createdAt: review.createdAt,
  };
}
