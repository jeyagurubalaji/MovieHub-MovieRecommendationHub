import mongoose from 'mongoose';

const featuredMovieSchema = new mongoose.Schema(
  {
    movieId: { type: Number, required: true, unique: true },
    title: { type: String, default: '' },
    posterPath: { type: String, default: null },
    note: { type: String, default: null },
    addedAt: { type: Date, default: Date.now },
  },
  { collection: 'featured_movies', versionKey: false }
);

export default mongoose.model('FeaturedMovie', featuredMovieSchema);
