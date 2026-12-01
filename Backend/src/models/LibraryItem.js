import mongoose from 'mongoose';

export const LIBRARY_TYPES = [
  'FAVORITE',
  'WATCHLIST',
  'WATCHED',
  'HIDDEN',
  'RECENTLY_VIEWED',
  'CONTINUE_WATCHING',
];

const libraryItemSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    movieId: { type: Number, required: true },
    mediaType: { type: String, default: 'movie' },
    type: { type: String, enum: LIBRARY_TYPES, required: true },
    title: { type: String, default: null },
    posterPath: { type: String, default: null },
    releaseDate: { type: String, default: null },
    voteAverage: { type: Number, default: null },
    genreNames: { type: [String], default: [] },
    directorName: { type: String, default: null },
    topCastNames: { type: [String], default: [] },
    personalRating: { type: Number, default: null },
    progressMinutes: { type: Number, default: null },
    totalRuntimeMinutes: { type: Number, default: null },
    addedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'library_items', versionKey: false }
);

libraryItemSchema.index({ userId: 1, movieId: 1, type: 1 }, { unique: true });
libraryItemSchema.index({ userId: 1, type: 1 });

export default mongoose.model('LibraryItem', libraryItemSchema);
