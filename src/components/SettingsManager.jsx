import React, { useState, useRef, useEffect } from 'react';
import { useAcademy } from '../context/AcademyContext';
import {
  Building,
  RotateCcw,
  Percent,
  Lock,
  Upload,
  Trash2,
  Stamp,
  Palette,
  Receipt,
  Sliders,
  Image as ImageIcon,
  Landmark,
  ShieldCheck,
  MessageSquareHeart,
  CheckCircle2
} from 'lucide-react';
import { processSignatureFile } from '../utils/signatureLoader';

const BRAND_ACCENTS = [
  { id: 'cyan', label: 'Cyan Teal (Default)', swatch: 'bg-cyan-600', ring: 'ring-cyan-500' },
  { id: 'indigo', label: 'Royal Indigo', swatch: 'bg-indigo-600', ring: 'ring-indigo-500' },
  { id: 'blue', label: 'Corporate Blue', swatch: 'bg-blue-600', ring: 'ring-blue-500' },
  { id: 'emerald', label: 'Emerald Mint', swatch: 'bg-emerald-600', ring: 'ring-emerald-500' },
  { id: 'violet', label: 'Modern Violet', swatch: 'bg-violet-600', ring: 'ring-violet-500' }
];

export default function SettingsManager() {
  const {
    settings,
    isAdminOrSuperAdmin,
    companySignature,
    updateCompanySignature,
    removeCompanySignature,
    companyLogo,
    updateCompanyLogo,
    removeCompanyLogo,
    saveOrganizationSettings,
    addToast
  } = useAcademy();

  const sigFileInputRef = useRef(null);
  const logoFileInputRef = useRef(null);
  const [isProcessingSig, setIsProcessingSig] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('branding'); // 'branding' | 'billing' | 'policies'

  const [formData, setFormData] = useState({
    ...settings,
    baseCourseFee: settings.baseCourseFee ?? 15000,
    baseInternshipFee: settings.baseInternshipFee ?? 15000,
    baseDualFee: settings.baseDualFee ?? 30000,
    gstPercent: settings.gstPercent ?? 18,
    taxRate: settings.taxRate ?? 18,
    defaultInstallmentMonths: settings.defaultInstallmentMonths ?? 3,
    minAttendanceThreshold: settings.minAttendanceThreshold ?? 75,
    overdueGraceDays: settings.overdueGraceDays ?? 3,
    autoRemindersEnabled: settings.autoRemindersEnabled !== false,
    feedbackEnabled: settings.feedbackEnabled !== false,
    allowAnonymousFeedback: settings.allowAnonymousFeedback !== false,
    showOrgBadgeInHeader: settings.showOrgBadgeInHeader !== false,
    brandAccent: settings.brandAccent || 'cyan',
    footerText: settings.footerText || 'Minimal Light Edition',
    invoicePrefix: settings.invoicePrefix || 'CONV/26-27/',
    sacCode: settings.sacCode || '999293',
    signatoryName: settings.signatoryName || 'Authorised Signatory',
    signatoryRole: settings.signatoryRole || 'Authorised Signatory'
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      ...settings
    }));
  }, [settings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!isAdminOrSuperAdmin) {
      addToast('Restricted: Only Super Admin or Admin can modify institution settings.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      await saveOrganizationSettings(formData);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file (PNG, JPG, SVG, or WebP) for the organization logo.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      addToast('Logo image must be under 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateCompanyLogo(reader.result);
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handleResetData = () => {
    if (!isAdminOrSuperAdmin) {
      addToast('Restricted: Only Super Admin or Admin can perform system reset.', 'error');
      return;
    }
    if (window.confirm('Reset local storage and refresh to factory defaults?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const baseCourse = Number(formData.baseCourseFee) || 15000;
  const gstPct = Number(formData.gstPercent) || 0;
  const computedGst = Math.round(baseCourse * (gstPct / 100));
  const computedTotal = baseCourse + computedGst;
  const instMonths = Number(formData.defaultInstallmentMonths) || 3;

  return (
    <div className="space-y-4 animate-in fade-in duration-200 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Organization & Portal Customizations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {formData.name || 'Convosis Technologies Private Limited'} • Branding, invoice bank details, tuition & academic policies
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono bg-cyan-50 text-cyan-800 border border-cyan-200 px-2.5 py-1 rounded-lg self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
          <span className="font-bold">{formData.orgNumber || 'CV-ORG-2026'}</span>
        </div>
      </div>

      {/* RBAC Notice if not Admin */}
      {!isAdminOrSuperAdmin && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>You are viewing this configuration in read-only mode. Only <strong>Super Admin</strong> or <strong>Admin</strong> users can modify settings.</span>
        </div>
      )}

      {/* Section Sub-Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200/80 pb-2 overflow-x-auto scrollbar-none text-xs">
        <button
          type="button"
          onClick={() => setActiveSection('branding')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeSection === 'branding'
              ? 'bg-cyan-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Identity & Branding</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('billing')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeSection === 'billing'
              ? 'bg-cyan-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Tuition, Bank & Invoices</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('policies')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
            activeSection === 'policies'
              ? 'bg-cyan-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Academic & Feedback Policies</span>
        </button>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="glass-card rounded-xl p-5 border space-y-5 bg-white/95">

        {/* SECTION 1: IDENTITY & BRANDING */}
        {activeSection === 'branding' && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100 mb-3">
                <Building className="w-4 h-4 text-cyan-600" />
                <h2 className="text-sm font-bold text-slate-900">Company & Academy Legal Entity</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company Legal Entity Name *</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-bold text-sm disabled:opacity-75"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Short Display Name</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.shortName || ''}
                    onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
                    placeholder="Convosis Technologies"
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Division / Subname</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.subname || ''}
                    onChange={(e) => setFormData({ ...formData, subname: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Portal Tagline</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.tagline || ''}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="Bridging Industry & Engineering Excellence"
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Official Website</label>
                  <input
                    type="url"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.website || ''}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Unique Organization Number *</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.orgNumber || 'CV-ORG-2026'}
                    onChange={(e) => setFormData({ ...formData, orgNumber: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono font-bold text-cyan-800 disabled:opacity-75"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">CIN (Corporate Identity Number)</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.cinNumber || ''}
                    onChange={(e) => setFormData({ ...formData, cinNumber: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">GSTIN / Tax ID Number</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.taxId || ''}
                    onChange={(e) => setFormData({ ...formData, taxId: e.target.value, gstin: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Primary Admissions Email *</label>
                  <input
                    type="email"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-600 block mb-1">Registered Headquarters Address</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">City</label>
                    <input
                      type="text"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.city || ''}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">State</label>
                    <input
                      type="text"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.state || ''}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">PIN / ZIP Code</label>
                    <input
                      type="text"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.pincode || ''}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Organization Logo & Visual Branding */}
            <div className="pt-3 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-cyan-600" />
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Organization Logo & Portal Appearance
                </h3>
              </div>

              <input
                type="file"
                ref={logoFileInputRef}
                accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-44 h-14 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-2 overflow-hidden shadow-2xs">
                    <img
                      src={companyLogo || '/assets/convosis-logo-full.png'}
                      alt="Organization Logo"
                      className="max-h-11 max-w-[160px] w-auto object-contain"
                    />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-slate-900">
                      {companyLogo ? 'Custom Organization Logo Active' : 'Default Convosis Brand Mark'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Displayed in the header, official invoices, and receipts
                    </div>
                  </div>
                </div>

                {isAdminOrSuperAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 shadow-xs cursor-pointer transition-all"
                    >
                      <Upload className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{companyLogo ? 'Replace Logo' : 'Upload Custom Logo'}</span>
                    </button>

                    {companyLogo && (
                      <button
                        type="button"
                        onClick={removeCompanyLogo}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Brand Accent & Portal UI Customizations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Brand Accent Palette</label>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_ACCENTS.map((accent) => {
                      const selected = formData.brandAccent === accent.id;
                      return (
                        <button
                          key={accent.id}
                          type="button"
                          disabled={!isAdminOrSuperAdmin}
                          onClick={() => setFormData({ ...formData, brandAccent: accent.id })}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                            selected
                              ? `border-slate-800 bg-white shadow-xs ring-2 ${accent.ring}/30 text-slate-900`
                              : 'border-slate-200 bg-slate-50/60 text-slate-600 hover:bg-white'
                          }`}
                        >
                          <span className={`w-3 h-3 rounded-full ${accent.swatch}`} />
                          <span>{accent.label.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">Portal Footer Edition Label</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.footerText || ''}
                    onChange={(e) => setFormData({ ...formData, footerText: e.target.value })}
                    placeholder="Minimal Light Edition"
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <label className="sm:col-span-2 flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer">
                  <div>
                    <div className="font-bold text-slate-800">Show Organization Code Pill in Top Header</div>
                    <div className="text-[10px] text-slate-500">Displays quick-copy organization badge ({formData.orgNumber}) next to the logo</div>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!isAdminOrSuperAdmin}
                    checked={formData.showOrgBadgeInHeader !== false}
                    onChange={(e) => setFormData({ ...formData, showOrgBadgeInHeader: e.target.checked })}
                    className="w-4 h-4 accent-cyan-600 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: TUITION, BANK & INVOICES */}
        {activeSection === 'billing' && (
          <div className="space-y-5">
            {/* Standard Tuition & GST Settings */}
            <div>
              <div className="flex items-center gap-2 pb-2">
                <Percent className="w-4 h-4 text-cyan-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Standard Tuition, Currency & GST Tax Rates
                </h3>
              </div>

              <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-200 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Tuition Currency</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        disabled={!isAdminOrSuperAdmin}
                        value={formData.currency || '₹'}
                        onChange={(e) => {
                          const symbol = e.target.value;
                          const codeMap = { '₹': 'INR', '$': 'USD', '€': 'EUR', '£': 'GBP', 'AED': 'AED' };
                          setFormData({ ...formData, currency: symbol, currencyCode: codeMap[symbol] || 'INR' });
                        }}
                        className="w-full px-2 py-1.5 rounded-lg glass-input font-bold cursor-pointer disabled:opacity-75"
                      >
                        <option value="₹">₹ (INR)</option>
                        <option value="$">$ (USD)</option>
                        <option value="€">€ (EUR)</option>
                        <option value="£">£ (GBP)</option>
                        <option value="AED">AED</option>
                      </select>
                      <input
                        type="text"
                        disabled={!isAdminOrSuperAdmin}
                        value={formData.currencyCode || 'INR'}
                        onChange={(e) => setFormData({ ...formData, currencyCode: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg glass-input font-mono text-center disabled:opacity-75"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Mandatory GST Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.gstPercent}
                      onChange={(e) => setFormData({ ...formData, gstPercent: Number(e.target.value), taxRate: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input font-bold text-slate-900 disabled:opacity-75"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Default Installment Months</label>
                    <select
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.defaultInstallmentMonths || 3}
                      onChange={(e) => setFormData({ ...formData, defaultInstallmentMonths: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input font-bold text-slate-900 disabled:opacity-75"
                    >
                      <option value={2}>2 Months Plan</option>
                      <option value={3}>3 Months Plan (Standard)</option>
                      <option value={4}>4 Months Plan</option>
                      <option value={6}>6 Months Plan</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Course Base Fee ({formData.currency})</label>
                    <input
                      type="number"
                      min="0"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.baseCourseFee}
                      onChange={(e) => setFormData({ ...formData, baseCourseFee: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input font-bold text-slate-900 disabled:opacity-75"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Internship Base Fee ({formData.currency})</label>
                    <input
                      type="number"
                      min="0"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.baseInternshipFee}
                      onChange={(e) => setFormData({ ...formData, baseInternshipFee: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input font-bold text-slate-900 disabled:opacity-75"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Dual-Track Base Fee ({formData.currency})</label>
                    <input
                      type="number"
                      min="0"
                      disabled={!isAdminOrSuperAdmin}
                      value={formData.baseDualFee}
                      onChange={(e) => setFormData({ ...formData, baseDualFee: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input font-bold text-slate-900 disabled:opacity-75"
                    />
                  </div>
                </div>

                {/* Calculated Breakdown Display */}
                <div className="pt-2 border-t border-cyan-200 flex flex-wrap items-center justify-between text-xs">
                  <span className="text-slate-600">
                    Course Tuition Computation: <strong>{formData.currency}{baseCourse.toLocaleString()}</strong> Base + <strong>{gstPct}% GST</strong> ({formData.currency}{computedGst.toLocaleString()})
                  </span>
                  <span className="font-extrabold text-cyan-900 text-sm">
                    Total Payable: {formData.currency}{computedTotal.toLocaleString()}
                  </span>
                </div>
                <div className="text-[10px] text-emerald-700 font-bold text-right">
                  Standard {instMonths}-Month Plan: {instMonths}x {formData.currency}{Math.round(computedTotal / instMonths).toLocaleString()} / month
                </div>
              </div>
            </div>

            {/* Invoice, Bank & UPI Settlement Customizations */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-cyan-600" />
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Invoice Formatting, Bank & UPI Settlement Details
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Invoice Number Prefix</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.invoicePrefix || ''}
                    onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value })}
                    placeholder="CONV/26-27/"
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">SAC / HSN Code</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.sacCode || ''}
                    onChange={(e) => setFormData({ ...formData, sacCode: e.target.value })}
                    placeholder="999293"
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Finance / Billing Email</label>
                  <input
                    type="email"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.financeEmail || ''}
                    onChange={(e) => setFormData({ ...formData, financeEmail: e.target.value })}
                    placeholder="billing@convosis.com"
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bank Name</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.bankName || ''}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="e.g. HDFC Bank / ICICI Bank"
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.accountNumber || ''}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    placeholder="Account No."
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">IFSC Code</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.ifscCode || ''}
                    onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value })}
                    placeholder="e.g. HDFC0001234"
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono uppercase disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Default UPI ID / Transaction ID</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.upiId || ''}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                    placeholder="convosis@upi"
                    className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Signatory Name</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.signatoryName || ''}
                    onChange={(e) => setFormData({ ...formData, signatoryName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Signatory Designation</label>
                  <input
                    type="text"
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.signatoryRole || ''}
                    onChange={(e) => setFormData({ ...formData, signatoryRole: e.target.value })}
                    placeholder="Authorised Signatory"
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="font-semibold text-slate-600 block mb-1">Default Invoice Payment Terms</label>
                  <textarea
                    rows={2}
                    disabled={!isAdminOrSuperAdmin}
                    value={formData.invoiceTerms || ''}
                    onChange={(e) => setFormData({ ...formData, invoiceTerms: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                  />
                </div>
              </div>
            </div>

            {/* Company Authorised Signature & Seal */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 pb-2">
                <Stamp className="w-4 h-4 text-cyan-600" />
                <h3 className="font-bold text-slate-800 text-xs">
                  Company Authorised Signature & Seal (Retainer & Tax Invoices)
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                Upload the official authorised signatory scan or digital stamp. Supports PDF files or images (PNG, JPG, SVG).
              </p>

              <input
                type="file"
                ref={sigFileInputRef}
                accept=".pdf,image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setIsProcessingSig(true);
                    const dataUrl = await processSignatureFile(file);
                    updateCompanySignature(dataUrl);
                  } catch (err) {
                    addToast('Failed to process signature: ' + err.message, 'error');
                  } finally {
                    setIsProcessingSig(false);
                    if (e.target) e.target.value = '';
                  }
                }}
              />

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-48 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-2 overflow-hidden shadow-2xs">
                    {companySignature ? (
                      <img
                        src={companySignature}
                        alt="Company Authorised Signature"
                        className="max-h-14 max-w-[180px] w-auto object-contain"
                      />
                    ) : (
                      <svg viewBox="0 0 160 50" className="w-36 h-12 text-slate-800">
                        <path
                          d="M 8 36 Q 24 10 34 27 T 48 29 Q 62 4 68 31 T 88 27 Q 102 14 122 34 Q 138 29 152 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M 18 21 Q 48 14 82 21 T 136 17"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-slate-900">
                      {companySignature ? 'Custom Signature Active' : 'Default Convosis Handwritten Signature'}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {companySignature ? 'Rendered from uploaded company file' : 'Official Convosis authorized signatory'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sigFileInputRef.current?.click()}
                    disabled={isProcessingSig || !isAdminOrSuperAdmin}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 shadow-xs cursor-pointer transition-all disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{isProcessingSig ? 'Extracting PDF...' : companySignature ? 'Replace PDF/Image' : 'Upload Signature PDF'}</span>
                  </button>

                  {companySignature && isAdminOrSuperAdmin && (
                    <button
                      type="button"
                      onClick={removeCompanySignature}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer transition-all"
                      title="Reset to default Convosis handwritten signature"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: ACADEMIC, SUPPORT & FEEDBACK POLICIES */}
        {activeSection === 'policies' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <MessageSquareHeart className="w-4 h-4 text-cyan-600" />
              <h3 className="text-sm font-bold text-slate-900">Academic, Attendance & Student Feedback Policies</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Minimum Attendance Threshold (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  disabled={!isAdminOrSuperAdmin}
                  value={formData.minAttendanceThreshold}
                  onChange={(e) => setFormData({ ...formData, minAttendanceThreshold: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-lg glass-input font-bold disabled:opacity-75"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Students below {formData.minAttendanceThreshold}% trigger attendance warning alerts.
                </p>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Installment Overdue Grace Period (Days)</label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  disabled={!isAdminOrSuperAdmin}
                  value={formData.overdueGraceDays}
                  onChange={(e) => setFormData({ ...formData, overdueGraceDays: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 rounded-lg glass-input font-bold disabled:opacity-75"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Days after due date before marking installment overdue.
                </p>
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Support WhatsApp Number</label>
                <input
                  type="text"
                  disabled={!isAdminOrSuperAdmin}
                  value={formData.supportWhatsapp || ''}
                  onChange={(e) => setFormData({ ...formData, supportWhatsapp: e.target.value })}
                  placeholder="+91 8943440266"
                  className="w-full px-3 py-1.5 rounded-lg glass-input disabled:opacity-75"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Official LinkedIn / Social URL</label>
                <input
                  type="url"
                  disabled={!isAdminOrSuperAdmin}
                  value={formData.linkedinUrl || ''}
                  onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/company/convosis"
                  className="w-full px-3 py-1.5 rounded-lg glass-input font-mono disabled:opacity-75"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Enable Automated Installment Due Reminders</div>
                  <div className="text-[10px] text-slate-500">Allows automatic email scheduling for pending and overdue fee milestones</div>
                </div>
                <input
                  type="checkbox"
                  disabled={!isAdminOrSuperAdmin}
                  checked={formData.autoRemindersEnabled !== false}
                  onChange={(e) => setFormData({ ...formData, autoRemindersEnabled: e.target.checked })}
                  className="w-4 h-4 accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Enable Student Feedback Module</div>
                  <div className="text-[10px] text-slate-500">Activates the Student Feedback tab and candidate profile feedback actions</div>
                </div>
                <input
                  type="checkbox"
                  disabled={!isAdminOrSuperAdmin}
                  checked={formData.feedbackEnabled !== false}
                  onChange={(e) => setFormData({ ...formData, feedbackEnabled: e.target.checked })}
                  className="w-4 h-4 accent-cyan-600 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Allow Anonymous Student Feedback Submissions</div>
                  <div className="text-[10px] text-slate-500">Permits candidates to submit course or mentor feedback without disclosing identity</div>
                </div>
                <input
                  type="checkbox"
                  disabled={!isAdminOrSuperAdmin}
                  checked={formData.allowAnonymousFeedback !== false}
                  onChange={(e) => setFormData({ ...formData, allowAnonymousFeedback: e.target.checked })}
                  className="w-4 h-4 accent-cyan-600 cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {isAdminOrSuperAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleResetData}
              className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Local Storage</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white shadow-xs transition-all cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Configuration Changes'}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
