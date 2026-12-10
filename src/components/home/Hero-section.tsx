import {
    ArrowRight,
    BookOpen,
    Shield,
    MessageCircle,
    Star,
} from "lucide-react";
import student from "../../assets/student.jpg";

const Hero = () => {
    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-[#A5F3FC66] via-white to-[#DDF7FC]">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
                <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                    <div>
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#DDF7FC] px-4 py-2 text-sm font-semibold text-[#087EA4]">
                            <BookOpen size={14} />
                            Learn Anywhere, Anytime
                        </div>

                        <p className="mb-2 text-sm font-bold uppercase tracking-wider text-[#009BC2]">
                            Learn • Build Skills • Grow Your Future
                        </p>

                        <h1 className="max-w-2xl text-[clamp(1.875rem,8vw,3rem)] font-extrabold leading-[1.05] tracking-tight text-[#073B63] sm:text-5xl lg:text-5xl xl:text-6xl">
                            QUALITY ONLINE
                            <br />
                            LEARNING FOR A
                            <br />
                            <span className="text-[#079BC2]">BRIGHTER</span>
                            <br />
                            <span className="text-[#079BC2]">TOMORROW</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-7 text-[#64748B]">
                            At <span className="font-bold text-[#0E3B68]">IOLA</span>, we provide practical, industry-relevant and
                            faith-friendly digital learning programs to help you gain
                            in-demand skills, grow in confidence and achieve your goals.
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <a
                                href="#programs"
                                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#073B63] px-5 py-3 text-base font-semibold text-white shadow-md transition hover:bg-[#052E4E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
                            >
                                Explore Our Programs
                                <ArrowRight size={16} />
                            </a>

                            <a
                                href="#admissions"
                                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#C9DCE5] bg-white px-5 py-3 text-base font-semibold text-[#073B63] transition hover:bg-[#F5FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
                            >
                                <MessageCircle size={16} />
                                Talk to Admissions
                            </a>
                        </div>

                        <div className="mt-9 grid max-w-xl grid-cols-3 divide-x divide-[#D8E7ED]">
                            <div className="pr-2 sm:pr-4">
                                <p className="text-[15px] font-extrabold leading-tight text-[#0E3B68] sm:text-xl">100%</p>
                                <p className="text-[11px] font-medium leading-5 text-[#64748B] sm:text-sm">
                                    Faith-Friendly Content
                                </p>
                            </div>

                            <div className="px-2 sm:px-4">
                                <p className="text-[15px] font-extrabold leading-tight text-[#079BC2] sm:text-xl">
                                    Age 5 to <br />
                                    Adults
                                </p>
                                <p className="text-[11px] font-medium leading-5 text-[#64748B] sm:text-sm">
                                    Tailored Curriculum
                                </p>
                            </div>

                            <div className="pl-2 sm:pl-4">
                                <p className="text-[15px] font-extrabold leading-tight text-[#079BC2] sm:text-xl">
                                    Interactive
                                </p>
                                <p className="text-[11px] font-medium leading-5 text-[#64748B] sm:text-sm">
                                    Hands-On Projects
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-xl">
                        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#BDF3FA] opacity-60 blur-3xl" />

                        <div className="relative">
                            <div className="absolute -left-4 top-6 z-10 rounded-xl bg-white px-4 py-3 shadow-lg">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF4D6]">
                                        <Star size={16} className="fill-[#F4B400] text-[#F4B400]" />
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-[#263746] sm:text-sm">
                                            98% Parent Satisfaction
                                        </p>
                                        <p className="text-xs leading-5 text-[#64748B]">
                                            Rated ★★★★★ by 500+ Families
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl">
                                <img
                                    src={student}
                                    alt="Students and an instructor learning together around a laptop"
                                    className="h-[330px] w-full object-cover sm:h-[400px]"
                                />

                                <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#073B63]/90 p-4 text-white backdrop-blur-sm">
                                    <div className="flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
                                        <div>
                                            <p className="text-sm font-bold">
                                                Empowering Next-Gen Learners
                                            </p>

                                            <p className="mt-1 max-w-xs text-sm leading-5 text-white/90">
                                                Hands-on digital skills, language mastery, and faith-grounded
                                                education for all ages.
                                            </p>
                                        </div>

                                        <div className="shrink-0 rounded-md bg-[#22D3EE66] px-2 py-1 text-xs font-semibold text-[#B8F3FC]">
                                            Active Cohort 2025
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-5 -right-3 flex items-center gap-2 rounded-xl bg-white px-4 py-3 shadow-lg sm:right-0">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DDF9F4]">
                                    <Shield size={17} className="text-[#0BA58D]" />
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-[#263746] sm:text-sm">
                                        Faith-Friendly & Inclusive
                                    </p>
                                    <p className="text-xs text-[#08718A] font-bold">
                                        Values + Character Guided
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[#D8F5FF] opacity-60 blur-3xl" />
        </section>
    );
};

export default Hero;