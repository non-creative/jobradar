/* Advice from people who read resumes for a living, in short, with the source for each. */
(function (g) {
"use strict";
const S = {
  ladders: ["Ladders eye-tracking study, 2018", "https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/"],
  bock: ["Laszlo Bock, former head of People at Google, on LinkedIn", "https://www.calstatela.edu/sites/default/files/formula_for_a_winning_resume.docx"],
  harvard: ["Harvard career services", "https://careerservices.fas.harvard.edu/resources/hes-create-impactful-resumes-and-cover-letters/"],
  nw: ["Northwestern University career advancement", "https://www.northwestern.edu/careers/job-intern-prep/resume-building/resume-samples/index.html"],
  bu: ["Boston University engineering careers", "https://www.bu.edu/eng/files/2022/07/Better-Bullet-Points-for-Resumes.pdf"],
  enh: ["Interviews with 25 recruiters, Enhancv", "https://enhancv.com/blog/does-ats-reject-resumes/"],
  scan: ["Survey of 384 recruiters, Jobscan 2025", "https://www.jobscan.co/state-of-the-job-search"],
  canton: ["SUNY Canton career services, 2026", "https://careers.canton.edu/blog/2026/04/28/the-power-and-peril-of-job-titles/"],
  genius: ["Survey of 1,000 hiring managers, Resume Genius 2026", "https://resumegenius.com/blog/resume-help/resume-statistics"],
  deloitte: ["Deloitte recruiting tips", "https://www.deloitte.com/ui/en/careers/join-deloitte/recruiting-tips/building-a-tailored-resume"],
  dutch: ["DutchNews, December 2026", "https://www.dutchnews.nl/2026/12/how-to-adapt-your-cv-to-the-dutch-job-market/"],
  leiden: ["Leiden International Centre", "https://www.leideninternationalcentre.nl/get-advice/blogs/how-to-update-your-cv-for-the-dutch-job-market-without-overcomplicating-it"],
  de: ["How to Germany", "https://www.how-to-germany.com/work/cv/"],
  uk: ["University of Magdeburg guide to the British CV", "https://ga.ovgu.de/grs_media/Dokumente/Postdocs/EN_britischer+Lebenslauf.pdf"],
};
/* group, where it is shown, tip, source */
const T = [
  ["First look", "summary", "A first look takes about 7 seconds. Put your target job title, your latest job and your best result in the top third.", "ladders"],
  ["First look", "jobs", "Eyes go to job titles, employers and dates. Keep them in the same place for every job, newest first.", "ladders"],
  ["First look", "finish", "One column, clear headings and some white space did best. Crowded pages and several columns did worst.", "ladders"],
  ["Keywords", "keys", "Recruiters filter on skills most (76%), then education (60%), job title (55%) and certificates (51%). Those are the words to get right.", "scan"],
  ["Keywords", "summary", "Put the job title you want under your name, in the words of the ad. Leave the real titles in your work history as they were.", "canton"],
  ["Keywords", "keys", "A keyword counts for more when a bullet shows you using it. Put it in your skills, then prove it in a job.", "deloitte"],
  ["Keywords", "keys", "Use a word because it's true, not to fill a quota. Three in four recruiters liked natural keywords and warned against stuffing.", "enh"],
  ["Keywords", "skills", "Write an abbreviation once in full: Search engine optimisation (SEO). Different systems search for different forms.", ""],
  ["Hiring systems", "finish", "In interviews with 25 recruiters, 23 said their system never rejects on layout or missing words. Yes/no questions about permits or diplomas do.", "enh"],
  ["Hiring systems", "finish", "Being buried under other applicants is the bigger risk. About half the recruiters read in order of arrival, so apply in the first days.", "enh"],
  ["Bullets", "bullet", "Say what you achieved, how much, and how: “Cut returns by 18% by rewriting the size guide”.", "bock"],
  ["Bullets", "bullet", "Start with what you did. Drop “responsible for” and “duties included”.", "bu"],
  ["Bullets", "jobs", "Two to five bullets per job is enough. Give your latest job the most.", "nw"],
  ["Bullets", "bullet", "No number to hand? Count people, times a week, size or time: “for 4 teams”, “every month”, “in 3 weeks”.", ""],
  ["Sounding like yourself", "bullet", "What gives AI text away: unnatural phrasing (51%), generic language (44%) and inflated claims (41%). Real details fix all three.", "genius"],
  ["Sounding like yourself", "finish", "Use AI to improve a line, not to be the author. Its own text tends to come out generic.", "harvard"],
  ["Sounding like yourself", "summary", "Leave out “I” and “my”, and write facts instead of praise.", "harvard"],
  ["By country", "NL", "Netherlands: one page under 5 years of experience, two at most after that. Direct tone, no photo or birth date needed. Give languages a level from A1 to C2.", "dutch"],
  ["By country", "NL", "Dutch recruiters expect a CV made for their role, with a short profile first.", "leiden"],
  ["By country", "UK", "United Kingdom: two pages is normal, never a photo.", "uk"],
  ["By country", "DE", "Germany: at most two pages, month and year for every job, explain gaps. Photo and birth date are optional.", "de"],
  ["By country", "US", "United States: one page early in your career, no photo, age or gender.", "harvard"],
];
g.JRT = { S, T, for: (k) => T.filter((t) => t[1] === k) };
})(typeof self !== "undefined" ? self : globalThis);
