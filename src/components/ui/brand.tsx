import { companyDetails } from '@/app/company'

export function Brand() {
  return (
    <div
      className="brand"
      title={companyDetails.name}
    >
      {companyDetails.logoUrl ? (
        <img
          className="size-[34px] shrink-0 object-contain"
          src={companyDetails.logoUrl}
          alt=""
        />
      ) : (
        <span
          aria-hidden
          className="size-[34px] shrink-0 bg-sidebar-primary"
          style={{ mask: "url('/company.svg') center / contain no-repeat" }}
        />
      )}
      <span className="truncate">{companyDetails.name}</span>
    </div>
  )
}
