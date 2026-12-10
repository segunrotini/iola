import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../../assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <nav aria-label="Primary navigation" className="relative bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          aria-label="IOLA home"
          className="flex items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          <img
            src={logo}
            alt="IOLA"
            className="h-12 w-auto object-contain"
          />
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          <Link
            to="/about"
            className="rounded-sm text-sm font-medium text-[#263746] transition hover:text-[#008DB2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087bae]"
          >
              About Us
          </Link>
          <Link
            to="/programs"
            className="rounded-sm text-sm font-medium text-[#263746] transition hover:text-[#008DB2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087bae]"
          >
            Our Programs
          </Link>

          <Link
            to="/faith-values"
            className="rounded-sm text-sm font-medium text-[#263746] transition hover:text-[#008DB2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087bae]"
          >
            Faith &amp; Values
          </Link>

          <Link
            to="/why-iola"
            className="rounded-sm text-sm font-medium text-[#263746] transition hover:text-[#008DB2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087bae]"
          >
            Why IOLA?
          </Link>

          <Link
            to="/admissions"
            className="rounded-sm text-sm font-medium text-[#263746] transition hover:text-[#008DB2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087bae]"
          >
            Admissions
          </Link>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="/admissions#admissions-inquiry"
            className="inline-flex min-h-11 items-center rounded-lg bg-[#F4F8FA] px-4 py-2 text-sm font-semibold text-[#164A6B] transition hover:bg-[#E8F1F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
          >
            Inquire
          </a>

          <a
            href="/admissions#admissions-inquiry"
            className="inline-flex min-h-11 items-center rounded-lg bg-[#079BC2] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0789AB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
          >
            Enroll Now
          </a>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-[#003B5C] transition hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] lg:hidden"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div
        id="primary-navigation"
        className={`${isOpen ? "block" : "hidden"} border-t border-gray-100 bg-white px-4 pb-5 pt-3 lg:hidden`}
      >
        <div className="flex flex-col gap-1">
            <Link
              to="/about"
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium text-[#263746] hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087bae]"
            >
              About Us
            </Link>

            <Link
              to="/programs"
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium text-[#263746] hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087bae]"
            >
              Our Programs
            </Link>

            <Link
              to="/faith-values"
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium text-[#263746] hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087bae]"
            >
              Faith &amp; Values
            </Link>

            <Link
              to="/why-iola"
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium text-[#263746] hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087bae]"
            >
              Why IOLA?
            </Link>

            <Link
              to="/admissions"
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 py-3 text-sm font-medium text-[#263746] hover:bg-[#F4F8FA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#087bae]"
            >
              Admissions
            </Link>

            <div className="mt-2 flex gap-3 border-t border-gray-100 pt-4">
              <a
                href="/admissions#admissions-inquiry"
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[#F4F8FA] px-4 py-2.5 text-center text-sm font-semibold text-[#164A6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
              >
                Inquire
              </a>

              <a
                href="/admissions#admissions-inquiry"
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[#079BC2] px-4 py-2.5 text-center text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
              >
                Enroll Now
              </a>
            </div>
          </div>
      </div>
    </nav>
  );
};

export default Navbar;