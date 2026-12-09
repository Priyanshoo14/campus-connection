"use client";

import React from "react";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  Hash,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";

interface InstituteInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export default function InstituteInfoModal({
  open,
  onClose,
}: InstituteInfoModalProps) {
  if (!open) return null;

  const details = [
    {
      icon: Building2,
      label: "Institution Name",
      value: INSTITUTE_INFO.institutionName,
    },
    {
      icon: Hash,
      label: "Short Name & Institute Code",
      value: `${INSTITUTE_INFO.shortName} • Code ${INSTITUTE_INFO.instituteCode}`,
    },
    {
      icon: Calendar,
      label: "Established",
      value: INSTITUTE_INFO.established,
    },
    {
      icon: MapPin,
      label: "Campus Address",
      value: INSTITUTE_INFO.address,
    },
    {
      icon: Phone,
      label: "Contact Phone",
      value: INSTITUTE_INFO.phone,
    },
    {
      icon: Mail,
      label: "Official Email",
      value: INSTITUTE_INFO.email,
      href: `mailto:${INSTITUTE_INFO.email}`,
    },
    {
      icon: Globe,
      label: "Official Website",
      value: INSTITUTE_INFO.website,
      href: INSTITUTE_INFO.websiteUrl,
      external: true,
    },
    {
      icon: BookOpen,
      label: "University Affiliation",
      value: INSTITUTE_INFO.affiliation,
    },
    {
      icon: Award,
      label: "NAAC Accreditation",
      value: INSTITUTE_INFO.accreditation,
    },
    {
      icon: ShieldCheck,
      label: "Statutory Approval",
      value: INSTITUTE_INFO.approval,
    },
    {
      icon: Maximize2,
      label: "Campus Area",
      value: INSTITUTE_INFO.campusArea,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 px-6 py-6 text-white rounded-t-3xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-100 mb-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                Official Institutional Profile • Code {INSTITUTE_INFO.instituteCode}
              </div>
              <h2 className="text-xl font-bold leading-snug">
                {INSTITUTE_INFO.institutionName}
              </h2>
              <p className="text-sm text-indigo-200 mt-1">
                {INSTITUTE_INFO.shortName} • Est. {INSTITUTE_INFO.established} •{" "}
                {INSTITUTE_INFO.accreditation}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {details.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-slate-50/70 p-3.5"
              >
                <div className="rounded-xl bg-indigo-50 p-2 text-indigo-700 shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="text-sm font-medium text-indigo-700 hover:underline break-words"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-slate-800 break-words">
                      {item.value}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-gray-100 px-6 py-4 bg-slate-50/60 rounded-b-3xl flex items-center justify-end gap-2 text-xs text-slate-600">
          <button
            onClick={onClose}
            className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 transition"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
