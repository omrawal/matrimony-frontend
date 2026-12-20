export default function RenewalPending() {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-amber-300 bg-white p-6 text-center shadow-sm sm:p-10 dark:border-amber-800">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl dark:bg-amber-900/50">
        🔄
      </div>
      <h1 className="font-serif text-2xl font-bold text-primary sm:text-3xl">
        Profile renewal required
      </h1>
      <p className="mt-4 leading-relaxed text-text/70">
        Your profile is not currently visible because its membership has expired or is awaiting renewal.
        Please contact the Brahman Seva Samaj admin to renew it.
      </p>
      <p className="mt-2 text-sm text-text/60">
        You won’t be able to browse other profiles or appear in member search until renewal is complete.
      </p>
      <a
        href="mailto:support@brahmansevasamaj.org?subject=Profile%20renewal%20request"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 font-semibold text-white hover:bg-primary-dark"
      >
        Contact admin to renew
      </a>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-3 block min-h-11 w-full font-medium text-primary hover:underline"
      >
        I’ve renewed — check status
      </button>
    </section>
  );
}
