import { useFilters } from "../../context/FilterContext";
import { DEFAULT_BUSINESS_IDEAS } from "../../data/businessIdeas";

export default function BusinessIdeasPanel() {
  const { language } = useFilters();
  const isEn = language === "en";

  return (
    <section
      aria-label={isEn ? "Business ideas showcase" : "Kartu ide bisnis"}
      className="flex-1 flex flex-col justify-center"
    >
      <div className="max-w-[980px] mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {DEFAULT_BUSINESS_IDEAS.map((card) => {
          const title = isEn ? card.titleEn : card.titleId;
          const description = isEn ? card.descriptionEn : card.descriptionId;
          const slotLabel = isEn ? card.slotLabelEn : card.slotLabelId;

          return (
            <article
              key={card.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden flex flex-col h-full"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-inset)] border-b border-[var(--border-subtle)] shrink-0">
                <img
                  src={card.image}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover object-center block"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col gap-2.5">
                <span className="self-start inline-flex items-center px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] font-fira text-[11px] font-semibold text-[var(--accent-gold-text)]">
                  {slotLabel}
                </span>

                <h2 className="font-fell text-xl font-semibold text-[var(--text-primary)] leading-snug">
                  {title}
                </h2>

                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
