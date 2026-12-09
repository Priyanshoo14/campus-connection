import React from "react";
import Link from "next/link";
import { Award, Globe, GraduationCap, Mail, MapPin, Phone } from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Institutional Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-900 to-purple-800 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {INSTITUTE_INFO.platformName}
                </p>
                <p className="text-xs text-indigo-700 font-medium">
                  {INSTITUTE_INFO.shortName} • Code {INSTITUTE_INFO.instituteCode}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {INSTITUTE_INFO.institutionName} ({INSTITUTE_INFO.shortName}),
              established in {INSTITUTE_INFO.established}. Affiliated to{" "}
              {INSTITUTE_INFO.affiliation}. Approved by {INSTITUTE_INFO.approval}.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
              <Award className="h-3.5 w-3.5" />
              {INSTITUTE_INFO.accreditation} • {INSTITUTE_INFO.campusArea}
            </div>
          </div>

          {/* Quick Platform Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Alumni Platform
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <li>
                <Link href="/directory" className="hover:text-indigo-700">
                  Alumni Directory
                </Link>
              </li>
              <li>
                <Link href="/mentorship" className="hover:text-indigo-700">
                  1:1 Mentorship
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-indigo-700">
                  Jobs & Referrals
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-indigo-700">
                  Campus Events
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-indigo-700">
                  Community Circles
                </Link>
              </li>
              <li>
                <Link href="/connections" className="hover:text-indigo-700">
                  Connections
                </Link>
              </li>
              <li>
                <Link href="/messages" className="hover:text-indigo-700">
                  Messages
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-indigo-700">
                  My Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Accreditation */}
          <div className="space-y-2.5 text-xs text-slate-600">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Campus Contact
            </h3>
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-indigo-700 shrink-0 mt-0.5" />
              <span>{INSTITUTE_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-indigo-700 shrink-0" />
              <span>{INSTITUTE_INFO.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-indigo-700 shrink-0" />
              <a
                href={`mailto:${INSTITUTE_INFO.email}`}
                className="text-indigo-700 hover:underline"
              >
                {INSTITUTE_INFO.email}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-indigo-700 shrink-0" />
              <a
                href={INSTITUTE_INFO.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-700 hover:underline"
              >
                {INSTITUTE_INFO.website}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {INSTITUTE_INFO.shortName}, Nanded
            (Institute Code {INSTITUTE_INFO.instituteCode}). All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
