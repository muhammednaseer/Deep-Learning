'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const candidateSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  currentSalary: z.number().min(0, 'Salary must be positive'),
  currentCurrency: z.string(),
  expectedSalary: z.number().min(0, 'Salary must be positive'),
  expectedCurrency: z.string(),
  discipline: z.string().min(1, 'Discipline is required'),
  location: z.string().min(2, 'Location is required'),
  office: z.enum(['UAE', 'India']),
  yearsOfExperience: z.number().min(0).max(50),
});

const disciplines = [
  'Engineering',
  'Finance',
  'HR',
  'Design',
  'Operations',
  'Sales',
  'Marketing',
];

export default function CandidateEntry() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      fullName: formData.get('fullName') as string,
      currentSalary: Number(formData.get('currentSalary')),
      currentCurrency: formData.get('currentCurrency') as string,
      expectedSalary: Number(formData.get('expectedSalary')),
      expectedCurrency: formData.get('expectedCurrency') as string,
      discipline: formData.get('discipline') as string,
      location: formData.get('location') as string,
      office: formData.get('office') as 'UAE' | 'India',
      yearsOfExperience: Number(formData.get('yearsOfExperience')),
    };

    const result = candidateSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!file) {
      setError('Please upload your CV');
      return;
    }

    setLoading(true);

    try {
      const finalFormData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        finalFormData.append(key, value.toString());
      });
      finalFormData.append('cv', file);

      const response = await fetch('/api/candidates', {
        method: 'POST',
        body: finalFormData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit application');
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-xl shadow-lg border border-gray-100">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h2>
        <p className="text-gray-600 mb-6">Thank you for applying. We have received your details and CV.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-gray-100">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 text-center">Candidate Onboarding</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* CV Upload Section */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">CV Upload (PDF, DOC, DOCX)</label>
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200",
              isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50",
              file && "border-green-400 bg-green-50"
            )}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex flex-col items-center">
                <FileText className="w-12 h-12 text-green-500 mb-2" />
                <p className="text-sm font-medium text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                <p className="mt-2 text-xs text-blue-600 font-semibold underline">Click to change file</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="w-12 h-12 text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">
                  {isDragActive ? "Drop the file here" : "Drag & drop your CV here, or click to browse"}
                </p>
                <p className="text-xs text-gray-400 mt-1">Accepted formats: .pdf, .doc, .docx</p>
              </div>
            )}
          </div>
          {error && !file && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {error}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div className="space-y-1">
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name *</label>
            <input
              type="text"
              name="fullName"
              id="fullName"
              required
              placeholder="John Doe"
              className={cn(
                "w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all",
                errors.fullName ? "border-red-500" : "border-gray-300"
              )}
            />
            {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}
          </div>

          {/* Years of Experience */}
          <div className="space-y-1">
            <label htmlFor="yearsOfExperience" className="block text-sm font-medium text-gray-700">Years of Experience *</label>
            <input
              type="number"
              name="yearsOfExperience"
              id="yearsOfExperience"
              min="0"
              max="50"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          {/* Current Salary */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Current Salary *</label>
            <div className="flex gap-2">
              <select
                name="currentCurrency"
                className="w-24 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="AED">AED</option>
                <option value="INR">INR</option>
              </select>
              <input
                type="number"
                name="currentSalary"
                required
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Expected Salary */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Expected Salary *</label>
            <div className="flex gap-2">
              <select
                name="expectedCurrency"
                className="w-24 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="AED">AED</option>
                <option value="INR">INR</option>
              </select>
              <input
                type="number"
                name="expectedSalary"
                required
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Discipline */}
          <div className="space-y-1">
            <label htmlFor="discipline" className="block text-sm font-medium text-gray-700">Discipline *</label>
            <select
              name="discipline"
              id="discipline"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            >
              <option value="">Select a discipline</option>
              {disciplines.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div className="space-y-1">
            <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location (City, Country) *</label>
            <input
              type="text"
              name="location"
              id="location"
              required
              placeholder="Dubai, UAE"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          {/* Office */}
          <div className="space-y-2 col-span-full">
            <label className="block text-sm font-medium text-gray-700">Office *</label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="office" value="UAE" defaultChecked className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-700">UAE</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="office" value="India" className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-700">India</span>
              </label>
            </div>
          </div>
        </div>

        {error && <p className="bg-red-50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </p>}

        <button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full py-3 px-6 text-white font-bold rounded-lg shadow-lg transition-all transform active:scale-[0.98]",
            loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200"
          )}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Submitting...
            </span>
          ) : "Submit Application"}
        </button>
      </form>
    </div>
  );
}
