import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    imageUrl: { type: String, default: null },
    options: { type: [optionSchema], default: [] },
    correctOptionId: { type: String, required: true },
  },
  { _id: false }
);

const quizSessionSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: ['TRIVIA', 'GUESS_THE_MOVIE'], required: true },
    questions: { type: [questionSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'quiz_sessions', versionKey: false }
);

export default mongoose.model('QuizSession', quizSessionSchema);
