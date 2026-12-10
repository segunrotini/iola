import { Mail, Phone, Sparkles } from "lucide-react";

const TopBar = () => {
  return (
    <div className="bg-[#003B5C] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-sm">
        <div className="flex items-center gap-1.5">
          <Sparkles size={12} className="text-[#F4C542]" />
          <span>Faith • Skills • Opportunity • Global Impact</span>
        </div>

        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-5">
          <a
            href="tel:+2348122452692"
            className="inline-flex min-h-11 items-center gap-1.5 py-2 transition hover:text-[#5DE1E6]"
          >
            <Phone size={12} aria-hidden="true" />
            <span>08122452692, 08141570784</span>
          </a>

          <a
            href="mailto:learn@iola.com"
            className="inline-flex min-h-11 items-center gap-1.5 py-2 transition hover:text-[#5DE1E6]"
          >
            <Mail size={12} aria-hidden="true" />
            <span>learn@iola.com</span>
          </a>

        </div>
      </div>
    </div>
  );
};

export default TopBar;