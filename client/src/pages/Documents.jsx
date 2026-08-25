import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Send,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  QrCode,
  Share2,
  ExternalLink
} from 'lucide-react';

// LinkedIn icon (inline SVG component)
const LinkedinIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

function buildLinkedInCertShare(doc) {
  const text = [
    `🎓 Just received my official ${doc.document_type}!\n\n`,
    `📋 Issued by NEXORA University\n`,
    doc.certificate_code ? `🔖 Verification Code: ${doc.certificate_code}\n` : '',
    `\n✅ Digitally sealed & verified through the NEXORA Student Lifecycle Management System.`,
    `\n\n#NEXORA #StudentLife #CertificateIssued #AcademicMilestone`
  ].join('');
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
}

function buildLinkedInAddToCert(doc) {
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: doc.document_type || 'Academic Certificate',
    organizationName: 'NEXORA University',
    issueYear: new Date(doc.applied_date || Date.now()).getFullYear(),
    issueMonth: new Date(doc.applied_date || Date.now()).getMonth() + 1,
    certUrl: 'https://nexora.edu.in/verify',
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function LinkedInDocModal({ doc, onClose }) {
  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#0077b5]/10 border border-[#0077b5]/30">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#0077b5] flex items-center justify-center shrink-0">
            <LinkedinIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-black text-white">{doc.student_name}</p>
            <p className="text-[11px] text-slate-400">{doc.roll_number}</p>
          </div>
        </div>
        <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/60 rounded-xl p-3">
          {`🎓 Just received my official ${doc.document_type}!\n\n📋 Issued by NEXORA University${doc.certificate_code ? '\n🔖 Verification Code: ' + doc.certificate_code : ''}\n\n✅ Digitally sealed & verified.\n\n#NEXORA #StudentLife #CertificateIssued`}
        </div>
      </div>

      <div className="space-y-2.5">
        <a
          href={buildLinkedInCertShare(doc)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 rounded-2xl bg-[#0077b5] hover:bg-[#005f9e] text-white font-black text-sm transition flex items-center justify-center gap-2 shadow-lg"
        >
          <Share2 className="w-4 h-4" />
          Share as LinkedIn Post
        </a>
        <a
          href={buildLinkedInAddToCert(doc)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 rounded-2xl bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#5faadc] border border-[#0077b5]/30 font-black text-sm transition flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Add to LinkedIn Profile
        </a>
      </div>

      <p className="text-[10px] text-slate-500 text-center">
        LinkedIn opens in a new tab. Review the pre-filled content before posting.
      </p>
      <button onClick={onClose} className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition">
        Close
      </button>
    </div>
  );
}
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { BonafideCertificateModal } from '../components/printable/BonafideCertificateModal';

export function Documents() {
  const { user, isAdmin, isFaculty, isStudent } = useAuth();
  const { success, error } = useNotification();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Apply Modal
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    document_type: 'Bonafide Certificate',
    purpose: 'Education Loan / Scholarship Verification'
  });

  // Certificate Preview Modal
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [linkedInDoc, setLinkedInDoc] = useState(null);

  useEffect(() => {
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await api.getDocumentRequests();
      if (res.data) setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_id: user?.student_id || 'stu-1',
        ...applyForm
      };
      const res = await api.applyForDocument(payload);
      if (res.success) {
        success(`${applyForm.document_type} requested successfully! Tracking ID generated.`);
        setIsApplyOpen(false);
        setRequests(prev => [res.data, ...prev]);
      }
    } catch (err) {
      error(err.message || 'Request submission failed');
    }
  };

  const handleApprove = async (docId) => {
    try {
      const res = await api.updateDocumentStatus(docId, 'issued', user?.name || 'Dr. Thanveer Jahan (Dean)');
      if (res.success) {
        success('Certificate issued & digital seal affixed!');
        setRequests(prev => prev.map(d => d.id === docId ? res.data : d));
      }
    } catch (err) {
      error(err.message || 'Failed to approve document');
    }
  };

  const handleOpenCertificate = (doc) => {
    setSelectedDoc(doc);
    setIsPreviewOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" />
              DIGITAL DOCUMENT CLEARANCE DESK
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Bonafide & <span className="text-gradient">Transfer Certificates (TC)</span>
          </h1>
          <p className="text-sm text-slate-400">
            Instant digital issuance of accredited Bonafide letters, Transfer Certificates (TC), Migration certificates & verification seals.
          </p>
        </div>

        <button
          onClick={() => setIsApplyOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 text-white font-bold text-sm shadow-glow-brand transition flex items-center gap-2 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>Apply for Certificate</span>
        </button>
      </div>

      {/* Requests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((doc) => {
          const isIssued = doc.status === 'issued' || doc.status === 'approved';
          const isPending = doc.status === 'under_review' || doc.status === 'submitted';

          return (
            <div
              key={doc.id}
              className="glass-card p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] font-bold text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-white/10">
                    {doc.request_number}
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    isIssued
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                  }`}>
                    {doc.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-1">{doc.document_type}</h3>
                <p className="text-xs text-indigo-300 font-semibold">{doc.student_name} ({doc.roll_number})</p>
                <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                  <em>Purpose:</em> {doc.purpose}
                </p>

                <div className="mt-4 pt-3 border-t border-white/5 text-[11px] text-slate-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Applied Date:</span>
                    <strong className="text-slate-200">{doc.applied_date}</strong>
                  </div>
                  {doc.certificate_code && (
                    <div className="flex justify-between font-mono text-amber-300">
                      <span>Ref Code:</span>
                      <strong>{doc.certificate_code}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-white/5 space-y-2">
                {isIssued ? (
                  <>
                    <button
                      onClick={() => handleOpenCertificate(doc)}
                      className="w-full py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" /> View / Print Certificate
                    </button>
                    <button
                      onClick={() => setLinkedInDoc(doc)}
                      className="w-full py-2 rounded-xl bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#5faadc] border border-[#0077b5]/30 font-bold text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" /> Share on LinkedIn
                    </button>
                  </>
                ) : (isAdmin || isFaculty) ? (
                  <button
                    onClick={() => handleApprove(doc.id)}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Approve & Issue Digital Seal
                  </button>
                ) : (
                  <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Under Registrar Clearance
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Apply Request Modal */}
      <Modal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        title="Apply for Official Academic Certificate"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Certificate Category</label>
            <select
              value={applyForm.document_type}
              onChange={(e) => setApplyForm({ ...applyForm, document_type: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option>Bonafide Certificate</option>
              <option>Transfer Certificate (TC)</option>
              <option>Migration Certificate</option>
              <option>Course Completion & Conduct Letter</option>
              <option>Medium of Instruction Certificate</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">State Purpose of Application</label>
            <textarea
              rows="3"
              required
              placeholder="e.g. Applying for Government Merit Scholarship / Passport verification / Joining Employer..."
              value={applyForm.purpose}
              onChange={(e) => setApplyForm({ ...applyForm, purpose: e.target.value })}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-glow-brand transition"
          >
            Submit Request to Academic Registrar
          </button>
        </form>
      </Modal>

      {/* Official Certificate Printable Modal */}
      <BonafideCertificateModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        docData={selectedDoc}
      />

      {/* LinkedIn Share Modal for Certificates */}
      <Modal
        isOpen={!!linkedInDoc}
        onClose={() => setLinkedInDoc(null)}
        title="Share Certificate on LinkedIn"
        maxWidth="max-w-md"
      >
        {linkedInDoc && (
          <LinkedInDocModal doc={linkedInDoc} onClose={() => setLinkedInDoc(null)} />
        )}
      </Modal>
    </div>
  );
}
