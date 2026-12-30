export const RESOURCE_GROUPS = {
  courses: { name: 'Courses', description: 'Full lessons you can follow at your own pace.' },
  books: { name: 'Books and textbooks', description: 'Read or download, legally and for free.' },
  coding: { name: 'Learn to code', description: 'From a first program to a portfolio.' },
  research: { name: 'Research papers', description: 'For projects, seminars and dissertations.' },
  software: { name: 'Free software', description: 'Programs that cost nothing, for study and creative work.' },
  support: { name: 'Money and careers', description: 'Scholarships, student offers and jobs.' },
} as const;
export type ResourceGroup = keyof typeof RESOURCE_GROUPS;

export interface Resource {
  name: string;
  url: string;
  group: ResourceGroup;
  /** Our own words: what it is and who it suits. */
  description: string;
  /** Costs, sign-up or limits worth knowing first. */
  note?: string;
  india?: boolean;
}

/** When the list was last checked. Update this after running `npm run check-links`. */
export const RESOURCES_CHECKED = '2026-12-30';

/** We link to each official site and never copy its content. See "Add a resource" in the README. */
export const RESOURCES: Resource[] = [
  { group: 'courses', name: 'NPTEL', url: 'https://nptel.ac.in/', india: true, description: 'Engineering, science and humanities courses taught by IIT and IISc faculty.', note: 'Learning is free. The optional certificate exam has a fee.' },
  { group: 'courses', name: 'SWAYAM', url: 'https://swayam.gov.in/', india: true, description: 'The government’s course platform, from Class 9 to postgraduate level.', note: 'Learning is free. Certificates need a paid exam.' },
  { group: 'courses', name: 'DIKSHA', url: 'https://diksha.gov.in/', india: true, description: 'School lessons and practice linked to NCERT, CBSE and state board textbooks.' },
  { group: 'courses', name: 'DIKSHA Virtual Labs', url: 'https://diksha.gov.in/virtuallabs.html', india: true, description: 'Try school science experiments on screen, matched to the NCERT syllabus.' },
  { group: 'courses', name: 'Khan Academy', url: 'https://www.khanacademy.org/', description: 'Short videos and practice in maths, science and more, from primary school to early college.' },
  { group: 'courses', name: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/', description: 'Lecture notes, assignments and exams from more than 2,500 MIT courses.', note: 'No sign-up. No certificates or credit.' },
  { group: 'courses', name: 'PhET simulations', url: 'https://phet.colorado.edu/', description: 'Move the sliders and see how physics, chemistry and maths behave.' },
  { group: 'books', name: 'NCERT textbooks', url: 'https://ncert.nic.in/textbook.php', india: true, description: 'Every NCERT book for Classes 1 to 12, as whole books or single chapters.' },
  { group: 'books', name: 'National Digital Library of India', url: 'https://www.ndl.gov.in/', india: true, description: 'One search across the collections of many Indian institutions, built at IIT Kharagpur.' },
  { group: 'books', name: 'OpenStax', url: 'https://openstax.org/', description: 'Peer-reviewed textbooks for college and senior school, free to read or download.', note: 'No account needed.' },
  { group: 'books', name: 'Project Gutenberg', url: 'https://www.gutenberg.org/', description: 'More than 75,000 older books, including most of the classics you will meet in literature.', note: 'No registration or fees.' },
  { group: 'books', name: 'Open Library', url: 'https://openlibrary.org/', description: 'Borrow scanned copies of newer books, one reader at a time.', note: 'Needs a free account. Loans end after two weeks.' },
  { group: 'books', name: 'Internet Archive', url: 'https://archive.org/', description: 'Old books, recordings, films and saved copies of web pages.' },
  { group: 'coding', name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/', description: 'Learn by building projects in your browser, from HTML to Python.', note: 'Courses, exams and certificates are all free.' },
  { group: 'coding', name: 'CS50x', url: 'https://cs50.harvard.edu/x/', description: 'Harvard’s well-known introduction to computer science, with lectures and problem sets.', note: 'Harvard’s own certificate is free. The edX one is paid.' },
  { group: 'coding', name: 'MDN: Learn web development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', description: 'A clear path from your first web page to confident HTML, CSS and JavaScript.' },
  { group: 'coding', name: 'Spoken Tutorial', url: 'https://spoken-tutorial.org/', india: true, description: 'Short step-by-step videos from IIT Bombay on open-source software such as LaTeX, Scilab and Linux.' },
  { group: 'research', name: 'Shodhganga', url: 'https://shodhganga.inflibnet.ac.in/', india: true, description: 'Hundreds of thousands of PhD theses from Indian universities.' },
  { group: 'research', name: 'Directory of Open Access Journals', url: 'https://doaj.org/', description: 'Find peer-reviewed journals and articles that anyone can read in full.' },
  { group: 'research', name: 'arXiv', url: 'https://arxiv.org/', description: 'Early versions of papers in physics, maths, computer science and nearby fields.', note: 'Papers here have not been peer reviewed.' },
  { group: 'research', name: 'Zotero', url: 'https://www.zotero.org/', description: 'Collect sources as you read, then add citations and a bibliography to your document.' },
  { group: 'software', name: 'LibreOffice', url: 'https://www.libreoffice.org/', description: 'Documents, spreadsheets and slides. It opens Word, Excel and PowerPoint files.' },
  { group: 'software', name: 'GIMP', url: 'https://www.gimp.org/', description: 'A full photo editor with layers, brushes and filters.' },
  { group: 'software', name: 'Inkscape', url: 'https://inkscape.org/', description: 'Draw logos, posters and diagrams that stay sharp at any size.' },
  { group: 'software', name: 'Blender', url: 'https://www.blender.org/', description: 'Model, animate and render in 3D. Professionals use it too.', note: 'Works best on a computer with a good graphics card.' },
  { group: 'software', name: 'Audacity', url: 'https://www.audacityteam.org/', description: 'Record and edit sound for podcasts, interviews and projects.' },
  { group: 'software', name: 'GeoGebra', url: 'https://www.geogebra.org/', description: 'Graphs, geometry and algebra you can drag around and explore.', note: 'Free for non-commercial use, which covers study.' },
  { group: 'software', name: 'Anki', url: 'https://apps.ankiweb.net/', description: 'Flashcards that come back just before you would forget them.', note: 'Free on computers and Android. The iPhone app is paid.' },
  { group: 'support', name: 'National Scholarship Portal', url: 'https://scholarships.gov.in/', india: true, description: 'One place to apply for central and state government scholarships.', note: 'Registration is free. Check each scheme’s closing date.' },
  { group: 'support', name: 'National Career Service', url: 'https://www.ncs.gov.in/', india: true, description: 'Government job listings, career advice and job fairs.', note: 'It never charges a fee. Don’t pay anyone who asks for one.' },
  { group: 'support', name: 'GitHub Student Developer Pack', url: 'https://education.github.com/pack', description: 'Developer tools and services that are normally paid, free while you study.', note: 'You need to prove you are a student aged 13 or over.' },
  { group: 'support', name: 'Office 365 Education', url: 'https://www.microsoft.com/en-us/education/products/office', description: 'Word, Excel and PowerPoint on the web, for students at eligible schools.', note: 'Needs a school email address.' },
];
