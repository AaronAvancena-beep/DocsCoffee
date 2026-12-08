import React from "react";

export function CardGridSkeleton({ count = 4, columns = "md:grid-cols-2" }) {
  return (
    <div className={`grid grid-cols-1 gap-6 ${columns}`} aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="h-5 w-24 rounded-full bg-[#A8CBE0]/45" />
            <div className="h-7 w-16 rounded-lg bg-[#E2E4E6]" />
          </div>
          <div className="mt-4 h-7 w-2/3 rounded-md bg-[#E2E4E6]" />
          <div className="mt-3 space-y-2">
            <div className="h-3.5 w-full rounded bg-[#F5F6F7]" />
            <div className="h-3.5 w-5/6 rounded bg-[#F5F6F7]" />
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[#D0D5DA] pt-4">
            <div className="h-5 w-28 rounded-full bg-[#F5F6F7]" />
            <div className="h-4 w-16 rounded bg-[#E2E4E6]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MenuListSkeleton({ rows = 5 }) {
  return (
    <div
      className="animate-pulse rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 sm:p-10"
      aria-busy="true"
    >
      <div className="border-b border-[#D0D5DA] pb-6">
        <div className="h-4 w-32 rounded-full bg-[#A8CBE0]/45" />
        <div className="mt-3 h-8 w-64 rounded-md bg-[#E2E4E6]" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-[#F5F6F7]" />
      </div>

      <div className="divide-y divide-[#D0D5DA]">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="py-5">
            <div className="flex items-center justify-between gap-4">
              <div className="h-6 w-56 rounded bg-[#E2E4E6]" />
              <div className="h-7 w-16 rounded-lg bg-[#F5F6F7]" />
            </div>
            <div className="mt-2.5 h-3.5 w-4/5 rounded bg-[#F5F6F7]" />
            <div className="mt-3 flex gap-2">
              <div className="h-5 w-14 rounded-full bg-[#A8CBE0]/40" />
              <div className="h-5 w-16 rounded-full bg-[#A8CBE0]/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5 }) {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col justify-between gap-4 rounded-xl border border-[#D0D5DA] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-2">
            <div className="h-5 w-44 rounded bg-[#E2E4E6]" />
            <div className="h-3.5 w-64 rounded bg-[#F5F6F7]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-20 rounded-full bg-[#A8CBE0]/45" />
            <div className="h-8 w-24 rounded-full bg-[#E2E4E6]" />
          </div>
        </div>
      ))}
    </div>
  );
}