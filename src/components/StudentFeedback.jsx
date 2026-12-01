import React, { useState, useEffect, useMemo } from 'react';
import { useAcademy } from '../context/AcademyContext';
import {
  MessageSquare,
  Star,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Trash2,
  User,
  BookOpen,
  X,
  Reply,
  Shield
} from 'lucide-react';

const CATEGORIES = [
  { id: 'course_content', label: 'Course Content & Curriculum' },
  { id: 'instructor', label: 'Instructor & Mentorship' },
  { id: 'labs_projects', label: 'Labs & Hands-On Projects' },
  { id: 'support', label: 'Administration & Support' },
  { id: 'placement', label: 'Career & Placement' },
  { id: 'general', label: 'General Experience' }
];

const STATUS_BADGES = {
  new: { label: 'New', cls: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  reviewed: { label: 'Reviewed', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  actioned: { label: 'Actioned', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
};

const SENTIMENT_BADGES = {
  positive: { label: 'Positive', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  neutral: { label: 'Neutral', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  needs_attention: { label: 'Needs Attention', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
};

function StarRatingInput({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-0.5 cursor-pointer transition-transform hover:scale-110"
            title={`${star} Star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`w-4 h-4 ${
                star <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          </button>
        ))}
        <span className="text-[11px] font-bold text-slate-600 ml-1 w-6 text-right">{value}/5</span>
      </div>
    </div>
  );
}

function StarDisplay({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
          }`}
        />
      ))}
    </div>
  );
}

export default function StudentFeedback() {
  const {
    studentFeedbacks,
    addStudentFeedback,
    respondToFeedback,
    updateFeedbackStatus,
    deleteStudentFeedback,
    students,
    allPrograms,
    settings,
    isAdminOrSuperAdmin,
    feedbackTargetStudent,
    setFeedbackTargetStudent,
    addToast
  } = useAcademy();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');

  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [respondingItem, setRespondingItem] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [responseStatus, setResponseStatus] = useState('reviewed');

  const [formState, setFormState] = useState({
    studentId: '',
    studentName: '',
    studentEmail: '',
    programTitle: '',
    category: 'course_content',
    overallRating: 5,
    instructorRating: 5,
    curriculumRating: 5,
    supportRating: 5,
    title: '',
    comments: '',
    suggestions: '',
    isAnonymous: false
  });

  // Pre-fill when navigated from StudentsDirectory for a specific student
  useEffect(() => {
    if (feedbackTargetStudent) {
      setFormState({
        studentId: feedbackTargetStudent.id || '',
        studentName: feedbackTargetStudent.name || '',
        studentEmail: feedbackTargetStudent.email || '',
        programTitle: feedbackTargetStudent.programTitle || '',
        category: 'course_content',
        overallRating: 5,
        instructorRating: 5,
        curriculumRating: 5,
        supportRating: 5,
        title: '',
        comments: '',
        suggestions: '',
        isAnonymous: false
      });
      setIsSubmitOpen(true);
      setFeedbackTargetStudent(null);
    }
  }, [feedbackTargetStudent, setFeedbackTargetStudent]);

  const handleSelectStudent = (studentId) => {
    const found = students.find((s) => s.id === studentId);
    if (found) {
      setFormState((prev) => ({
        ...prev,
        studentId: found.id,
        studentName: found.name,
        studentEmail: found.email,
        programTitle: found.programTitle || prev.programTitle
      }));
    } else {
      setFormState((prev) => ({
        ...prev,
        studentId: '',
        studentName: '',
        studentEmail: ''
      }));
    }
  };

  const handleCreateFeedback = async (e) => {
    e.preventDefault();
    if (!formState.comments.trim()) {
      addToast('Please enter feedback comments before submitting.', 'error');
      return;
    }
    if (!formState.isAnonymous && !formState.studentName.trim()) {
      addToast('Please select a candidate, enter a name, or choose anonymous submission.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await addStudentFeedback(formState);
      setIsSubmitOpen(false);
      setFormState({
        studentId: '',
        studentName: '',
        studentEmail: '',
        programTitle: '',
        category: 'course_content',
        overallRating: 5,
        instructorRating: 5,
        curriculumRating: 5,
        supportRating: 5,
        title: '',
        comments: '',
        suggestions: '',
        isAnonymous: false
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenRespond = (item) => {
    setRespondingItem(item);
    setResponseText(item.adminResponse || '');
    setResponseStatus(item.status === 'new' ? 'reviewed' : item.status);
  };

  const handleSaveResponse = async (e) => {
    e.preventDefault();
    if (!respondingItem) return;
    await respondToFeedback(respondingItem.id, {
      adminResponse: responseText,
      status: responseStatus
    });
    setRespondingItem(null);
  };

  // Summary metrics
  const stats = useMemo(() => {
    const total = studentFeedbacks.length;
    if (total === 0) {
      return {
        total: 0,
        avgOverall: 0,
        avgInstructor: 0,
        avgCurriculum: 0,
        avgSupport: 0,
        positiveRate: 0,
        pendingCount: 0,
        attentionCount: 0
      };
    }
    const sum = studentFeedbacks.reduce(
      (acc, f) => ({
        overall: acc.overall + (Number(f.overallRating) || 0),
        instructor: acc.instructor + (Number(f.instructorRating) || 0),
        curriculum: acc.curriculum + (Number(f.curriculumRating) || 0),
        support: acc.support + (Number(f.supportRating) || 0),
        positive: acc.positive + (f.sentiment === 'positive' ? 1 : 0),
        pending: acc.pending + (f.status === 'new' ? 1 : 0),
        attention: acc.attention + (f.sentiment === 'needs_attention' ? 1 : 0)
      }),
      { overall: 0, instructor: 0, curriculum: 0, support: 0, positive: 0, pending: 0, attention: 0 }
    );
    return {
      total,
      avgOverall: (sum.overall / total).toFixed(1),
      avgInstructor: (sum.instructor / total).toFixed(1),
      avgCurriculum: (sum.curriculum / total).toFixed(1),
      avgSupport: (sum.support / total).toFixed(1),
      positiveRate: Math.round((sum.positive / total) * 100),
      pendingCount: sum.pending,
      attentionCount: sum.attention
    };
  }, [studentFeedbacks]);

  // Filtered list
  const filteredFeedbacks = useMemo(() => {
    return studentFeedbacks.filter((fb) => {
      if (categoryFilter !== 'all' && fb.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && fb.status !== statusFilter) return false;
      if (ratingFilter === '5' && fb.overallRating !== 5) return false;
      if (ratingFilter === '4' && fb.overallRating !== 4) return false;
      if (ratingFilter === 'low' && fb.overallRating > 3) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = [
          fb.studentName,
          fb.studentEmail,
          fb.programTitle,
          fb.title,
          fb.comments,
          fb.suggestions
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [studentFeedbacks, categoryFilter, statusFilter, ratingFilter, query]);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Student Feedback & Experience
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Capture candidate ratings, track curriculum & mentor satisfaction, and resolve feedback actions
          </p>
        </div>

        <button
          onClick={() => setIsSubmitOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Student Feedback</span>
        </button>
      </div>

      {/* Summary Analytics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="glass-card rounded-xl p-3.5 border bg-white/90">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
            <span>Total Feedbacks</span>
            <MessageSquare className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</div>
          <div className="text-[10px] text-slate-500 mt-1">
            {stats.pendingCount} awaiting review
          </div>
        </div>

        <div className="glass-card rounded-xl p-3.5 border bg-white/90">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
            <span>Average Overall Rating</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold text-slate-900">{stats.avgOverall}</span>
            <span className="text-xs text-slate-400 font-semibold">/ 5.0</span>
          </div>
          <div className="mt-1">
            <StarDisplay rating={Number(stats.avgOverall)} />
          </div>
        </div>

        <div className="glass-card rounded-xl p-3.5 border bg-white/90">
          <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
            <span>Positive Sentiment</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.positiveRate}%</div>
          <div className="text-[10px] text-slate-500 mt-1">
            {stats.attentionCount > 0 ? (
              <span className="text-rose-600 font-semibold">{stats.attentionCount} need attention</span>
            ) : (
              '4★ & 5★ satisfaction share'
            )}
          </div>
        </div>

        <div className="glass-card rounded-xl p-3.5 border bg-white/90 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500">Dimension Breakdown</div>
          {[
            { label: 'Instructor', val: stats.avgInstructor },
            { label: 'Curriculum', val: stats.avgCurriculum },
            { label: 'Support', val: stats.avgSupport }
          ].map((m) => (
            <div key={m.label} className="flex items-center gap-2 text-[10px]">
              <span className="w-16 text-slate-600 font-semibold">{m.label}</span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-600 rounded-full"
                  style={{ width: `${Math.min(100, (Number(m.val) / 5) * 100)}%` }}
                />
              </div>
              <span className="w-6 text-right font-bold text-slate-700">{m.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-xl p-3.5 border bg-white/90 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, program, or comments..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg glass-input outline-hidden"
            />
          </div>

          <div className="flex items-center gap-1 text-slate-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg glass-input cursor-pointer"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg glass-input cursor-pointer"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars Only</option>
            <option value="4">4 Stars</option>
            <option value="low">≤ 3 Stars (Follow-up)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg glass-input cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="actioned">Actioned</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        <div className="text-[11px] text-slate-500 font-medium">
          Showing <strong className="text-cyan-700">{filteredFeedbacks.length}</strong> of {studentFeedbacks.length}
        </div>
      </div>

      {/* Feedback Feed */}
      {filteredFeedbacks.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 border bg-white/90 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 border border-cyan-200 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">
            {studentFeedbacks.length === 0 ? 'No Student Feedback Submitted Yet' : 'No Feedback Matches Your Filters'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Collect ratings and qualitative feedback from enrolled students on courses, instructors, labs, and academy support.
          </p>
          <button
            onClick={() => setIsSubmitOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record First Feedback</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFeedbacks.map((fb) => {
            const catObj = CATEGORIES.find((c) => c.id === fb.category);
            const statusObj = STATUS_BADGES[fb.status] || STATUS_BADGES.new;
            const sentObj = SENTIMENT_BADGES[fb.sentiment] || SENTIMENT_BADGES.positive;
            const dateText = fb.createdAt ? new Date(fb.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

            return (
              <div key={fb.id} className="glass-card rounded-2xl p-4 border bg-white/95 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border ${
                        fb.isAnonymous
                          ? 'bg-slate-100 text-slate-500 border-slate-200'
                          : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                      }`}>
                        {fb.isAnonymous ? <Shield className="w-4 h-4" /> : (fb.studentName?.charAt(0).toUpperCase() || <User className="w-4 h-4" />)}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                          <span>{fb.isAnonymous ? 'Anonymous Candidate' : (fb.studentName || 'Candidate')}</span>
                          {fb.studentId && !fb.isAnonymous && (
                            <span className="font-mono text-[10px] text-slate-400">({fb.studentId})</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          {fb.programTitle && (
                            <span className="inline-flex items-center gap-1 text-cyan-700 font-semibold">
                              <BookOpen className="w-2.5 h-2.5" />
                              {fb.programTitle}
                            </span>
                          )}
                          {dateText && <span>• {dateText}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${sentObj.cls}`}>
                        {sentObj.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusObj.cls}`}>
                        {statusObj.label}
                      </span>
                    </div>
                  </div>

                  {/* Category + Rating Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      {catObj?.label || fb.category}
                    </span>
                    <div className="flex items-center gap-2">
                      <StarDisplay rating={fb.overallRating} />
                      <span className="text-xs font-extrabold text-slate-800">{fb.overallRating}.0</span>
                    </div>
                  </div>

                  {/* Sub-ratings */}
                  <div className="grid grid-cols-3 gap-2 text-[10px] text-center">
                    <div className="p-1.5 rounded-lg bg-slate-50/80 border border-slate-100">
                      <span className="text-slate-500 block">Instructor</span>
                      <span className="font-bold text-slate-800">{fb.instructorRating}/5 ★</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50/80 border border-slate-100">
                      <span className="text-slate-500 block">Curriculum</span>
                      <span className="font-bold text-slate-800">{fb.curriculumRating}/5 ★</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-50/80 border border-slate-100">
                      <span className="text-slate-500 block">Support</span>
                      <span className="font-bold text-slate-800">{fb.supportRating}/5 ★</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="space-y-1.5 text-xs">
                    {fb.title && <h4 className="font-bold text-slate-900">{fb.title}</h4>}
                    <p className="text-slate-700 leading-relaxed">{fb.comments}</p>
                    {fb.suggestions && (
                      <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/70 text-[11px] text-amber-900">
                        <strong className="font-semibold">Suggestion:</strong> {fb.suggestions}
                      </div>
                    )}
                  </div>

                  {/* Official Response */}
                  {fb.adminResponse && (
                    <div className="p-2.5 rounded-xl bg-cyan-50/70 border border-cyan-200 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold text-cyan-800">
                        <span>Official Response ({fb.respondedBy || 'Admin'})</span>
                        {fb.respondedAt && (
                          <span>{new Date(fb.respondedAt).toLocaleDateString('en-GB')}</span>
                        )}
                      </div>
                      <p className="text-slate-700 text-[11px]">{fb.adminResponse}</p>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <select
                      value={fb.status}
                      onChange={(e) => updateFeedbackStatus(fb.id, e.target.value)}
                      className="px-2 py-1 rounded-lg glass-input text-[11px] font-semibold cursor-pointer"
                    >
                      <option value="new">Mark: New</option>
                      <option value="reviewed">Mark: Reviewed</option>
                      <option value="actioned">Mark: Actioned</option>
                      <option value="resolved">Mark: Resolved</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenRespond(fb)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold text-cyan-700 hover:bg-cyan-50 border border-cyan-200 cursor-pointer transition-all"
                    >
                      <Reply className="w-3 h-3" />
                      <span>{fb.adminResponse ? 'Edit Reply' : 'Respond'}</span>
                    </button>

                    {isAdminOrSuperAdmin && (
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this student feedback record?')) {
                            deleteStudentFeedback(fb.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer"
                        title="Delete Feedback"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Feedback Modal */}
      {isSubmitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="glass-card rounded-2xl max-w-lg w-full p-5 sm:p-6 border shadow-2xl bg-white space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-600" />
                <h2 className="text-base font-bold text-slate-900">Submit Student Feedback</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSubmitOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFeedback} className="space-y-3 text-xs">
              {settings?.allowAnonymousFeedback !== false && (
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <div>
                    <span className="font-bold text-slate-800 block">Submit Anonymously</span>
                    <span className="text-[10px] text-slate-500">Hide candidate name & email from feedback feed</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formState.isAnonymous}
                    onChange={(e) => setFormState({ ...formState, isAnonymous: e.target.checked })}
                    className="w-4 h-4 accent-cyan-600 cursor-pointer"
                  />
                </label>
              )}

              {!formState.isAnonymous && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {students.length > 0 && (
                    <div className="sm:col-span-2">
                      <label className="font-semibold text-slate-700 block mb-1">Select Enrolled Candidate (Optional)</label>
                      <select
                        value={formState.studentId}
                        onChange={(e) => handleSelectStudent(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg glass-input cursor-pointer"
                      >
                        <option value="">-- Enter Candidate Manually or Select --</option>
                        {students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.id}) — {s.programTitle}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Candidate Name *</label>
                    <input
                      type="text"
                      value={formState.studentName}
                      onChange={(e) => setFormState({ ...formState, studentName: e.target.value })}
                      placeholder="Student full name"
                      className="w-full px-3 py-1.5 rounded-lg glass-input"
                      required={!formState.isAnonymous}
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Candidate Email</label>
                    <input
                      type="email"
                      value={formState.studentEmail}
                      onChange={(e) => setFormState({ ...formState, studentEmail: e.target.value })}
                      placeholder="student@example.com"
                      className="w-full px-3 py-1.5 rounded-lg glass-input"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Program / Batch</label>
                  {allPrograms.length > 0 ? (
                    <select
                      value={formState.programTitle}
                      onChange={(e) => setFormState({ ...formState, programTitle: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg glass-input cursor-pointer"
                    >
                      <option value="">Select Program</option>
                      {allPrograms.map((p) => (
                        <option key={p.id} value={p.title}>{p.title}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formState.programTitle}
                      onChange={(e) => setFormState({ ...formState, programTitle: e.target.value })}
                      placeholder="e.g. Data Science and AI"
                      className="w-full px-3 py-1.5 rounded-lg glass-input"
                    />
                  )}
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Feedback Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Ratings */}
              <div className="p-3 rounded-xl bg-cyan-50/50 border border-cyan-200/80 space-y-1">
                <StarRatingInput
                  label="Overall Experience"
                  value={formState.overallRating}
                  onChange={(v) => setFormState({ ...formState, overallRating: v })}
                />
                <StarRatingInput
                  label="Instructor & Mentorship"
                  value={formState.instructorRating}
                  onChange={(v) => setFormState({ ...formState, instructorRating: v })}
                />
                <StarRatingInput
                  label="Curriculum & Labs"
                  value={formState.curriculumRating}
                  onChange={(v) => setFormState({ ...formState, curriculumRating: v })}
                />
                <StarRatingInput
                  label="Administration & Support"
                  value={formState.supportRating}
                  onChange={(v) => setFormState({ ...formState, supportRating: v })}
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Summary Headline</label>
                <input
                  type="text"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g. Great hands-on labs and clear mentorship"
                  className="w-full px-3 py-1.5 rounded-lg glass-input"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Detailed Feedback *</label>
                <textarea
                  rows={3}
                  value={formState.comments}
                  onChange={(e) => setFormState({ ...formState, comments: e.target.value })}
                  placeholder="Share experience about sessions, pace, projects, or support..."
                  className="w-full px-3 py-1.5 rounded-lg glass-input"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Suggestions for Improvement</label>
                <textarea
                  rows={2}
                  value={formState.suggestions}
                  onChange={(e) => setFormState({ ...formState, suggestions: e.target.value })}
                  placeholder="Optional actionable suggestions..."
                  className="w-full px-3 py-1.5 rounded-lg glass-input"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubmitOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-700 text-white shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Submitting...' : 'Submit Feedback'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Respond / Action Modal */}
      {respondingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="glass-card rounded-2xl max-w-md w-full p-5 border shadow-2xl bg-white space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Respond to Student Feedback</h3>
              <button
                type="button"
                onClick={() => setRespondingItem(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-800">
                {respondingItem.isAnonymous ? 'Anonymous Candidate' : respondingItem.studentName} • {respondingItem.overallRating}★
              </div>
              <p className="text-slate-600 line-clamp-3">{respondingItem.comments}</p>
            </div>

            <form onSubmit={handleSaveResponse} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Update Status</label>
                <select
                  value={responseStatus}
                  onChange={(e) => setResponseStatus(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg glass-input cursor-pointer"
                >
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="actioned">Actioned</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official Response / Action Note</label>
                <textarea
                  rows={3}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Write response or corrective action taken..."
                  className="w-full px-3 py-1.5 rounded-lg glass-input"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRespondingItem(null)}
                  className="px-3 py-1.5 rounded-lg font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-700 text-white cursor-pointer"
                >
                  Save Response
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
