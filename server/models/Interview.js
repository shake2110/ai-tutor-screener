import mongoose from 'mongoose'

const InterviewSchema = new mongoose.Schema(
  {
    // Candidate Information
    name: {
      type: String,
      required: [true, 'Please provide candidate name'],
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Please provide mobile number'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    teachingField: {
      type: String,
      required: [true, 'Please provide teaching field'],
      trim: true,
    },
    yearsOfExperience: {
      type: String,
      required: [true, 'Please provide years of experience'],
      trim: true,
    },
    languagesKnown: {
      type: String,
      trim: true,
    },

    // Interview Questions & Answers
    questions: [
      {
        questionId: Number,
        question: String,
        answer: String,
        duration: Number, // in seconds
      },
    ],
    answers: [
      {
        questionId: Number,
        answer: String,
        hasResponse: { type: Boolean, default: true },
      },
    ],

    // Evaluation Scores
    scores: {
      clarity: {
        score: Number,
        feedback: String,
      },
      simplicity: {
        score: Number,
        feedback: String,
      },
      communication: {
        score: Number,
        feedback: String,
      },
      patience: {
        score: Number,
        feedback: String,
      },
      subjectKnowledge: {
        score: Number,
        feedback: String,
      },
      confidence: {
        score: Number,
        feedback: String,
      },
      fluency: {
        score: Number,
        feedback: String,
      },
      teachingAbility: {
        score: Number,
        feedback: String,
      },
      overallScore: Number,
      finalVerdict: String, // Pass, Fail, Need Improvement
    },

    // Additional Feedback
    strengths: [String],
    weaknesses: [String],
    recommendedFeedback: String,
    summary: {
      type: String,
      default: '',
    },

    // Selection Status
    overallScore: {
      type: Number,
      default: 0,
    },
    result: {
      type: String,
      enum: ['Selected', 'Rejected'],
      default: 'Rejected',
    },

    // File URLs
    videoUrl: {
      type: String,
      default: null,
    },
    pdfUrl: {
      type: String,
      default: null,
    },

    // Metadata
    duration: Number, // Interview duration in seconds
    status: {
      type: String,
      enum: ['pending', 'completed', 'archived'],
      default: 'completed',
    },
    interviewerNotes: String,

    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: 'interviews',
  }
)

// Index for faster queries
InterviewSchema.index({ name: 1, createdAt: -1 })
InterviewSchema.index({ mobile: 1 })
InterviewSchema.index({ teachingField: 1 })
InterviewSchema.index({ createdAt: -1 })

const Interview = mongoose.model('Interview', InterviewSchema)

export default Interview
