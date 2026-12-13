export default function PolicyPageLayout({ title, introduction, sections }) {
  return (
    <article className="min-h-screen bg-[#F5F0E8] px-5 py-12 text-[#49372D] sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <header className="border-b border-[#B98E86]/30 pb-7 sm:pb-9">
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#B98E86]">
            K.Collection · Customer information
          </p>
          <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#49372D]/75 sm:text-base">
            {introduction}
          </p>
        </header>

        <div className="divide-y divide-[#B98E86]/20">
          {sections.map(({ title: sectionTitle, paragraphs, points, note }) => (
            <section key={sectionTitle} className="py-6 sm:py-7">
              <h2 className="font-serif text-xl sm:text-2xl">{sectionTitle}</h2>
              {paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 text-sm leading-7 text-[#49372D]/80"
                >
                  {paragraph}
                </p>
              ))}
              {points && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[#49372D]/80 marker:text-[#B98E86]">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
              {note && (
                <p className="mt-4 border-l-2 border-[#B98E86] bg-[#E8D5D0]/35 px-4 py-3 text-sm leading-6 text-[#49372D]/85">
                  <span className="font-semibold">Policy to confirm: </span>
                  {note}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
